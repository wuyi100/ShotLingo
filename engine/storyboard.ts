import { buildDirectorPlan, shotShutter, type DirectorPlan } from "./director.ts";
import type { ScriptAnalysis } from "./script-analysis.ts";

export type StyleKey = "guoman" | "riman" | "realistic" | "3d" | "ink" | "cyber";
export type PlatformKey = "jimeng" | "kling" | "generic";
export type AspectKey = "9:16" | "16:9" | "1:1";
export type MoodKey = "suspense" | "action" | "healing" | "comedy" | "daily";

export interface StoryInput {
  story: string;
  style: StyleKey;
  aspect: AspectKey;
  shotDuration: 3 | 5 | 10;
  platform: PlatformKey;
  shotCount: number;
  protagonist?: string;
  mood: MoodKey;
  mustHave?: string;
  ending?: string;
}

export interface CharacterCard {
  id: string;
  name: string;
  role: string;
  anchor: string;
  faceAnchor: string;
  trait: string;
}

export interface SceneCard {
  name: string;
  time: string;
  light: string;
  props: string;
  layout: string;
  indoor?: boolean;
  anchor: string;
}

export interface ShotTech {
  position: string;
  lens: string;
  aperture: string;
  shutter: string;
  iso: string;
}

export type SpaceMode = "same" | "reveal" | "newScene";

export interface Shot {
  id: number;
  beat: string;
  duration: number;
  size: string;
  camera: string;
  action: string;
  pose: string;
  dialogue: string;
  transition: string;
  firstFrame: string;
  videoPrompt: string;
  anchorOk: boolean;
  composition: string;
  companionVisible: boolean;
  narrative: string;
  pace: string;
  intensity: number;
  space: SpaceMode;
  sceneIndex: number;
  sceneName: string;
  tech?: ShotTech;
}

export interface CharacterRef {
  id: string;
  name: string;
  sheet: string;
  face: string;
}

export interface SceneRef {
  name: string;
  prompt: string;
}

export interface ReferencePack {
  styleLock: string;
  characters: CharacterRef[];
  scenes: SceneRef[];
}

export interface Storyboard {
  title: string;
  logline: string;
  style: StyleKey;
  styleLabel: string;
  aspect: AspectKey;
  platform: PlatformKey;
  platformLabel: string;
  mood: MoodKey;
  totalDuration: number;
  mustHave: string;
  characters: CharacterCard[];
  scene: SceneCard;
  scenes: SceneCard[];
  reference: ReferencePack;
  shots: Shot[];
  director: DirectorPlan;
}

export const DEFAULT_INPUT: StoryInput = {
  story: "雨夜，外卖员在巷口捡到一只会说话的猫。",
  style: "guoman",
  aspect: "9:16",
  shotDuration: 3,
  platform: "jimeng",
  shotCount: 10,
  protagonist: "",
  mood: "suspense",
  mustHave: "",
  ending: "",
};

export const STYLE_OPTIONS = [
  {
    key: "guoman",
    label: "国漫",
    visual: "国漫赛璐璐风格，干净线稿，饱和但克制的色彩，电影级光影",
    quality: "构图完整，细节清晰，画风统一",
  },
  {
    key: "riman",
    label: "日漫",
    visual: "日式动画风格，细腻线稿，柔和阴影，清透色彩",
    quality: "构图完整，细节清晰，画风统一",
  },
  {
    key: "realistic",
    label: "写实",
    visual: "写实电影风格，真实皮肤质感，浅景深，轻微胶片颗粒",
    quality: "电影感构图，光影真实，细节清晰",
  },
  {
    key: "3d",
    label: "3D",
    visual: "3D 动画电影风格，PBR 材质，体积光，干净轮廓",
    quality: "电影感构图，材质真实，细节清晰",
  },
  {
    key: "ink",
    label: "水墨",
    visual: "中国水墨动画风格，留白构图，墨色晕染，淡彩点缀",
    quality: "构图克制，层次清晰，画风统一",
  },
  {
    key: "cyber",
    label: "赛博",
    visual: "赛博朋克动画风格，霓虹冷光，潮湿反光，高对比色彩",
    quality: "电影感构图，霓虹层次清晰，画风统一",
  },
] as const satisfies readonly { key: StyleKey; label: string; visual: string; quality: string }[];

export const PLATFORM_OPTIONS = [
  { key: "jimeng", label: "即梦", hint: "自然语言长句" },
  { key: "kling", label: "可灵", hint: "运镜术语" },
  { key: "generic", label: "通用", hint: "中英混排关键词" },
] as const satisfies readonly { key: PlatformKey; label: string; hint: string }[];

export const ASPECT_OPTIONS: AspectKey[] = ["9:16", "16:9", "1:1"];

export const MOOD_OPTIONS = [
  { key: "suspense", label: "悬疑" },
  { key: "action", label: "热血" },
  { key: "healing", label: "治愈" },
  { key: "comedy", label: "搞笑" },
  { key: "daily", label: "日常" },
] as const satisfies readonly { key: MoodKey; label: string }[];

export const SHOT_COUNT_OPTIONS = [6, 8, 10, 12];

type RolePreset = { match: readonly string[]; role: string; look: string; mark: string; outfit: string; trait: string };

const ROLE_PRESETS: readonly RolePreset[] = [
  { match: ["外卖", "骑手"], role: "外卖员", look: "二十岁出头，黑色短发，眼神清亮", mark: "左眉尾有一道浅疤", outfit: "深蓝色冲锋衣，斜挎黑色外卖箱", trait: "沉默、警觉" },
  { match: ["学生", "校服", "教室"], role: "学生", look: "十七八岁，黑色短发或低马尾", mark: "右眼下方有一颗小痣", outfit: "白衬衫校服，旧帆布包", trait: "倔强、好奇" },
  { match: ["侦探", "刑警", "警察"], role: "侦探", look: "三十岁上下，胡茬，眼神锐利", mark: "左手虎口有一道旧疤", outfit: "深色风衣，胸前挂着旧证件", trait: "冷静、执拗" },
  { match: ["剑客", "侠客", "江湖"], role: "剑客", look: "束发，眉骨分明，手指修长", mark: "右耳戴一枚素银耳钉", outfit: "窄袖黑衣，腰间一柄旧剑", trait: "克制、锋利" },
  { match: ["机器人", "机械"], role: "机器人", look: "银灰色机身，关节处有磨损", mark: "左肩有一道焊接痕", outfit: "胸前一块暗着的指示灯", trait: "精确、迟钝" },
  { match: ["少女", "女孩"], role: "少女", look: "十六七岁，齐肩发，眼睛很亮", mark: "左耳后别一枚旧发卡", outfit: "浅色针织衫，帆布鞋", trait: "敏感、勇敢" },
  { match: ["少年", "男孩"], role: "少年", look: "十六七岁，短碎发，身形偏瘦", mark: "右眉上方有一道小疤", outfit: "连帽卫衣，旧球鞋", trait: "冲动、真诚" },
  { match: ["老人", "爷爷", "奶奶"], role: "老人", look: "头发花白，背有些驼", mark: "鼻梁上架着一副旧圆眼镜", outfit: "旧棉外套，手里拄着木杖", trait: "缓慢、温和" },
  { match: ["猫"], role: "流浪猫", look: "体型不大，毛发有些乱", mark: "左耳有一处缺口", outfit: "脖子上一圈灰扑扑的旧毛", trait: "警惕、聪明" },
  { match: ["狗"], role: "流浪狗", look: "中型犬，耳朵耷拉着", mark: "右耳尖缺了一小块", outfit: "脖子上有一圈旧项圈", trait: "忠诚、胆小" },
];

type ScenePreset = { match: readonly string[]; name: string; props: string; layout: string; baseLight: string; indoor?: boolean };

