import { normalizeAnalysis, type ScriptAnalysis } from "./script-analysis.ts";

export const SCRIPT_EXAMPLE = `空城计

魏军十五万兵临西城，诸葛亮手中只剩老弱残兵。他命人打开四面城门，自己披上鹤氅、戴上纶巾，携两名小童登城楼，焚香操琴。

司马懿率铁甲大军抵达城下，远远望见城楼之上孔明端坐抚琴，神情自若，琴声不乱。司马懿勒马停住，左颊旧疤在日光里发白。

司马懿：城楼之上，可是孔明？
诸葛亮：正是。司马都督远道而来，何不入城一叙？

司马懿凝视许久，忽然抬手，大军缓缓后撤。`;

export const EXAMPLE_ANALYSIS: ScriptAnalysis = normalizeAnalysis(
  {
    title: "空城计",
    logline: "司马懿兵临西城，诸葛亮在城楼抚琴，以一座空城退去十五万大军。",
    characters: [
      {
        name: "诸葛亮",
        role: "蜀汉丞相，谋士",
        anchor:
          "五十岁上下，身形清瘦，肤色偏白，头戴青色纶巾，身披灰白鹤氅，内衬素色交领深衣，腰系青灰丝绦，足蹬黑色布履，右手持白羽扇，颏下长须及胸，指节修长",
        faceAnchor: "面形清癯，眉长入鬓，眼窝深，目光沉静，鼻梁挺直，薄唇，颏下长须，皮肤有细纹",
        trait: "沉静、克制，外松内紧",
      },
      {
        name: "司马懿",
        role: "魏军统帅",
        anchor:
          "五十岁上下，身形魁梧，肤色偏黄，头戴黑色铁盔，身披黑铁札甲，外罩暗红战袍，腰悬长剑，足蹬黑色战靴，左颊有一道旧疤",
        faceAnchor: "方脸，浓眉压眼，鹰目，鼻翼宽，短须，左颊旧疤，皮肤粗糙",
        trait: "多疑、锐利，情绪不外露",
      },
    ],
    scenes: [
      {
        name: "西城城楼",
        time: "清晨，薄雾",
        light: "晨光从画面左侧斜照，色温 4800K，城楼内侧阴影偏冷，香炉有暖色小光点",
        props: "古琴、琴案、铜香炉、城垛、半卷的蜀军旗帜",
        layout: "琴案与城垛在前景，诸葛亮坐在中景，城外旷野与远山在背景，木阶从画面右下延伸",
        indoor: false,
      },
      {
        name: "西城城下",
        time: "清晨，薄雾未散",
        light: "晨雾散射光，色温 5200K，铁甲反冷光，远处山影低饱和",
        props: "战马、长枪、魏军军旗、尘土",
        layout: "长枪与马头在前景交错，魏军阵列铺满中景，远山与雾在背景",
        indoor: false,
      },
    ],
    shots: [
      {
        beat: "建立",
        sceneIndex: 0,
        size: "大全景",
        camera: "缓慢推近",
        action:
          "诸葛亮端坐城楼琴案后，右手抬到琴弦上方，晨风从画面左侧吹向右侧，鹤氅下摆与长须向画面右侧轻摆，机位从城外平视缓慢推近城楼",
        pose: "诸葛亮端坐，身体朝向画面右，双手悬在琴上方，视线看向画左",
        dialogue: "—",
        composition: "城垛在前景压住下沿，诸葛亮在中景偏右，远山在背景层层叠放",
        transition: "叠化",
        characters: ["诸葛亮"],
      },
      {
        beat: "引入",
        sceneIndex: 0,
        size: "中景",
        camera: "横移",
        action:
          "诸葛亮右手落下拨弦，指尖从右向左划过琴弦，袖口随动作向画面右摆动，机位与视线垂直从左向右缓慢横移",
        pose: "诸葛亮端坐，右手悬在琴弦上方，左手按在琴左侧",
        dialogue: "—",
        composition: "铜香炉在左前景，古琴在中景，城楼木柱在画面右侧",
        transition: "切",
        characters: ["诸葛亮"],
      },
      {
        beat: "触发",
        sceneIndex: 1,
        size: "全景",
        camera: "仰拍",
        action:
          "司马懿勒马停在军阵前，右手握缰向后收，披风被画面右侧来风掀起，向画面左后方翻卷，机位低于马头向上仰拍",
        pose: "司马懿跨马而立，右手握缰，身体朝向画面右，视线看向画右城楼",
        dialogue: "城楼之上，可是孔明？",
        composition: "长枪在前景交错，司马懿与战马在中景，军旗与雾中远山在背景",
        transition: "切",
        characters: ["司马懿"],
      },
      {
        beat: "反应",
        sceneIndex: 0,
        size: "近景",
        camera: "固定",
        action:
          "诸葛亮指尖在弦上停住，眼皮微抬，视线转向画左城下，袖口停止摆动，机位固定不动",
        pose: "诸葛亮抬眼看向画左，右手停在琴弦上，肩背保持端正",
        dialogue: "—",
        composition: "琴弦在左前景虚化，诸葛亮面部位于画面右侧三分线",
        transition: "叠化",
        characters: ["诸葛亮"],
      },
      {
        beat: "转折",
        sceneIndex: 1,
        size: "中近景",
        camera: "缓慢推近",
        action:
          "司马懿眉头收紧，视线从城楼移向两侧山林，右手握缰的指节收紧，机位从马前缓慢推近面部",
        pose: "司马懿坐在马上，头略低，视线向画左上方，右手握缰",
        dialogue: "—",
        composition: "马鬃在前景下沿，司马懿面部在中景，军旗在背景虚化",
        transition: "切",
        characters: ["司马懿"],
      },
      {
        beat: "高潮",
        sceneIndex: 1,
        size: "大全景",
        camera: "拉远",
        action:
          "司马懿调转马头，军阵随令向画面深处退去，尘土从马蹄下向画面右前方翻涌，机位缓慢拉远露出完整山谷",
        pose: "司马懿背对镜头坐在马上，马头转向画左，军阵向远处展开",
        dialogue: "—",
        composition: "尘土在前景，军阵在中景，西城城楼在远处山脊上，雾气在背景",
        transition: "叠化",
        characters: ["司马懿"],
      },
      {
        beat: "落点",
        sceneIndex: 0,
        size: "全景",
        camera: "拉远",
        action:
          "诸葛亮放下右手，白羽扇从琴案边被拿起，晨风把鹤氅下摆吹向画面右侧，机位从琴案向后缓慢拉远",
        pose: "诸葛亮坐在琴案后，右手持羽扇停在膝上，视线看向画左城下",
        dialogue: "—",
        composition: "琴案与香炉在前景，诸葛亮在中景，空荡的城楼与远山在背景",
        transition: "黑场",
        characters: ["诸葛亮"],
      },
    ],
  },
  10,
);