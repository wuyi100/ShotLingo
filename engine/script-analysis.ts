export const BEAT_LABELS = [
  "建立",
  "引入",
  "细节",
  "触发",
  "反应",
  "靠近",
  "转折",
  "高潮",
  "落点",
  "钩子",
  "插入",
  "余波",
] as const;

export const SIZE_OPTIONS = ["特写", "近景", "中近景", "中景", "全景", "大全景"] as const;

export const CAMERA_OPTIONS = [
  "固定",
  "缓慢推近",
  "拉远",
  "横移",
  "跟拍",
  "环绕",
  "仰拍",
  "摇镜",
  "手持",
  "升降",
  "机械臂",
  "鱼眼",
  "希区柯克变焦",
  "推拉摇移",
] as const;

export const TRANSITION_OPTIONS = ["切", "叠化", "黑场", "匹配剪辑", "甩镜", "无缝转场"] as const;

export interface AnalysisCharacter {
  name: string;
  role: string;
  anchor: string;
  faceAnchor: string;
  trait: string;
}

export interface AnalysisScene {
  name: string;
  time: string;
  light: string;
  props: string;
  layout: string;
  indoor?: boolean;
}

export interface AnalysisShot {
  beat: string;
  sceneIndex: number;
  size: string;
  camera: string;
  action: string;
  pose: string;
  dialogue: string;
  emotion: string;
  composition: string;
  transition: string;
  characters: string[];
}

export interface ScriptAnalysis {
  title: string;
  logline: string;
  characters: AnalysisCharacter[];
  scenes: AnalysisScene[];
  shots: AnalysisShot[];
}

function asText(value: unknown, max = 400): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function normalizeSize(value: unknown): string {
  const size = asText(value, 12);
  if (size.includes("中近")) return "中近景";
  if (size.includes("特写")) return "特写";
  if (size.includes("近景")) return "近景";
  if (size.includes("大") && size.includes("全景")) return "大全景";
  if (size.includes("全景")) return "全景";
  if (size.includes("中景")) return "中景";
  return "中景";
}

function normalizeCamera(value: unknown): string {
  const camera = asText(value, 24);
  if (camera.includes("推拉")) return "推拉摇移";
  if (camera.includes("希区柯克")) return "希区柯克变焦";
  if (camera.includes("鱼眼")) return "鱼眼";
  if (camera.includes("机械臂")) return "机械臂";
  if (camera.includes("升降")) return "升降";
  if (camera.includes("环绕")) return "环绕";
  if (camera.includes("跟")) return "跟拍";
  if (camera.includes("横移")) return "横移";
  if (camera.includes("拉")) return "拉远";
  if (camera.includes("推")) return "缓慢推近";
  if (camera.includes("仰")) return "仰拍";
  if (camera.includes("摇")) return "摇镜";
  if (camera.includes("手持")) return "手持";
  return "固定";
}

const BEAT_EMOTION: Record<string, string> = {
  建立: "沉静",
  引入: "专注",
  细节: "警觉",
  触发: "一惊",
  反应: "迟疑",
  靠近: "紧张",
  转折: "警觉",
  高潮: "决断",
  落点: "松弛",
  钩子: "不安",
  插入: "疑惑",
  余波: "释然",
};

function normalizeBeat(value: unknown, index: number): string {
  const beat = asText(value, 8);
  if ((BEAT_LABELS as readonly string[]).includes(beat)) return beat;
  if (beat.includes("开场") || beat.includes("交代")) return "建立";
  if (beat.includes("冲突") || beat.includes("事件")) return "触发";
  if (beat.includes("结尾") || beat.includes("收尾")) return "落点";
  if (beat.includes("反转")) return "转折";
  if (beat.includes("特写") || beat.includes("线索")) return "细节";
  return BEAT_LABELS[Math.min(index, BEAT_LABELS.length - 1)];
}

function normalizeTransition(value: unknown): string {
  const transition = asText(value, 8);
  if ((TRANSITION_OPTIONS as readonly string[]).includes(transition)) return transition;
  if (transition.includes("黑")) return "黑场";
  if (transition.includes("叠")) return "叠化";
  if (transition.includes("匹配")) return "匹配剪辑";
  if (transition.includes("无缝")) return "无缝转场";
  if (transition.includes("甩")) return "甩镜";
  return "切";
}

export function normalizeAnalysis(raw: unknown, shotCount: number): ScriptAnalysis {
  const root = asRecord(raw);
  const characters: AnalysisCharacter[] = [];
  const seen = new Set<string>();

  for (const item of asArray(root.characters)) {
    const record = asRecord(item);
    const name = asText(record.name, 24);
    const anchor = asText(record.anchor, 360);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    characters.push({
      name,
      role: asText(record.role, 40) || "主要角色",
      anchor,
      faceAnchor: asText(record.faceAnchor, 200),
      trait: asText(record.trait, 60),
    });
    if (characters.length >= 3) break;
  }

  const scenes: AnalysisScene[] = [];
  for (const item of asArray(root.scenes)) {
    const record = asRecord(item);
    const name = asText(record.name, 60);
    if (!name) continue;
    scenes.push({
      name,
      time: asText(record.time, 24) || "白天",
      light: asText(record.light, 160) || "以场景内的自然光为主，方向稳定",
      props: asText(record.props, 160) || "与剧情直接相关的陈设",
      layout: asText(record.layout, 200) || "前景、中景、背景层次清楚，主体位置固定",
      indoor: typeof record.indoor === "boolean" ? record.indoor : undefined,
    });
    if (scenes.length >= 4) break;
  }

  const shots: AnalysisShot[] = [];
  asArray(root.shots).forEach((item, index) => {
    if (shots.length >= shotCount) return;
    const record = asRecord(item);
    const action = asText(record.action, 320);
    const pose = asText(record.pose, 240);
    if (!action && !pose) return;
    const sceneIndexRaw = Number(record.sceneIndex);
    const dialogue = asText(record.dialogue, 120);
    const beat = normalizeBeat(record.beat, index);
    shots.push({
      beat,
      sceneIndex: Number.isFinite(sceneIndexRaw) ? Math.max(0, Math.round(sceneIndexRaw)) : 0,
      size: normalizeSize(record.size),
      camera: normalizeCamera(record.camera),
      action: action || pose,
      pose: pose || action,
      dialogue: dialogue && dialogue !== "无" && dialogue.toLowerCase() !== "none" ? dialogue : "—",
      emotion: asText(record.emotion, 60) || BEAT_EMOTION[beat] || "情绪克制",
      composition:
        asText(record.composition, 240) || "前景、中景、背景三层关系清楚，主体位于画面三分线附近",
      transition: normalizeTransition(record.transition),
      characters: asArray(record.characters)
        .map((name) => asText(name, 24))
        .filter(Boolean),
    });
  });

  if (!characters.length || !characters[0].anchor) {
    throw new Error("AI 没有给出可用的角色外观，请重试或补充角色描述。");
  }
  if (!scenes.length) {
    throw new Error("AI 没有给出可用的场景，请重试。");
  }
  if (shots.length < 3) {
    throw new Error("AI 返回的镜头不足 3 个，请重试。");
  }

  const fixedShots = shots.map((shot) => ({
    ...shot,
    sceneIndex: Math.min(shot.sceneIndex, scenes.length - 1),
  }));

  return {
    title: asText(root.title, 40) || "自制剧本",
    logline: asText(root.logline, 160),
    characters,
    scenes,
    shots: fixedShots,
  };
}