const SCENE_PRESETS: readonly ScenePreset[] = [
  {
    match: ["巷", "胡同", "街口", "街头"],
    name: "老城区巷口",
    props: "霓虹招牌、积水、纸箱",
    layout: "霓虹招牌在画面左后上方，积水从前景沿地面延伸到中景，纸箱靠在画面右侧墙边，巷道向画面深处收窄",
    baseLight: "暖黄路灯与青色霓虹在积水里拉出长影",
  },
  {
    match: ["教室", "学校", "校园"],
    name: "放学后的教室",
    props: "课桌、黑板、窗外的树影",
    layout: "黑板占住后方正面墙，课桌成排从前景延伸到后景，窗户在画面左侧，树影落在右侧课桌上",
    baseLight: "日光灯偏冷，课桌和黑板被照得发白",
    indoor: true,
  },
  {
    match: ["天台", "楼顶"],
    name: "城市天台",
    props: "水塔、晾衣绳、远处楼群",
    layout: "水塔在画面左后方，晾衣绳从左向右横跨画面上沿，远处楼群压在天际线，护栏沿画面右侧延伸",
    baseLight: "冷色天光压在城市边缘",
  },
  {
    match: ["地铁", "车站", "末班车"],
    name: "末班地铁站",
    props: "灯箱、闸机、空站台",
    layout: "闸机在前景成排，灯箱沿画面左侧墙面排列，站台向画面右后方延伸",
    baseLight: "冷白灯管把地面照得发亮",
    indoor: true,
  },
  {
    match: ["森林", "树林", "山"],
    name: "雾中森林",
    props: "高树、苔藓、远处的雾",
    layout: "高树在画面两侧形成纵向遮挡，苔藓铺在地面前景，雾在画面中后景层层叠开",
    baseLight: "斑驳的自然光从树冠漏下",
  },
  {
    match: ["海边", "沙滩", "海"],
    name: "海边堤岸",
    props: "防波堤、湿沙、远处的船灯",
    layout: "防波堤从画面右下方向左前方延伸，湿沙在前景反光，船灯排在画面中段的地平线上",
    baseLight: "低角度海光把影子拉得很长",
  },
  {
    match: ["办公室", "公司", "工位"],
    name: "深夜办公室",
    props: "显示器、咖啡杯、百叶窗",
    layout: "显示器在画面右侧工位，百叶窗在画面左侧墙面，咖啡杯在前景桌面，窗外灯火在画面后方",
    baseLight: "冷白屏幕光与窗外零星灯火",
    indoor: true,
  },
  {
    match: ["家", "房间", "卧室", "客厅"],
    name: "夜晚的房间",
    props: "台灯、旧沙发、半开的窗",
    layout: "台灯在画面右侧，旧沙发在中景偏左，半开的窗在画面左后方",
    baseLight: "暖色台灯只照亮一小块区域",
    indoor: true,
  },
  {
    match: ["古", "殿", "客栈"],
    name: "古镇长街",
    props: "灯笼、石板路、檐角",
    layout: "灯笼沿画面上沿两排延伸，石板路从前景通向画面深处，檐角压在画面右上方",
    baseLight: "暖色灯笼光在石板路上摇晃",
  },
];

const TIME_LIGHT: Record<string, string> = {
  雨夜: "暖黄路灯与青色霓虹在积水里拉出长影",
  雨天: "灰蓝色的天光被雨幕压得很低",
  雪夜: "冷白路灯照着缓慢落下的雪",
  雪天: "低饱和的雪光让一切变得安静",
  雾天: "乳白色的雾把远处的关系抹掉",
  清晨: "偏冷的晨光从低处漫上来",
  黄昏: "橙红色的夕阳贴着地平线",
  深夜: "稀疏的路灯把黑暗切成几块",
  夜晚: "夜色压在窗外，室内的灯光显得更亮",
  午后: "偏暖的日光落在物体边缘",
  傍晚: "蓝调时刻，天光和灯火交替",
};

const MOOD_BANKS: Record<MoodKey, {
  label: string;
  events: string[];
  dialogues: string[];
  emotions: string[];
  clues: string[];
  hooks: string[];
}> = {
  suspense: {
    label: "悬疑",
    events: ["画面外传来一声不该出现的响动", "手机屏幕自己亮起", "身后的门无风自动", "远处有人叫了一声名字"],
    dialogues: ["别回头。", "你听见了吗？", "……它刚才说话了。", "这里不该有人。"],
    emotions: ["呼吸慢慢平复，但手指还在发紧", "眼神沉下来，像是在计算什么", "嘴角动了一下，没有笑"],
    clues: ["反光里出现一张不该出现的脸", "物件表面多出一道新鲜的划痕", "亮起的屏幕上显示着一条已读的旧消息"],
    hooks: ["而某个影子还停在原地", "远处传来第二声", "灯灭了一盏"],
  },
  action: {
    label: "热血",
    events: ["远处爆出一声巨响", "对手先动了", "警报骤然拉响", "脚下的地面震了一下"],
    dialogues: ["就现在。", "还没结束。", "让开。", "再来一次。"],
    emotions: ["胸口起伏，眼神却越来越亮", "把疼痛压下去，重新站直", "嘴角带血，笑了一下"],
    clues: ["墙面多出一道正在扩大的裂缝", "某处亮起一个倒计时", "机关从墙后露了出来"],
    hooks: ["更大的东西正在靠近", "倒计时停在了最后一秒", "远处亮起第二道火光"],
  },
  healing: {
    label: "治愈",
    events: ["雨忽然停了", "一盏灯亮起来", "有人轻轻叫了一声名字", "风把窗帘吹开"],
    dialogues: ["原来你一直在。", "先回家吧。", "雨停了。", "慢一点也没关系。"],
    emotions: ["肩膀终于松下来", "眼眶有点热，但没有哭", "很轻地笑了一下"],
    clues: ["桌上多了一杯还温着的水", "窗边摆着一张旧照片", "纸上写着一行很轻的字"],
    hooks: ["窗外的灯还亮着", "锅里传来很小的声音", "有人把门留了一条缝"],
  },
  comedy: {
    label: "搞笑",
    events: ["一个路人打了个超响的喷嚏", "外卖箱自己弹开", "一只鞋从画面外飞了过来", "手机掉进了水坑"],
    dialogues: ["这单我不送了。", "你会说话？", "加钱吗？", "当我没说。"],
    emotions: ["表情从震惊变成心虚", "假装若无其事地移开视线", "张了张嘴，没发出声音"],
    clues: ["旁边贴着一张歪掉的小广告", "包装上写着“概不负责”", "墙上画着一个很丑的笑脸"],
    hooks: ["又一声更响的喷嚏", "第二只鞋飞了过来", "灯牌开始闪"],
  },
  daily: {
    label: "日常",
    events: ["手机震了一下", "末班车进站", "有人在远处招手", "钟表走到整点"],
    dialogues: ["今天也辛苦了。", "你到了吗？", "再等五分钟。", "吃了吗？"],
    emotions: ["把外套拢紧了一点", "看了一眼时间", "很自然地叹了口气"],
    clues: ["手机屏幕显示着一条没回的消息", "门边多出一把不属于自己的伞", "桌上贴着一张便利贴"],
    hooks: ["手机又震了一下", "站台的灯开始闪", "远处的人还在等"],
  },
};

