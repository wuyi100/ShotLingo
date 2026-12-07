import type { CharacterCard, MoodKey } from "./storyboard.ts";

export interface DirectorAxis {
  side: string;
  eye: string;
}

export interface ShotDirection {
  narrative: string;
  pace: string;
  intensity: number;
}

export interface BlockingLine {
  name: string;
  lines: string[];
}

export interface DirectorPlan {
  intent: string;
  opening: string;
  ending: string;
  lastBeat: string;
  revealShot: number;
  coverShot: number;
  axis: DirectorAxis;
  curve: number[];
  beats: ShotDirection[];
  blocking: BlockingLine[];
  tone: string;
  kelvin: string;
  ratio: string;
  details: string[];
}

export interface DirectorContext {
  mood: MoodKey;
  customMood?: string;
  ending?: string;
  lead: CharacterCard;
  companion: CharacterCard | null;
  sceneName: string;
  sceneTime: string;
  indoor?: boolean;
  beats: { label: string; companion: boolean }[];
}

const BEAT_ORDER = ["建立", "引入", "细节", "触发", "反应", "靠近", "转折", "高潮", "落点", "钩子", "插入", "余波"];

const BEAT_ROLE: Record<string, string> = {
  建立: "交代空间与人物位置，不释放关键信息",
  引入: "让观众看清人物状态和小动作",
  细节: "用局部特写埋下第一个线索",
  触发: "事件发生，打破平衡",
  反应: "情绪转向，观众确认人物已经察觉",
  靠近: "拉近人物与未知的距离",
  转折: "线索被看清，局势反转",
  高潮: "动作做满，压力释放",
  落点: "情绪落地，给观众一个停住的位置",
  钩子: "退回空间，留下未解的问题",
  插入: "插入一个信息缺口，制造不安",
  余波: "交代代价与后续，收尾",
};

const MOOD_CURVE: Record<MoodKey, number[]> = {
  suspense: [1, 1, 0, 3, 3, 1, 3, 2, 1, 0, 1, 1],
  action: [2, 1, 1, 3, 2, 2, 3, 3, 2, 1, 1, 1],
  healing: [1, 1, 1, 2, 2, 1, 2, 2, 1, 0, 0, 1],
  comedy: [1, 2, 1, 3, 3, 2, 3, 2, 1, 1, 1, 1],
  daily: [1, 1, 1, 2, 1, 1, 2, 1, 1, 0, 0, 1],
  romance: [1, 1, 1, 2, 2, 3, 2, 2, 1, 0, 0, 1],
  thriller: [1, 1, 1, 3, 3, 2, 3, 3, 1, 0, 1, 1],
  scifi: [1, 1, 2, 2, 2, 2, 3, 3, 2, 0, 1, 1],
  growth: [1, 1, 1, 2, 2, 2, 3, 3, 2, 0, 1, 1],
  family: [1, 1, 1, 2, 2, 2, 3, 2, 1, 0, 0, 1],
};

const PACE = ["先停住再动", "短促起势", "匀速推进", "快速完成"];

const KEY_MOMENT: Record<MoodKey, string> = {
  suspense: "“它开口了”这件事",
  action: "正面对抗的结果",
  healing: "那句没说完的话",
  comedy: "这个乌龙是怎么闹出来的",
  daily: "那条没回的消息",
  romance: "两个人终于说出口的那句话",
  thriller: "门后那件不该存在的东西",
  scifi: "规则被打破的那一刻",
  growth: "他决定不再退回原来的位置",
  family: "那顿没吃完的饭",
};

const DEFAULT_ENDING: Record<MoodKey, string> = {
  suspense: "那个还没解开的影子",
  action: "下一回合开始前的一口气",
  healing: "灯还亮着的那一点暖",
  comedy: "还没反应过来的那张脸",
  daily: "手机屏幕又亮了一下",
  romance: "还没牵上的那只手",
  thriller: "门缝里漏出的那一点光",
  scifi: "信号另一端传来的回应",
  growth: "第一次自己做出的选择",
  family: "桌上还留着的一副碗筷",
};

export const MOOD_TONE: Record<MoodKey, string> = {
  suspense: "低调摄影，大面积暗部，人物面部只留一条受光边",
  action: "中低调，暗部保留细节，高光干净利落",
  healing: "高调偏柔，阴影很浅，高光柔和不刺眼",
  comedy: "高调均匀，几乎没有死黑，面部全是亮的",
  daily: "自然中间调，反差温和",
  romance: "高调柔光，暖色包围，肤色通透，阴影边缘柔化",
  thriller: "极低调，冷绿与暗红点缀，面部大部分藏进阴影",
  scifi: "冷色基调，硬质轮廓光，局部高饱和光源",
  growth: "自然中间调，清晨侧光，明暗过渡克制",
  family: "暖调室内光，柔和顶光与窗光，肤色偏暖",
};

export const MOOD_RATIO: Record<MoodKey, string> = {
  suspense: "4:1",
  action: "3:1",
  healing: "2:1",
  comedy: "2:1",
  daily: "3:1",
  romance: "2:1",
  thriller: "5:1",
  scifi: "4:1",
  growth: "3:1",
  family: "2:1",
};

