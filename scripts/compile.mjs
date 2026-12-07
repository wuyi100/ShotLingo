#!/usr/bin/env node
/**
 * 镜语 ShotLingo · 分镜编译器命令行入口
 *
 * 用法：
 *   node scripts/compile.mjs <case.json> [--out 分镜.md] [--json] [--stdout] [--v 2]
 *   node scripts/compile.mjs --demo [--stdout]
 *
 * 输入 JSON 两种形状：
 *   1) 极简模式（只给一句话故事，走本地规则推导）：
 *      { "story": "...", "style": "guoman", "aspect": "9:16", "shotDuration": 5,
 *        "platform": "jimeng", "shotCount": 10, "mood": "suspense" }
 *   2) 完整模式（推荐：先按 references/script-to-json.md 读懂剧本，再编译）：
 *      { "input": { ...同上... }, "analysis": { "title", "logline", "characters", "scenes", "shots" } }
 *
 * 退出码：0 成功；1 输入/编译错误；2 编译成功但有镜头没通过锚点质检。
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  DEFAULT_INPUT,
  STYLE_OPTIONS,
  ASPECT_OPTIONS,
  MOOD_OPTIONS,
  PLATFORM_OPTIONS,
  IMAGE_MODEL_OPTIONS,
  REFERENCE_VIDEO_OPTIONS,
  SHOT_COUNT_OPTIONS,
  SHOT_DURATION_MIN,
  SHOT_DURATION_MAX,
  buildStoryboard,
  buildStoryboardFromAnalysis,
  exportMarkdown,
  exportJson,
} from "../engine/storyboard.ts";
import { normalizeAnalysis } from "../engine/script-analysis.ts";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const ROOT = path.resolve(HERE, "..");
const DEMO = path.join(ROOT, "assets", "examples", "kongcheng.json");

function usage() {
  console.log(`镜语 ShotLingo · 分镜编译器

  node scripts/compile.mjs <case.json> [--out 分镜.md] [--json] [--stdout] [--v 2]
  node scripts/compile.mjs --demo [--stdout]

  --out <file>   指定 Markdown 输出路径（默认与输入同名的 .storyboard.md）
  --json         同时输出结构化 JSON（默认与 Markdown 同名 .json）
  --stdout       不写文件，直接把 Markdown 打到终端
  --v <n>        重跑第 n 版节奏变体（只换景别/机位/构图，剧情不变）
  --demo         用内置《空城计》示例跑一遍

  单镜时长：即梦 / 通用 4–30 秒；可灵 5 或 10 秒。
  画风、情绪、图片模型、参考视频、一镜到底、旁白等输入字段见 SKILL.md 的“输入 JSON 形状”。`);
}

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const options = { file: "", out: "", json: false, stdout: false, variation: 0, demo: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      usage();
      process.exit(0);
    } else if (arg === "--demo") {
      options.demo = true;
    } else if (arg === "--json") {
      options.json = true;
    } else if (arg === "--stdout") {
      options.stdout = true;
    } else if (arg === "--out" || arg === "-o") {
      options.out = argv[++i] ?? "";
      if (!options.out) fail("--out 后面要跟输出路径。");
    } else if (arg === "--v") {
      options.variation = Number(argv[++i] ?? "0");
      if (!Number.isFinite(options.variation) || options.variation < 0) fail("--v 需要一个非负整数。");
    } else if (arg.startsWith("-")) {
      fail(`不认识的参数：${arg}`);
    } else if (!options.file) {
      options.file = arg;
    } else {
      fail(`多余的参数：${arg}`);
    }
  }
  if (options.demo) options.file = DEMO;
  if (!options.file) {
    usage();
    process.exit(1);
  }
  return options;
}

const ALLOWED = {
  style: STYLE_OPTIONS.map((item) => item.key),
  aspect: ASPECT_OPTIONS,
  mood: MOOD_OPTIONS.map((item) => item.key),
  platform: PLATFORM_OPTIONS.map((item) => item.key),
  imageModel: IMAGE_MODEL_OPTIONS.map((item) => item.key),
  referenceVideo: REFERENCE_VIDEO_OPTIONS.map((item) => item.key),
};

function validateInput(input, hasAnalysis) {
  const errors = [];
  if (typeof input.story !== "string") errors.push("story 必须是字符串。");
  for (const [key, allowed] of Object.entries(ALLOWED)) {
    if (!allowed.includes(input[key])) errors.push(`${key} 只能是：${allowed.join(" / ")}（当前 ${String(input[key])}）`);
  }
  if (hasAnalysis) {
    if (!Number.isInteger(input.shotCount) || input.shotCount < 3 || input.shotCount > 12) {
      errors.push(`带 analysis 时 shotCount 为 3–12 的整数（当前 ${String(input.shotCount)}）`);
    }
  } else if (!SHOT_COUNT_OPTIONS.includes(input.shotCount)) {
    errors.push(`极简模式 shotCount 只能是：${SHOT_COUNT_OPTIONS.join(" / ")}（当前 ${String(input.shotCount)}）`);
  }
  if (!Number.isInteger(input.shotDuration) || input.shotDuration < SHOT_DURATION_MIN || input.shotDuration > SHOT_DURATION_MAX) {
    errors.push(`shotDuration 为 ${SHOT_DURATION_MIN}–${SHOT_DURATION_MAX} 的整数秒（当前 ${String(input.shotDuration)}）`);
  } else if (input.platform === "kling" && ![5, 10].includes(input.shotDuration)) {
    errors.push(`可灵（kling）只支持 5 秒或 10 秒（当前 ${input.shotDuration} 秒）`);
  }
  for (const key of ["oneTake"]) {
    if (typeof input[key] !== "boolean") errors.push(`${key} 必须是 true / false。`);
  }
  for (const key of ["narration", "voiceNote", "exclude", "customStyle", "customMood"]) {
    if (typeof input[key] !== "string") errors.push(`${key} 必须是字符串（可空）。`);
  }
  if (input.styleCustomized && !String(input.customStyle ?? "").trim()) {
    errors.push("styleCustomized 为 true 时 customStyle 不能为空。");
  }
  if (input.moodCustomized && !String(input.customMood ?? "").trim()) {
    errors.push("moodCustomized 为 true 时 customMood 不能为空。");
  }
  if (errors.length) fail(`输入参数不合法：\n  - ${errors.join("\n  - ")}`);
}

function readCase(file) {
  if (!fs.existsSync(file)) fail(`找不到输入文件：${file}`);
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  } catch (cause) {
    fail(`输入文件不是合法 JSON：${file}\n  ${cause instanceof Error ? cause.message : String(cause)}`);
  }
  const options = raw.input ?? raw.options ?? raw;
  const input = { ...DEFAULT_INPUT };
  for (const key of Object.keys(DEFAULT_INPUT)) {
    if (options[key] !== undefined && options[key] !== null) input[key] = options[key];
  }
  input.story = typeof input.story === "string" ? input.story : "";
  input.shotCount = Number(input.shotCount);
  input.shotDuration = Number(input.shotDuration);
  validateInput(input, Boolean(raw.analysis));
  return { input, analysis: raw.analysis ?? null, rawOptions: options };
}

function build({ input, analysis }) {
  if (!analysis) {
    return { board: buildStoryboard(input, 0), warnings: [] };
  }
  const rawShotCount = Array.isArray(analysis.shots) ? analysis.shots.length : 0;
  const warnings = [];
  if (rawShotCount !== input.shotCount) {
    warnings.push(
      `analysis.shots 有 ${rawShotCount} 镜，但你要求 ${input.shotCount} 镜；编译器按 ${Math.min(rawShotCount, input.shotCount)} 镜出片。`,
    );
  }
  let normalized;
  try {
    normalized = normalizeAnalysis(analysis, input.shotCount);
  } catch (cause) {
    fail(cause instanceof Error ? cause.message : String(cause));
  }
  return { board: buildStoryboardFromAnalysis(input, normalized), warnings };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const parsed = readCase(options.file);
  const { board, warnings } = build(parsed);
  const markdown = exportMarkdown(board);
  const input = parsed.input;

  const base = path.resolve(options.file).replace(/\.json$/i, "");
  const mdPath = options.out ? path.resolve(options.out) : `${base}.storyboard.md`;
  const jsonPath = mdPath.replace(/\.md$/i, "") + ".json";

  if (options.stdout) {
    console.log(markdown);
  } else {
    fs.mkdirSync(path.dirname(mdPath), { recursive: true });
    fs.writeFileSync(mdPath, markdown, "utf8");
    if (options.json) fs.writeFileSync(jsonPath, exportJson(board), "utf8");
  }

  const continuity = board.shots.filter((shot) => shot.space !== "same").length;
  const timelineShots = board.shots.filter((shot) => shot.timeline).length;
  const failed = board.shots.filter((shot) => !shot.anchorOk);
  const extras = [
    input.oneTake ? "一镜到底" : "",
    input.referenceVideo !== "none" ? `参考视频（${board.referenceVideoLabel}）` : "",
    input.narration ? "旁白" : "",
    input.exclude ? "排除" : "",
    input.styleCustomized ? "自定义画风" : "",
    input.moodCustomized ? "自定义情绪" : "",
  ].filter(Boolean);
  const lines = [
    "",
    `✓ ${board.title}`,
    `  画风 ${board.styleLabel} ｜ 画幅 ${board.aspect} ｜ 平台 ${board.platformLabel} ｜ ${board.shots.length} 镜 ｜ 总时长 ${board.totalDuration} 秒`,
    `  单镜 ${board.shots[0]?.duration ?? "-"}s ｜ 图片模型 ${board.imageModelLabel} ｜ 视频入口 ${board.videoEntryLabel} ｜ 时间轴 ${timelineShots} 镜`,
    ...(extras.length ? [`  附加：${extras.join(" ｜ ")}`] : []),
    `  锚点质检 ${board.shots.length - failed.length}/${board.shots.length}${failed.length ? `（未通过：${failed.map((shot) => `镜 ${String(shot.id).padStart(2, "0")}`).join("、")}）` : " 全绿"}`,
    `  换场/空间补全 ${continuity} 镜 ｜ 转折镜 ${board.director.revealShot} ｜ 封面镜 ${board.director.coverShot}`,
  ];
  if (!options.stdout) {
    lines.push(`  已写入 ${mdPath}${options.json ? `\n  结构化数据 ${jsonPath}` : ""}`);
  }
  for (const warning of warnings) lines.push(`  ! ${warning}`);
  console.log(lines.join("\n"));

  if (failed.length) {
    console.error("\n提示：有镜头没通过锚点质检。检查首帧提示词是否同时包含：风格锁原文、主角姓名、本场景名（或“最后一帧”）。");
    process.exit(2);
  }
}

main();