const COUNT_TO_INDICES: Record<number, number[]> = {
  6: [0, 1, 3, 4, 7, 9],
  8: [0, 1, 2, 3, 4, 6, 7, 9],
  10: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  12: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

interface BeatContext {
  character: CharacterCard;
  companion: CharacterCard | null;
  scene: SceneCard;
  mood: MoodKey;
  weather: string;
  prop: string;
  event: string;
  emotion: string;
  clue: string;
  hook: string;
  variant: number;
  duration: number;
  first: boolean;
  screen: { side: string; eye: string };
}

interface BeatTemplate {
  label: string;
  size: string;
  camera: string;
  composition: string;
  transition: string;
  companion?: boolean;
  pose: (ctx: BeatContext) => string;
  motion: (ctx: BeatContext) => string;
}

const BEAT_POOL: BeatTemplate[] = [
  {
    label: "建立",
    size: "大全景",
    camera: "缓慢推近",
    composition: "环境铺满画面，主体位于画面近层，背景建筑在主体身后层层叠放，前景物件与主体前后遮挡",
    transition: "叠化",
    pose: (ctx) =>
      `${ctx.character.name}${pick(
        [
          `一脚刚从画面${ctx.screen.side}边缘迈入，身体微侧，脚步尚未落下`,
          `停在画面${ctx.screen.side}边缘的入口，肩膀紧绷，正欲迈步`,
          `半个身子从画面${ctx.screen.side}边缘进入，一只手搭在身旁的物件上`,
        ],
        ctx.variant,
      )}。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.character.name}从画面${ctx.screen.side}边缘走入，脚步放得很轻，最后在${ctx.prop}旁停住。`
        : `${ctx.character.name}先从画面${ctx.screen.side}边缘进入，脚步放得很轻，然后经过前景的${ctx.prop}，最后在画面${ctx.screen.side}侧停住，视线扫向画面${ctx.screen.eye}深处。`,
  },
  {
    label: "引入",
    size: "中景",
    camera: "跟拍",
    composition: "人物半身占据画面主体，身后环境保留层次，人物与背景物件形成前后遮挡",
    transition: "硬切",
    pose: (ctx) =>
      `${ctx.character.name}${pick(
        ["侧身站着，一只手搭在身旁的物件上", "站定不动，重心压在一只脚上", "半侧着身，目光望向画面外某处"],
        ctx.variant,
      )}。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.character.name}先${roleVerb(ctx.character.role)}，然后慢慢侧过身，目光落向画面${ctx.screen.eye}深处。`
        : `${ctx.character.name}先${roleVerb(ctx.character.role)}，然后慢慢侧过身，${
            ctx.first ? `视线越过前景的${ctx.prop}，` : ""
          }最后望向画面${ctx.screen.eye}深处。`,
  },
  {
    label: "细节",
    size: "特写",
    camera: "固定",
    composition: "局部充满画面，背景虚化，被摄物件与主体手指前后叠放",
    transition: "硬切",
    pose: (ctx) =>
      `镜头压在${ctx.prop}上，${ctx.character.name}的手指悬停在上面，${pick(
        ["指节微微绷紧", "指腹离表面只剩一线", "指尖正触到边缘"],
        ctx.variant,
      )}。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `镜头压在${ctx.prop}上，${ctx.character.name}的手指先停了一瞬，然后轻轻按下去。`
        : `镜头压在${ctx.prop}上，${ctx.character.name}的手指先停了一瞬，然后顺着表面缓缓滑过，最后停在${pick(
            ["一道划痕上", "边缘的缺口上", "积水的反光上"],
            ctx.variant,
          )}。`,
  },
  {
    label: "触发",
    size: "中近景",
    camera: "轻微手持",
    composition: "腰部以上，人物在前、同伴在后形成前后遮挡，动作方向可读",
    transition: "快速摇镜",
    companion: true,
    pose: (ctx) =>
      `就在此刻，${ctx.event}；${ctx.character.name}的头抬到一半，${
        ctx.companion ? `${ctx.companion.name}也竖起了耳朵` : "眼睛已经睁大"
      }。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `就在此刻，${ctx.event}；${ctx.character.name}先僵了一下，然后猛地抬头，视线定在画面${ctx.screen.eye}深处${
            ctx.companion ? `，${ctx.companion.name}也竖起耳朵` : ""
          }。`
        : `就在此刻，${ctx.event}；${ctx.character.name}先僵了一下，然后猛地抬头，视线定在画面${ctx.screen.eye}深处，片刻之后慢慢朝那个方向挪了半步${
            ctx.companion ? `，${ctx.companion.name}也竖起耳朵跟在身后` : ""
          }。`,
  },
  {
    label: "反应",
    size: "近景",
    camera: "快速推近",
    composition: "胸部以上，眼神是视觉中心，前景留一点虚影形成遮挡增加纵深",
    transition: "硬切",
    pose: (ctx) =>
      `${ctx.character.name}${pick(["呼吸停住的瞬间，眼神还没落定", "瞳孔刚缩起来的瞬间", "手指刚收紧的瞬间"], ctx.variant)}。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.character.name}先是呼吸一停，然后眼神从迟疑变成警觉，最后慢慢吐出一口气。`
        : `${ctx.character.name}先是呼吸一停，然后眼神从迟疑变成警觉，视线在画面里扫了一圈，最后重新落回${ctx.prop}上。`,
  },
  {
    label: "靠近",
    size: "中景",
    camera: "横移",
    composition: "双人关系构图，中间保留距离，人物与同伴一前一后叠放",
    transition: "硬切",
    companion: true,
    pose: (ctx) =>
      `${ctx.companion?.name ?? "一个身影"}停在离${ctx.character.name}几步远的地方，两方身影在地面上叠出一层影子。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.companion?.name ?? "一个身影"}先从画面${ctx.screen.eye}侧走近一步，然后停住；${ctx.character.name}没有后退。`
        : `${ctx.companion?.name ?? "一个身影"}先从画面${ctx.screen.eye}深处走近，然后在几步外停住；${ctx.character.name}没有后退，双方僵持了一瞬。`,
  },
  {
    label: "转折",
    size: "特写",
    camera: "仰拍",
    composition: "低机位仰拍，主体压住画面，前景物件在画面下方形成遮挡",
    transition: "闪白",
    pose: (ctx) => `${ctx.clue}的瞬间，${ctx.character.name}的神情停在半变未变的当口。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.clue}，${ctx.character.name}的神情先是僵住，然后变了。`
        : `${ctx.clue}，${ctx.character.name}的神情先是僵住，然后一点一点变了，最后眼神里多出某种决心。`,
  },
  {
    label: "高潮",
    size: "全景",
    camera: "环绕手持",
    composition: "动作与环境同时可读，主体位于画面中心偏前，环境在四周铺开",
    transition: "硬切",
    companion: true,
    pose: (ctx) =>
      `${ctx.character.name}身体绷紧，蓄势待发，定格在${climaxVerb(ctx.character.role)}的起始姿势。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.character.name}${climaxVerb(ctx.character.role)}，一气呵成。`
        : `${ctx.character.name}先${climaxVerb(ctx.character.role)}，然后顺势向前，把动作做满，最后稳稳收住。`,
  },
  {
    label: "落点",
    size: "中景",
    camera: "缓慢拉远",
    composition: "人物偏画面一侧，环境重新进入画面，人物身后留出呼吸空间",
    transition: "叠化",
    pose: (ctx) => `${ctx.character.name}停在原地，${ctx.emotion}。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.character.name}停在原地，${ctx.emotion}，然后慢慢抬起头。`
        : `${ctx.character.name}停在原地，${ctx.emotion}，然后慢慢抬起头，最后朝画面${ctx.screen.eye}侧看了一眼，没有回头。`,
  },
  {
    label: "钩子",
    size: "大全景",
    camera: "固定",
    composition: "大环境占满画面，主体很小，人物与场景形成大小叠放对比",
    transition: "黑场",
    pose: (ctx) =>
      `${ctx.character.name}退到画面${ctx.screen.eye}侧很远的位置，只剩一个小小的轮廓，四周环境保持原样。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `画面拉远，${ctx.character.name}退成画面深处的一个小轮廓，${ctx.hook}。`
        : `画面先缓缓拉远，${ctx.character.name}退成画面深处的一个小轮廓，片刻之后，${ctx.hook}。`,
  },
  {
    label: "插入",
    size: "特写",
    camera: "快速摇镜",
    composition: "细节充满画面，制造信息缺口，前景虚影与主体形成遮挡",
    transition: "硬切",
    pose: (ctx) => `${ctx.prop}的细节占满画面，${ctx.character.name}的视线刚扫过来。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.prop}的细节一闪而过，${ctx.character.name}的视线追了过去。`
        : `${ctx.prop}的细节先一闪而过，${ctx.character.name}的视线追了过去，然后停在${pick(
            ["上面的划痕", "那道反光", "边缘的缺口"],
            ctx.variant,
          )}上。`,
  },
  {
    label: "余波",
    size: "中近景",
    camera: "固定",
    composition: "腰部以上，情绪落在面部，背景物件在身后层层虚化",
    transition: "淡出",
    pose: (ctx) => `${ctx.character.name}低头看着${ctx.prop}，动作停在半途。`,
    motion: (ctx) =>
      ctx.duration <= 3
        ? `${ctx.character.name}先低头看了一眼${ctx.prop}，然后做出了决定。`
        : `${ctx.character.name}先低头看了一眼${ctx.prop}，然后把它放回原处，最后朝画面${ctx.screen.eye}侧转身离开，没有再回头。`,
  },
];

function stylePreset(key: StyleKey) {
  return STYLE_OPTIONS.find((item) => item.key === key) ?? STYLE_OPTIONS[0];
}

function styleLockOf(input: StoryInput): string {
  const style = stylePreset(input.style);
  return `${style.visual}；${style.quality}`;
}

function frameOf(aspect: AspectKey): string {
  return aspect === "9:16" ? "竖屏 9:16" : aspect === "16:9" ? "横屏 16:9" : "方形 1:1";
}

function platformPreset(key: PlatformKey) {
  return PLATFORM_OPTIONS.find((item) => item.key === key) ?? PLATFORM_OPTIONS[0];
}

function moodLabel(key: MoodKey) {
  return MOOD_OPTIONS.find((item) => item.key === key)?.label ?? "悬疑";
}

function pick<T>(items: readonly T[], seed: number): T {
  return items[Math.abs(seed) % items.length];
}

function detectRole(story: string): RolePreset {
  return ROLE_PRESETS.find((preset) => preset.match.some((word) => story.includes(word))) ?? {
    match: [],
    role: "主角",
    look: "黑色短发，眼神清亮，轮廓干净",
    mark: "左手腕有一道浅疤",
    outfit: "深色外套，衣角有些旧",
    trait: "克制、敏锐",
  };
}

const DEFAULT_SCENE: ScenePreset = {
  match: [],
  name: "城市街角",
  props: "路灯、便利店招牌、湿漉漉的地面",
  layout: "路灯在画面左上方，便利店招牌在画面右侧，湿地面从前景铺到中景",
  baseLight: "路灯与店铺灯光交替",
};

const SHIFT_CUE = /走进|走入|进入|回到|来到|赶往|冲向|冲进|跑进|推进|推门|离开|走出|转场|随后|之后|第二天|另一边|与此同时/;

function detectSceneSequence(story: string): { presets: ScenePreset[]; shiftAt: number | null } {
  const hits: { preset: ScenePreset; index: number }[] = [];
  for (const preset of SCENE_PRESETS) {
    let first = -1;
    for (const word of preset.match) {
      const index = story.indexOf(word);
      if (index >= 0 && (first < 0 || index < first)) first = index;
    }
    if (first >= 0) hits.push({ preset, index: first });
  }
  hits.sort((a, b) => a.index - b.index);

  const presets: ScenePreset[] = [];
  let shiftAt: number | null = null;
  for (const hit of hits) {
    if (!presets.length) {
      presets.push(hit.preset);
      continue;
    }
    if (presets.some((preset) => preset.name === hit.preset.name) || shiftAt !== null) continue;
    const windowStart = Math.max(0, hit.index - 12);
    const around = story.slice(windowStart, hit.index + 2);
    const cue = around.match(SHIFT_CUE);
    if (cue) {
      presets.push(hit.preset);
      shiftAt = windowStart + (cue.index ?? 0);
    }
  }
  return { presets: presets.length ? presets : [DEFAULT_SCENE], shiftAt };
}

const SIZE_RANK: Record<string, number> = { 特写: 1, 近景: 2, 中近景: 3, 中景: 4, 全景: 5, 大全景: 6 };

function spaceModeOf(
  index: number,
  beat: Pick<BeatTemplate, "size" | "camera">,
  previous: Pick<BeatTemplate, "size" | "camera"> | null,
  firstOfScene: boolean,
): SpaceMode {
  if (index === 0) return "same";
  if (firstOfScene) return "newScene";
  const wide = (SIZE_RANK[beat.size] ?? 4) >= 5;
  const moving = /横移|环绕|拉远|跟拍|摇镜/.test(beat.camera);
  const widened = previous ? (SIZE_RANK[beat.size] ?? 4) > (SIZE_RANK[previous.size] ?? 4) : false;
  return wide || moving || widened ? "reveal" : "same";
}

function detectTime(story: string): string {
  if (/雨/.test(story)) return /夜|晚/.test(story) ? "雨夜" : "雨天";
  if (/雪/.test(story)) return /夜|晚/.test(story) ? "雪夜" : "雪天";
  if (/雾/.test(story)) return "雾天";
  if (/清晨|早晨|黎明/.test(story)) return "清晨";
  if (/黄昏|夕阳|傍晚/.test(story)) return "黄昏";
  if (/晚自习/.test(story)) return "夜晚";
  if (/夜|晚|凌晨/.test(story)) return "深夜";
  if (/午|白天|正午/.test(story)) return "午后";
  return "傍晚";
}

function detectWeather(story: string): string {
  if (/雨/.test(story)) return "雨丝不断落下，";
  if (/雪/.test(story)) return "雪片缓慢飘落，";
  if (/雾/.test(story)) return "雾在空气里缓慢移动，";
  return "";
}

function detectCompanion(story: string, leadRole: string): CharacterCard | null {
  if (leadRole !== "流浪猫" && story.includes("猫")) {
    return {
      id: "companion",
      name: "橘猫",
      role: "会说话的猫",
      anchor: "橘猫，左耳有一处缺口，黄色眼睛，脖子系着一枚旧铜铃",
      faceAnchor: "左耳有一处缺口，黄色眼睛",
      trait: "慵懒、毒舌",
    };
  }
  if (leadRole !== "流浪狗" && story.includes("狗")) {
    return {
      id: "companion",
      name: "土狗",
      role: "跟着主角的狗",
      anchor: "中型土狗，耳朵耷拉着，右耳尖缺了一小块，脖子上有一圈磨旧的项圈",
      faceAnchor: "耳朵耷拉着，右耳尖缺了一小块",
      trait: "忠诚、胆小",
    };
  }
  if (story.includes("机器人")) {
    return {
      id: "companion",
      name: "小机器人",
      role: "来历不明的机器人",
      anchor: "小型机器人，银灰色外壳，左肩有一道焊接痕，胸口有一块暗着的指示灯",
      faceAnchor: "银灰色外壳，左肩有一道焊接痕",
      trait: "精确、迟钝",
    };
  }
  return null;
}

function buildLead(input: StoryInput, role: RolePreset): CharacterCard {
  const custom = input.protagonist?.trim();
  const name = custom ? custom.split(/[，,、\s]/)[0] : role.role;
  let anchor: string;
  if (custom && custom.length >= 12) {
    anchor = custom;
  } else if (custom) {
    anchor = `${custom}${custom.includes(role.role) ? "" : `，${role.role}`}，${role.look}，${role.mark}，${role.outfit}`;
  } else {
    anchor = `${role.role}，${role.look}，${role.mark}，${role.outfit}`;
  }
  const faceAnchor = custom && custom.length >= 12 ? custom : `${role.look}，${role.mark}`;
  return {
    id: "lead",
    name,
    role: role.role,
    anchor,
    faceAnchor,
    trait: role.trait,
  };
}

function roleVerb(role: string): string {
  if (role.includes("外卖")) return "把外卖箱往身侧挪了挪";
  if (role.includes("学生")) return "把书包带攥紧";
  if (role.includes("侦探")) return "用指节敲了敲墙面";
  if (role.includes("剑客")) return "拇指顶开剑鞘";
  if (role.includes("机器人")) return "眼部指示灯闪了一下";
  if (role.includes("猫")) return "从纸箱后探出头";
  if (role.includes("老人")) return "扶住墙慢慢站直";
  return "停下脚步";
}

function climaxVerb(role: string): string {
  if (role.includes("外卖")) return "向前迈出一步，把外卖箱挡在身前";
  if (role.includes("学生")) return "把书包甩到肩上，冲了出去";
  if (role.includes("侦探")) return "掀开挡在前面的木板";
  if (role.includes("剑客")) return "拔剑出鞘";
  if (role.includes("机器人")) return "抬起手臂挡在前面";
  if (role.includes("猫")) return "弓起背，发出低低的喉音";
  return "向前迈出一步";
}

const MOOD_QUALIFIER: Record<MoodKey, string> = {
  suspense: "动作收敛克制",
  action: "动作干脆利落",
  healing: "动作轻缓自然",
  comedy: "动作夸张但不失控",
  daily: "动作自然松弛",
};

const DIALOGUE_TONE: Record<MoodKey, string> = {
  suspense: "压低声音，语气发紧",
  action: "声音短促",
  healing: "声音很轻",
  comedy: "语气夸张",
  daily: "语气平常",
};

const SCENE_SFX: Record<string, string> = {
  "老城区巷口": "<霓虹灯牌发出轻微的电流声，远处有断续的滴水声>",
  "放学后的教室": "<日光灯的电流嗡鸣，窗外风吹树叶的沙沙声>",
  "城市天台": "<风声掠过栏杆，远处城市车流声低沉>",
  "末班地铁站": "<远处列车进站的轰鸣，广播声断断续续>",
  "雾中森林": "<树叶摩擦的沙沙声，远处一声鸟叫>",
  "海边堤岸": "<海浪一下一下拍打堤岸，海风低鸣>",
  "深夜办公室": "<空调送风的低响，键盘偶尔响一声>",
  "夜晚的房间": "<半开的窗被风吹得轻轻晃动，钟表滴答作响>",
  "古镇长街": "<灯笼在风里轻轻摇晃，远处人声稀疏>",
};

function sfxFor(scene: SceneCard): string {
  const parts: string[] = [];
  if (SCENE_SFX[scene.name]) parts.push(SCENE_SFX[scene.name]);
  if (/雨/.test(scene.time)) {
    parts.push(scene.indoor ? "<雨点砸在窗玻璃上>" : "<雨点砸在地面和篷布上，积水里偶尔有脚步声>");
  } else if (/雪/.test(scene.time)) {
    parts.push("<雪片落地的轻响，风声低低掠过>");
  } else if (/雾/.test(scene.time)) {
    parts.push("<远处传来一声模糊的闷响>");
  }
  return parts.join("，");
}

// ============================================================
// 摄影决策链（写实画风专属的提示词要求）
// 把每次生成当作一次真实拍摄，按顺序决策：
// ① 机位与焦段（怎么看）→ ② 光位与光质（情绪）→ ③ 胶片与冲扫（色彩科学）
// → ④ 景深与快门（虚实与时间感）→ ⑤ 走位与构图（遮挡叠放，见 BEAT_POOL）
// → ⑥ 瑕疵细节（镜头眩光、扫描灰尘、颗粒，真实感的来源）
// ============================================================

const PHOTO_POSITION: Record<string, string> = {
  大全景: "高机位俯拍，环境尽收眼底",
  全景: "平视机位，人物与环境各占一半",
  中景: "平视机位，与人物视线齐平",
  中近景: "平视机位，距离人物两三步远",
  近景: "平视机位，贴近人物",
  特写: "贴近被摄物的微距机位",
};

const PHOTO_LENS: Record<string, string> = {
  大全景: "24mm 广角，边缘轻微拉伸",
  全景: "35mm 纪实焦段，人物与环境并存",
  中景: "50mm 人眼视角，透视自然",
  中近景: "85mm 中长焦，背景轻微压缩",
  近景: "85mm 中长焦，五官立体",
  特写: "135mm 长焦，空间压缩",
};

const PHOTO_LIGHT: Record<MoodKey, readonly string[]> = {
  suspense: [
    "主光硬而偏冷，从人物侧后方打过来，肩线勾出一圈轮廓，半张脸沉在阴影里",
    "环境光从人物身后漫过来，正面大部分沉在暗部，只有眼睛里反着一点光",
    "一束窄光从画面深处斜切进来，把人物切成明暗两半",
  ],
  action: [
    "主光从人物侧前方 45° 打过来，硬质，肌肉线条和衣褶立体分明",
    "侧逆光勾勒人物轮廓，正面靠环境反光补光，明暗对比强烈",
    "主光从人物身后爆发出来，人物剪影边缘嵌着一圈亮边",
  ],
  healing: [
    "主光是柔软的散射光，从人物侧前方漫过来，阴影过渡柔和",
    "逆光的暖色天光给人物勾出一圈柔和的发丝光",
    "散射光软质，从人物侧上方漫下来，人物轮廓柔和",
  ],
  comedy: [
    "主光平而亮，从正面均匀打来，人物表情一览无余",
    "明暗对比刻意减弱，光线均匀地铺在人物脸上",
  ],
  daily: [
    "主光是自然散射光，软质，从人物侧面漫过来，明暗过渡自然",
    "暖色主光与冷色环境光各占一边，色温对比温和",
  ],
};

interface FilmLook {
  film: string;
  iso: number;
  process: string;
  scan: string;
  note: string;
}

const PHOTO_FILM: Record<string, FilmLook> = {
  雨夜: { film: "Kodak Portra 800", iso: 800, process: "迫冲一档", scan: "Fuji SP-3000 扫描", note: "高光轻微泛青，暗部偏暖，暗部颗粒可见" },
  深夜: { film: "Kodak Portra 800", iso: 800, process: "迫冲一档", scan: "Fuji SP-3000 扫描", note: "高光轻微泛青，暗部偏暖，暗部颗粒可见" },
  夜晚: { film: "Kodak Portra 800", iso: 800, process: "迫冲一档", scan: "Fuji SP-3000 扫描", note: "高光轻微泛青，暗部偏暖，暗部颗粒可见" },
  雨天: { film: "Fujifilm C200", iso: 200, process: "C-41 标准冲扫", scan: "Fuji SP-3000 扫描", note: "青绿清淡，湿润的空气感" },
  雪夜: { film: "Kodak Portra 400", iso: 400, process: "C-41 标准冲扫", scan: "Fuji SP-3000 扫描", note: "冷调干净，颗粒细腻" },
  雪天: { film: "Kodak Portra 400", iso: 400, process: "C-41 标准冲扫", scan: "Fuji SP-3000 扫描", note: "冷调干净，颗粒细腻" },
  雾天: { film: "Kodak Portra 400", iso: 400, process: "C-41 标准冲扫", scan: "Noritsu 扫描", note: "低反差，灰调柔和" },
  清晨: { film: "Kodak Portra 160", iso: 160, process: "C-41 标准冲扫", scan: "Noritsu 扫描", note: "低感细颗粒，晨光通透" },
  黄昏: { film: "Kodak Gold 200", iso: 200, process: "C-41 标准冲扫", scan: "Fuji SP-3000 扫描", note: "暖调高饱和，琥珀色天光" },
  傍晚: { film: "Cinestill 800T", iso: 800, process: "C-41 冲扫", scan: "Noritsu 扫描", note: "灯光处泛出红色光晕" },
  午后: { film: "Kodak Ektar 100", iso: 100, process: "C-41 标准冲扫", scan: "Noritsu 扫描", note: "色彩浓郁通透" },
};

const PHOTO_APERTURE: Record<string, string> = {
  大全景: "f/8 全景深",
  全景: "f/4 中等景深",
  中景: "f/2.8 浅景深",
  中近景: "f/2 浅景深",
  近景: "f/1.8 浅景深",
  特写: "f/1.4 极浅景深",
};

const PHOTO_IMPERFECTIONS: readonly string[] = [
  "逆光方向留一点片状暖色镜头眩光，底片上有少量扫描灰尘，暗部细颗粒",
  "边缘轻微暗角，画面里有一点灰尘和细微划痕，颗粒细腻均匀",
  "高光处有极轻的镜头眩光，底片干净，颗粒均匀细腻",
];

interface PhotoChain {
  position: string;
  lens: string;
  light: string;
  film: string;
  aperture: string;
  shutter: string;
  iso: string;
  imperfection: string;
}

const LIGHT_INDEX: Record<MoodKey, number> = { suspense: 1, action: 0, healing: 0, comedy: 0, daily: 0 };

const FILL_SIZES: readonly string[] = ["中近景", "近景", "特写"];

function photoChain(
  input: StoryInput,
  shot: Omit<Shot, "firstFrame" | "videoPrompt" | "anchorOk">,
  scene: SceneCard,
): PhotoChain | null {
  if (input.style !== "realistic") return null;
  const film = PHOTO_FILM[scene.time] ?? PHOTO_FILM["傍晚"];
  const weather: "雨" | "雪" | "雾" | "" = /雨/.test(scene.time)
    ? "雨"
    : /雪/.test(scene.time)
      ? "雪"
      : /雾/.test(scene.time)
        ? "雾"
        : "";
  const fill = FILL_SIZES.includes(shot.size) ? "；近景加一块柔和反光板提亮面部暗部，主光方向不变" : "";
  const position = shot.camera.includes("仰拍")
    ? "低机位仰拍，贴近被摄物，前景物件压住画面下沿"
    : (PHOTO_POSITION[shot.size] ?? "平视机位");
  return {
    position,
    lens: PHOTO_LENS[shot.size] ?? "50mm 人眼视角",
    light: `以场景光源为唯一动机，${pick(PHOTO_LIGHT[input.mood], LIGHT_INDEX[input.mood])}${fill}`,
    film: `${film.film} ${film.process}，${film.scan}，${film.note}`,
    aperture: PHOTO_APERTURE[shot.size] ?? "f/2.8 浅景深",
    shutter: shotShutter(shot.size, input.mood, weather, shot.intensity),
    iso: String(film.iso),
    imperfection: pick(PHOTO_IMPERFECTIONS, shot.id * 7 + 3),
  };
}

const SCREEN = { side: "右", eye: "左" } as const;

function flowTarget(character: CharacterCard): string {
  if (character.role.includes("猫") || character.role.includes("狗")) return "毛发和耳朵";
  if (character.role.includes("机器人")) return "外壳边缘的细线";
  return "衣角、发丝和下摆";
}

function cameraPhysics(camera: string, eye: string): string {
  if (camera.includes("推近")) return "机位在人物前方平视，距离由远到近，缓慢向前推进";
  if (camera.includes("拉远")) return "机位在人物前方平视，距离由近到远，缓慢向后撤退";
  if (camera.includes("横移")) return "机位与人物视线垂直，沿画面水平方向横移";
  if (camera.includes("跟拍")) return "机位在人物侧前方，与人物同向移动，保持中景距离";
  if (camera.includes("环绕")) return "机位绕人物小幅环绕，保持全景距离，人物始终在画面中心偏前";
  if (camera.includes("仰拍")) return "机位低于人物视线，向上仰拍，镜头贴近被摄物";
  if (camera.includes("摇镜")) return `机位固定，镜头沿水平方向快速摇向画面${eye}侧`;
  if (camera.includes("手持")) return "机位在人物前方一步距离，手持轻微晃动，主体位置不变";
  return "机位固定，不移动，距离保持不变";
}

function motionPhysics(character: CharacterCard, scene: SceneCard): string {
  const cloth = flowTarget(character);
  const drift = SCREEN.side;
  const from = SCREEN.eye;
  if (/雨/.test(scene.time)) {
    return `风从画面${from}侧吹向${drift}侧，雨丝向画面${drift}侧倾斜，${cloth}向画面${drift}侧飘动`;
  }
  if (/雪/.test(scene.time)) {
    return `风从画面${from}侧吹向${drift}侧，雪片向画面${drift}侧飘移，${cloth}向画面${drift}侧飘动`;
  }
  if (/雾/.test(scene.time)) {
    return `风从画面${from}侧吹向${drift}侧，雾气向画面${drift}侧缓慢流动，${cloth}向画面${drift}侧轻摆`;
  }
  return `${cloth}自然垂落，随动作向画面${drift}侧轻摆`;
}

function refStance(character: CharacterCard): string {
  return /猫|狗|兔|狐|鸟|狼/.test(`${character.role}${character.name}`)
    ? "四足站立，身体侧转四十五度朝向镜头"
    : "全身站姿，正面朝向镜头，双臂自然下垂";
}

function buildCharacterRefs(characters: CharacterCard[], input: StoryInput): CharacterRef[] {
  const lock = styleLockOf(input);
  return characters.map((char) => ({
    id: char.id,
    name: char.name,
    sheet: `竖构图 2:3，纯白无缝背景，柔和均匀的棚拍布光，画面里只有${
      char.anchor.startsWith(char.name) ? char.anchor : `${char.name}，${char.anchor}`
    }，${refStance(char)}，中性表情，标志性随身物保留，${lock}，全身完整入镜，头顶与脚底留出余量。`,
    face: `方形 1:1，纯白无缝背景，柔和均匀的棚拍布光，${char.name}的面部特写，面部特征：${char.faceAnchor}，正脸看向镜头，中性表情，五官清晰，${lock}，面部占满画幅。`,
  }));
}

function buildSceneRef(scene: SceneCard, input: StoryInput): string {
  return `${frameOf(input.aspect)}画幅，空镜，画面中没有人，${scene.name}，${scene.time}，${scene.light}；${scene.layout}。${styleLockOf(input)}。`;
}

function buildFirstFrame(
  input: StoryInput,
  shot: Omit<Shot, "firstFrame" | "videoPrompt" | "anchorOk">,
  character: CharacterCard,
  scene: SceneCard,
  photo: PhotoChain | null,
  space: SpaceMode,
) {
  const lock = styleLockOf(input);
  const frame = frameOf(input.aspect);
  if (shot.id === 1 || space === "newScene") {
    const photoText = photo
      ? [
          `【镜头】${photo.position}，${photo.lens}；${photo.aperture}，${photo.shutter}。`,
          `胶片与冲扫：${photo.film}；瑕疵细节：${photo.imperfection}。`,
        ]
      : [];
    const refs =
      shot.id === 1
        ? "先上传角色全身定妆照、角色面部特写和场景基准图"
        : "先上传角色全身定妆照、角色面部特写和新场景基准图";
    return [
      `${frame}画幅，${lock}。`,
      `【参考图】${refs}；人物五官、发型、服装与场景陈设以参考图为准。`,
      `【人物】${character.anchor.startsWith(character.name) ? character.anchor : `${character.name}，${character.anchor}`}。`,
      `【场景】${scene.name}，${scene.time}，${scene.light}；${scene.layout}。`,
      `【本镜】${shot.size}，${shot.composition}；${shot.pose}`,
      ...photoText,
    ].join("\n");
  }
  const photoText = photo ? `【镜头】${photo.position}，${photo.lens}；${photo.aperture}，${photo.shutter}。` : "";
  const refs =
    space === "reveal"
      ? "上传上一镜视频的最后一帧截图和场景基准图；人物、服装与光线以末帧为准，画面外区域以场景基准图为准，固定陈设的位置与朝向保持不变，只改机位与景别。"
      : "上传上一镜视频的最后一帧截图；人物、服装、光线与场景全部沿用，只改机位与景别。";
  return [
    `${frame}画幅，${lock}。`,
    `【参考图】${refs}`,
    `【本镜】${shot.size}，${shot.composition}；${shot.pose}`,
    photoText,
  ]
    .filter(Boolean)
    .join("\n");
}

function buildVideoPrompt(
  input: StoryInput,
  shot: Omit<Shot, "firstFrame" | "videoPrompt" | "anchorOk">,
  character: CharacterCard,
  scene: SceneCard,
  photo: PhotoChain | null,
  companion: CharacterCard | null,
  physicsNote?: string,
) {
  const lock = styleLockOf(input);
  const qualifier = MOOD_QUALIFIER[input.mood];
  const action = shot.action.replace(/[。！？!?]+$/, "");
  const mustHave = input.mustHave?.trim();
  const side =
    shot.composition.match(/中景偏(左|右)|主体.{0,4}(左|右)侧|主体位于画面(左|右)/)?.slice(1).find(Boolean) ??
    SCREEN.side;
  const facing =
    `${shot.pose}${shot.action}`.match(/身体朝向(?:画面)?(左|右)/)?.[1] ?? (side === "左" ? "右" : "左");
  const subject = `${character.name}位于画面${side}侧，身体朝向画面${facing}侧${
    shot.companionVisible && companion ? `，${companion.name}在画面${side === "左" ? "右" : "左"}侧` : ""
  }`;
  const camera = `${shot.camera}（${shot.pace}）；${cameraPhysics(shot.camera, SCREEN.eye)}；景别 ${shot.size}；时长 ${shot.duration} 秒`;
  const tech = photo ? `；焦段 ${photo.lens}；光圈 ${photo.aperture}；快门 ${photo.shutter}；ISO ${photo.iso}` : "";
  const motion = physicsNote ?? motionPhysics(character, scene);

  if (input.platform === "kling") {
    return [
      `主体：${character.name}（外观与首帧一致）；${subject}。`,
      `动作：${action}，${qualifier}。`,
      `运镜：${shot.camera}（${shot.pace}），${cameraPhysics(shot.camera, SCREEN.eye)}。`,
      `动态：${motion}。`,
      `景别：${shot.size}${tech}；时长：${shot.duration}s。`,
      `光线：与首帧一致。${mustHave ? `必须出现：${mustHave}。` : ""}`,
    ].join("\n");
  }
  if (input.platform === "generic") {
    return [
      `Subject: ${character.name} (matching the first frame), ${subject}.`,
      `Action: ${action}, ${qualifier}.`,
      `Camera: ${shot.camera} (${shot.pace}); ${cameraPhysics(shot.camera, SCREEN.eye)}.`,
      `Motion: ${motion}.`,
      `Shot: ${shot.size}${photo ? `; Lens: ${photo.lens}; Aperture: ${photo.aperture}; Shutter: ${photo.shutter}; ISO: ${photo.iso}` : ""}; Duration: ${shot.duration}s.`,
      `Lighting: match the first frame.${mustHave ? ` Must include: ${mustHave}.` : ""}`,
    ].join("\n");
  }

  const sfx = sfxFor(scene);
  const dialogue =
    shot.dialogue !== "—" ? `，${character.name}${DIALOGUE_TONE[input.mood]}说{${shot.dialogue}}` : "";
  return [
    `【主体】${subject}，外观与首帧一致。`,
    `【动作】${action}，${qualifier}。`,
    `【运镜】${camera}。`,
    `【动态】${motion}。`,
    `【声音】${[sfx, dialogue.replace(/^，/, "")].filter(Boolean).join("；") || "保持环境原声，口型与动作同步"}。`,
    `【风格】${lock}${photo ? `；${photo.film}；${photo.imperfection}` : ""}。`,
    mustHave ? `【必须出现】${mustHave}。` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

const DIALOGUE_SHOTS = [3, 5, 7, 8];

function dialogueFor(shootIndex: number, mood: MoodKey, variation: number): string {
  const ordinal = DIALOGUE_SHOTS.indexOf(shootIndex);
  if (ordinal < 0) return "—";
  return pick(MOOD_BANKS[mood].dialogues, variation * 3 + ordinal);
}

export function buildStoryboard(input: StoryInput, variation = 0): Storyboard {
  const story = input.story.trim();
  if (!story) {
    throw new Error("先写一句故事，再生成分镜。");
  }
  const role = detectRole(story);
  const lead = buildLead(input, role);
  const companion = detectCompanion(story, role.role);
  const { presets: scenePresets, shiftAt } = detectSceneSequence(story);
  const time = detectTime(story);
  const scenes: SceneCard[] = scenePresets.map((preset) => {
    const light = preset.indoor ? preset.baseLight : TIME_LIGHT[time] ?? preset.baseLight;
    return {
      name: preset.name,
      time,
      light,
      props: preset.props,
      layout: preset.layout,
      indoor: preset.indoor,
      anchor: `${preset.name}，${time}，${light}，${preset.props}；${preset.layout}`,
    };
  });
  const scene = scenes[0];
  const characters = companion ? [lead, companion] : [lead];
  const reference: ReferencePack = {
    styleLock: styleLockOf(input),
    characters: buildCharacterRefs(characters, input),
    scenes: scenes.map((item) => ({ name: item.name, prompt: buildSceneRef(item, input) })),
  };
  const bank = MOOD_BANKS[input.mood];
  const beatIndices = COUNT_TO_INDICES[input.shotCount] ?? COUNT_TO_INDICES[10];
  const shiftShotIndex =
    shiftAt === null || scenes.length < 2
      ? -1
      : Math.min(
          Math.max(Math.round((shiftAt / Math.max(story.length, 1)) * beatIndices.length) - 1, 1),
          beatIndices.length - 2,
        );
  const director = buildDirectorPlan({
    mood: input.mood,
    ending: input.ending,
    lead,
    companion,
    sceneName: scene.name,
    sceneTime: scene.time,
    indoor: scenePresets[0].indoor,
    beats: beatIndices.map((beatIndex) => ({
      label: BEAT_POOL[beatIndex].label,
      companion: Boolean(BEAT_POOL[beatIndex].companion),
    })),
  });
  const shots = beatIndices.map((beatIndex, index) => {
    const beat = BEAT_POOL[beatIndex];
    const direction = director.beats[index];
    const seed = variation * 11 + index * 5 + beatIndex;
    const sceneIndex = shiftShotIndex >= 0 && index >= shiftShotIndex ? 1 : 0;
    const shotScene = scenes[sceneIndex];
    const firstOfScene = index === 0 || index === shiftShotIndex;
    const space = spaceModeOf(
      index,
      beat,
      index > 0 ? BEAT_POOL[beatIndices[index - 1]] : null,
      index === shiftShotIndex,
    );
    const ctx: BeatContext = {
      character: lead,
      companion,
      scene: shotScene,
      mood: input.mood,
      weather: detectWeather(story),
      prop: scenePresets[sceneIndex].props.split("、")[0],
      event: pick(bank.events, seed),
      emotion: pick(bank.emotions, seed),
      clue: pick(bank.clues, seed),
      hook: pick(bank.hooks, seed),
      variant: variation,
      duration: input.shotDuration,
      first: firstOfScene,
      screen: { side: SCREEN.side, eye: SCREEN.eye },
    };
    const action = beat.motion(ctx);
    const pose = beat.pose(ctx);
    const base: Omit<Shot, "firstFrame" | "videoPrompt" | "anchorOk"> = {
      id: index + 1,
      beat: beat.label,
      duration: input.shotDuration,
      size: beat.size,
      camera: beat.camera,
      action,
      pose,
      dialogue: dialogueFor(index, input.mood, variation),
      transition: beat.transition,
      composition: beat.composition,
      companionVisible: Boolean(beat.companion && companion),
      narrative: direction.narrative,
      pace: direction.pace,
      intensity: direction.intensity,
      space,
      sceneIndex,
      sceneName: shotScene.name,
    };
    const photo = photoChain(input, base, shotScene);
    const tech: ShotTech | undefined = photo
      ? { position: photo.position, lens: photo.lens, aperture: photo.aperture, shutter: photo.shutter, iso: photo.iso }
      : undefined;
    const withTech = { ...base, tech };
    const firstFrame = buildFirstFrame(input, withTech, lead, shotScene, photo, space);
    const videoPrompt = buildVideoPrompt(input, withTech, lead, shotScene, photo, companion);
    const styleOk = firstFrame.includes(stylePreset(input.style).visual);
    const identityOk = firstFrame.includes(lead.name) || action.includes(lead.name);
    const continuityOk =
      firstOfScene || space === "newScene"
        ? firstFrame.includes(shotScene.name)
        : firstFrame.includes("最后一帧");
    return {
      ...withTech,
      firstFrame,
      videoPrompt,
      anchorOk: styleOk && identityOk && continuityOk,
    };
  });

  return {
    title: `${scenes.map((item) => item.name).join(" → ")} · ${moodLabel(input.mood)}分镜`,
    logline: story,
    style: input.style,
    styleLabel: stylePreset(input.style).label,
    aspect: input.aspect,
    platform: input.platform,
    platformLabel: platformPreset(input.platform).label,
    mood: input.mood,
    totalDuration: shots.reduce((sum, shot) => sum + shot.duration, 0),
    mustHave: input.mustHave?.trim() ?? "",
    characters,
    scene,
    scenes,
    reference,
    shots,
    director,
  };
}

export function buildStoryboardFromAnalysis(input: StoryInput, analysis: ScriptAnalysis): Storyboard {
  const characters: CharacterCard[] = analysis.characters.map((character, index) => ({
    id: `c${index + 1}`,
    name: character.name,
    role: character.role,
    anchor: character.anchor,
    faceAnchor: character.faceAnchor || `${character.name}的五官比例固定，皮肤质感清晰`,
    trait: character.trait || "情绪克制，反应清楚",
  }));
  const lead = characters[0];
  const companion = characters[1] ?? null;
  const castNames = analysis.characters.map((character) => character.name);
  const cleanLayout = (text: string) =>
    text
      .split(/[，,；;。]/)
      .map((part) => part.trim())
      .filter((part) => part && !castNames.some((name) => part.includes(name)))
      .join("，");
  const scenes: SceneCard[] = analysis.scenes.map((scene) => {
    const layout = cleanLayout(scene.layout) || scene.layout;
    return {
      name: scene.name,
      time: scene.time,
      light: scene.light,
      props: scene.props,
      layout,
      indoor: scene.indoor,
      anchor: `${scene.name}，${scene.time}，${scene.light}，${scene.props}；${layout}`,
    };
  });
  const scene = scenes[0];
  const reference: ReferencePack = {
    styleLock: styleLockOf(input),
    characters: buildCharacterRefs(characters, input),
    scenes: scenes.map((item) => ({ name: item.name, prompt: buildSceneRef(item, input) })),
  };

  const shotInputs = analysis.shots.slice(0, 12).map((item) => {
    const text = `${item.action}${item.pose}`;
    const visible = characters.filter((character) => item.characters.includes(character.name));
    const primary = visible.includes(lead) ? lead : (visible[0] ?? lead);
    const secondary =
      visible.find((character) => character.id !== primary.id) ??
      (companion && companion.id !== primary.id && text.includes(companion.name) ? companion : null);
    const physicsNote = /风|吹|飘|掀|翻卷|扬起|斜落|垂落|飞散/.test(item.action)
      ? "织物、发丝与画面中的悬浮颗粒沿同一受力方向运动，风向与动作描述保持一致"
      : undefined;
    return {
      ...item,
      sceneIndex: Math.min(Math.max(item.sceneIndex, 0), scenes.length - 1),
      primary,
      secondary,
      physicsNote,
    };
  });

  const director = buildDirectorPlan({
    mood: input.mood,
    ending: input.ending,
    lead,
    companion,
    sceneName: scene.name,
    sceneTime: scene.time,
    indoor: scenes[0].indoor,
    beats: shotInputs.map((item) => ({
      label: item.beat,
      companion: Boolean(item.secondary),
    })),
  });

  const logline = analysis.logline.trim().replace(/[。！？!?]+$/, "");
  const revealLabel = shotInputs[director.revealShot - 1]?.beat ?? "转折";
  const firstPrimaryName = shotInputs[0]?.primary.name ?? lead.name;
  const firstOther = shotInputs.findIndex(
    (item, index) => index > 0 && (item.primary.name !== firstPrimaryName || item.secondary),
  );
  const firstOtherName =
    firstOther > 0
      ? shotInputs[firstOther].primary.name !== firstPrimaryName
        ? shotInputs[firstOther].primary.name
        : shotInputs[firstOther].secondary?.name
      : null;
  director.intent = `${logline ? `围绕「${logline}」，` : ""}把关键信息压到第 ${director.revealShot} 镜（${revealLabel}）才确认，最后落在${director.ending}。`;
  director.opening = `第一镜只交代${firstPrimaryName}和空间，${
    firstOtherName ? `第 ${firstOther + 1} 镜才让${firstOtherName}入画` : "其他角色不入画"
  }；观众先看人，再看环境，最后才看线索。`;

  const shots = shotInputs.map((item, index) => {
    const direction = director.beats[index];
    const shotScene = scenes[item.sceneIndex];
    const firstOfScene = index === 0 || item.sceneIndex !== shotInputs[index - 1].sceneIndex;
    const previous = index > 0 ? shotInputs[index - 1] : null;
    const space = spaceModeOf(index, item, previous, index > 0 && firstOfScene);
    const action = item.action;
    const pose = item.pose;
    const base: Omit<Shot, "firstFrame" | "videoPrompt" | "anchorOk"> = {
      id: index + 1,
      beat: item.beat,
      duration: input.shotDuration,
      size: item.size,
      camera: item.camera,
      action,
      pose,
      dialogue: item.dialogue,
      transition: item.transition,
      composition: item.composition,
      companionVisible: Boolean(item.secondary),
      narrative: direction.narrative,
      pace: direction.pace,
      intensity: direction.intensity,
      space,
      sceneIndex: item.sceneIndex,
      sceneName: shotScene.name,
    };
    const photo = photoChain(input, base, shotScene);
    const tech: ShotTech | undefined = photo
      ? { position: photo.position, lens: photo.lens, aperture: photo.aperture, shutter: photo.shutter, iso: photo.iso }
      : undefined;
    const withTech = { ...base, tech };
    const primary = item.primary;
    const firstFrame = buildFirstFrame(input, withTech, primary, shotScene, photo, space);
    const videoPrompt = buildVideoPrompt(
      input,
      withTech,
      primary,
      shotScene,
      photo,
      item.secondary,
      item.physicsNote,
    );
    const styleOk = firstFrame.includes(stylePreset(input.style).visual);
    const identityOk =
      firstFrame.includes(primary.name) || action.includes(primary.name) || videoPrompt.includes(primary.name);
    const continuityOk =
      firstOfScene || space === "newScene"
        ? firstFrame.includes(shotScene.name)
        : firstFrame.includes("最后一帧");
    return {
      ...withTech,
      firstFrame,
      videoPrompt,
      anchorOk: styleOk && identityOk && continuityOk,
    };
  });

  const baseTitle = analysis.title.replace(/\s*分镜$/, "").trim() || "自制剧本";
  return {
    title: `${baseTitle} · ${moodLabel(input.mood)}分镜`,
    logline: analysis.logline || input.story.trim(),
    style: input.style,
    styleLabel: stylePreset(input.style).label,
    aspect: input.aspect,
    platform: input.platform,
    platformLabel: platformPreset(input.platform).label,
    mood: input.mood,
    totalDuration: shots.reduce((sum, shot) => sum + shot.duration, 0),
    mustHave: input.mustHave?.trim() ?? "",
    characters,
    scene,
    scenes,
    reference,
    shots,
    director,
  };
}

export function regenerateShot(
  input: StoryInput,
  board: Storyboard,
  shotIndex: number,
  variation: number,
): Storyboard {
  const next = buildStoryboard(input, variation);
  return {
    ...board,
    shots: board.shots.map((shot, index) => (index === shotIndex ? next.shots[index] : shot)),
  };
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\n/g, "<br>");
}

export function exportMarkdown(board: Storyboard): string {
  const director = board.director;
  const realistic = board.style === "realistic";
  const film = PHOTO_FILM[board.scene.time] ?? PHOTO_FILM["傍晚"];
  const lines: string[] = [
    `# ${board.title}`,
    "",
    `> ${board.logline}`,
    "",
    `画风：${board.styleLabel} ｜ 画幅：${board.aspect} ｜ 平台：${board.platformLabel} ｜ 总时长：${board.totalDuration} 秒`,
    "",
    `风格锁：${board.reference.styleLock}`,
    ...(board.mustHave ? ["", `必须保留：${board.mustHave}`] : []),
    "",
    "## 角色卡",
    "",
    ...board.characters.map((char) => `- **${char.name}（${char.role}）**：${char.anchor}；性格：${char.trait}`),
    "",
    "## 场景卡",
    "",
    ...board.scenes.map((item) => `- **${item.name}**：${item.anchor}`),
    "",
    "## 参考图提示词",
    "",
    "先各生成一张参考图（角色两张分开生成，不要拼图）。第 1 镜三张一起上传；同场景的后续镜头只截上一镜视频最后一帧；标注“空间补全”的镜头额外带上场景基准图；标注“换场”的镜头改用新场景基准图重新起镜。",
    "",
    ...board.reference.characters.flatMap((char) => [
      `### ${char.name}`,
      "",
      "**全身定妆照**",
      "",
      char.sheet,
      "",
      "**面部特写**",
      "",
      char.face,
      "",
    ]),
    ...board.reference.scenes.flatMap((item) => [`### 场景基准图 · ${item.name}`, "", item.prompt, ""]),
    "## 叙事意图",
    "",
    director.intent,
    "",
    `- 观众先看的人：${director.opening}`,
    `- 信息释放：第 ${director.revealShot} 镜（${board.shots[director.revealShot - 1]?.beat}）才确认关键信息`,
    `- 落点：镜 ${String(board.shots.length).padStart(2, "0")} · ${director.lastBeat}`,
    `- 推荐封面镜：镜 ${String(director.coverShot).padStart(2, "0")}（情绪曲线峰值）`,
    "",
    "## 分镜表",
    "",
    "| 镜号 | 时长 | 景别 | 运镜 | 叙事功能 | 画面 | 台词/旁白 | 转场 |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...board.shots.map(
      (shot) =>
        `| ${String(shot.id).padStart(2, "0")} | ${shot.duration}s | ${shot.size} | ${shot.camera} | ${escapeCell(shot.narrative)} | ${escapeCell(shot.action)} | ${escapeCell(shot.dialogue)} | ${shot.transition} |`,
    ),
    "",
  ];
  if (realistic) {
    lines.push(
      "## 机位与焦段",
      "",
      ...board.shots.map((shot) =>
        shot.tech
          ? `- 镜 ${String(shot.id).padStart(2, "0")} · ${shot.size}：${shot.tech.lens}，${shot.tech.position}，${shot.tech.aperture}，${shot.tech.shutter}，ISO ${shot.tech.iso}`
          : `- 镜 ${String(shot.id).padStart(2, "0")} · ${shot.size}`,
      ),
      "",
    );
  }
  lines.push(
    "## 人物调度",
    "",
    ...director.blocking.flatMap((person) => [`**${person.name}**`, "", ...person.lines.map((line) => `- ${line}`), ""]),
    "## 光线设计",
    "",
    `- 轴线：${director.axis.side}，视线向${director.axis.eye}`,
    `- 场景光：${board.scene.light}`,
    `- 明暗基调：${director.tone}`,
  );
  if (realistic) {
    lines.push(
      `- 色温：${director.kelvin}`,
      `- 光比：${director.ratio}`,
      "- 主光全场固定，同一场戏只换机位不换光源；仅近景、特写补一块柔和反光板",
      "",
      "## 胶片与冲扫",
      "",
      `- ${film.film} ${film.process}，${film.scan}`,
      `- ${film.note}；ISO ${film.iso}`,
      "- 全片同一卷、同一冲扫，不随镜头更换",
      "",
      "## 真实细节",
      "",
      ...director.details.map((detail) => `- ${detail}`),
      "",
    );
  }
  lines.push("## 镜头提示词", "");
  const frameLabel = (shot: Shot) => {
    if (shot.id === 1) return "**首帧图提示词**";
    if (shot.space === "newScene") return `**换场首帧提示词（${shot.sceneName}，上传新场景基准图）**`;
    if (shot.space === "reveal") return "**接续首帧提示词（末帧 + 场景基准图）**";
    return "**接续首帧提示词（用上一镜末帧作参考图）**";
  };
  for (const shot of board.shots) {
    lines.push(
      `### 镜 ${String(shot.id).padStart(2, "0")} · ${shot.beat} · ${shot.sceneName}`,
      "",
      frameLabel(shot),
      "",
      shot.firstFrame,
      "",
      "**图生视频提示词**",
      "",
      shot.videoPrompt,
      "",
    );
  }
  return lines.join("\n");
}

export function exportJson(board: Storyboard): string {
  return JSON.stringify(board, null, 2);
}