export function sceneKelvin(sceneTime: string, indoor?: boolean): string {
  if (indoor) return "室内光源 3200–4300K 偏暖，窗光 6500K 冷调";
  const map: Record<string, string> = {
    雨夜: "路灯 3000K 钠黄 + 环境 6500K 青冷",
    雨天: "阴天 7000K 冷灰",
    雪夜: "雪面反射 7500K 冷白 + 路灯 3000K 暖点",
    雪天: "雪面反射 7000K 冷白",
    雾天: "晨雾 6000K 低饱和",
    清晨: "晨光 5000K 微冷",
    黄昏: "夕阳 2800K 暖橙",
    傍晚: "天光 8000K 蓝调 + 灯火 3200K",
    深夜: "路灯 3000K 暖点 + 夜色 7000K 青灰",
    夜晚: "室内灯 3500K 暖白 + 窗外 6500K",
    午后: "日光 5500K 中性",
  };
  return map[sceneTime] ?? "日光 5600K，环境色温统一";
}

export function shotShutter(
  size: string,
  mood: MoodKey,
  weather: "雨" | "雪" | "雾" | "",
  intensity: number,
): string {
  if (mood === "action" && intensity >= 3) return "1/250 秒，凝固动作";
  if (size === "大全景" && weather === "雨") return "1/30 秒慢门，雨丝被拉成细线";
  if (size === "大全景" && weather === "雪") return "1/30 秒慢门，雪片拖出短尾";
  if (size === "特写" || size === "近景") return "1/125 秒";
  return "1/60 秒手持快门感，主体清晰，环境有轻微拖影";
}

function sceneDetails(sceneTime: string): string[] {
  const weather = /雨/.test(sceneTime)
    ? "慢门镜头里雨丝拉成细线，空气里全是水汽，镜头前偶尔有小光斑"
    : /雪/.test(sceneTime)
      ? "雪片在慢门镜头里拖出短尾，冷调里留一点暖色高光"
      : /雾/.test(sceneTime)
        ? "雾气在光里缓慢流动，远处的关系被抹掉，近处保留清晰"
        : "空气中有一层薄尘，光穿过时能看到细小颗粒";
  return [
    "逆光方向留一点片状镜头眩光，底片上有少量扫描灰尘和细划痕",
    "手持机位保留轻微呼吸感，固定机位把机器压稳，画面不抖",
    weather,
  ];
}

export function buildDirectorPlan(ctx: DirectorContext): DirectorPlan {
  const labels = ctx.beats.map((beat) => beat.label);
  const curve = ctx.beats.map((beat) => MOOD_CURVE[ctx.mood][BEAT_ORDER.indexOf(beat.label)] ?? 1);
  const beats = ctx.beats.map((beat, index) => ({
    narrative: BEAT_ROLE[beat.label] ?? beat.label,
    pace: PACE[curve[index]] ?? PACE[1],
    intensity: curve[index],
  }));

  const revealLabel = labels.includes("转折") ? "转折" : "触发";
  const revealIdx = Math.max(labels.indexOf(revealLabel), 0);
  const maxIntensity = Math.max(...curve);
  const peakCandidates = labels
    .map((label, index) => ({ label, index }))
    .filter((item) => ["反应", "转折", "高潮"].includes(item.label) && curve[item.index] === maxIntensity);
  const coverIdx = peakCandidates[0]?.index ?? curve.indexOf(maxIntensity);

  const customMood = ctx.customMood?.trim();
  const endingText = ctx.ending?.trim()
    ? `「${ctx.ending.trim()}」`
    : customMood
      ? "一个情绪停住的瞬间"
      : DEFAULT_ENDING[ctx.mood];
  const companionIdx = ctx.beats.findIndex((beat) => beat.companion);
  const lead = ctx.lead;
  const companion = ctx.companion;
  const keyMoment = customMood ? `“${customMood}”的情绪转折` : KEY_MOMENT[ctx.mood];

  const intent = `先让观众看见${lead.name}在${ctx.sceneName}里的处境，把${keyMoment}压到第 ${revealIdx + 1} 镜（${revealLabel}）才确认，最后落在${endingText}。`;
  const opening = `第一镜只交代${lead.name}和空间，${
    companion && companionIdx >= 0 ? `第 ${companionIdx + 1} 镜才让${companion.name}入画` : "同伴不入画"
  }；观众先看人，再看环境，最后才看线索。`;

  const blocking: BlockingLine[] = [
    {
      name: lead.name,
      lines: [
        `${lead.name}全程站在画面右侧，入画、停步、离开都不越过画面中线。`,
        companion
          ? `视线默认看向画左；${companion.name}入画之前不看镜头，入画之后才第一次正视镜头。`
          : "视线默认看向画左；情绪转折之前不看镜头，转折之后才第一次正视镜头。",
        "走位只做半步进退：靠近时进半步，退缩时退半步，不转身，用视线完成情绪转折。",
      ],
    },
  ];
  if (companion) {
    blocking.push({
      name: companion.name,
      lines: [
        `${companion.name}从画左或画面深处入画，与${lead.name}保持三到五步距离。`,
        "不越过两人的连线，机位也只在轴线同一侧活动。",
      ],
    });
  }

  return {
    intent,
    opening,
    ending: endingText,
    lastBeat: labels[labels.length - 1] ?? "落点",
    revealShot: revealIdx + 1,
    coverShot: coverIdx + 1,
    axis: { side: "画面右侧", eye: "画左" },
    curve,
    beats,
    blocking,
    tone: customMood
      ? `围绕“${customMood}”控制影调；以场景光源为唯一动机，明暗反差与色温保持统一`
      : MOOD_TONE[ctx.mood],
    kelvin: sceneKelvin(ctx.sceneTime, ctx.indoor),
    ratio: MOOD_RATIO[ctx.mood],
    details: sceneDetails(ctx.sceneTime),
  };
}