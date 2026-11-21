---
name: shotlingo
description: 把故事、小说或剧本编译成可直接开拍的 AI 漫剧/短剧分镜：12 拍叙事结构、角色定妆照与场景空镜参考图提示词、逐镜首帧图提示词、即梦/可灵视频提示词、写实摄影参数与成片锚点质检。当用户要分镜表、镜头脚本、AI 视频提示词，或抱怨"人物每镜一张脸、场景乱跳、画风不统一"时使用。
---

# 镜语 ShotLingo · 分镜编译器

把一段文字变成一份能直接照着拍的表格：先**理解**剧本（人物考据、场景、12 拍节奏），再用**确定性规则编译**提示词（风格锁、参考图、首帧、视频提示词），最后给出拍摄顺序和质检清单。

核心分工：理解交给模型，措辞交给规则。模型只负责"看懂剧本里的人是谁、发生了什么、第几镜该转折"；画风、参考图句式、平台提示词格式全部由编译器统一生成，所以同一部片子里每一镜的措辞结构完全一致。

## 什么时候用

- 用户给了一段故事/小说/剧本，要分镜表、镜头脚本、AI 漫剧或短剧的拍摄方案。
- 用户已经有分镜，但人物每个镜头都变脸、场景跳来跳去、画风一镜一套。
- 用户要即梦（Jimeng）、可灵（Kling）可用的视频提示词，或者要"参考图 + 首帧 + 视频"的完整出片流程。

## 工作流（按顺序执行）

0. **确认参数**，缺的用默认值并说明：画风 `style`（guoman 国漫 / riman 日漫 / realistic 写实 / 3d / ink 水墨 / cyber 赛博）、画幅 `aspect`（9:16 / 16:9 / 1:1）、平台 `platform`（jimeng / kling / generic）、镜头数 `shotCount`（6 / 8 / 10 / 12）、单镜时长 `shotDuration`（3 / 5 / 10 秒）、情绪 `mood`（suspense 悬疑 / action 热血 / healing 治愈 / comedy 搞笑 / daily 日常），以及 `mustHave`（必须出现的画面元素）和 `ending`（本片落点）。
1. **读懂剧本 → 写 analysis JSON**。严格按 [references/script-to-json.md](references/script-to-json.md) 的人物考据规则、字段定义和 12 条镜头规则产出结构化 JSON；人物外观（anchor/faceAnchor）写不写得好，直接决定成片像不像同一个人。
2. **编译**：
   ```bash
   node scripts/compile.mjs 案子.json --out 分镜.md
   ```
   极简模式可以只给一句话故事（不带 analysis），由本地规则推导角色与场景；正式项目一律走完整模式。
3. **交付**：Markdown 里已经含角色卡、场景卡、参考图提示词、分镜表、逐镜首帧与视频提示词、摄影参数、人物调度、光线设计，直接整份给用户。
4. **讲解拍摄顺序**：按 [references/production-workflow.md](references/production-workflow.md) 的 6 步带用户出片；哪一镜崩了只重跑那一镜。
5. **质检**：命令行会报锚点通过率。不是全绿就回到第 1 步补 anchor 或场景名，别急着让用户去生成。

没有 Node 环境时：跳过第 2 步，直接按 references 里的规范手写同样的 Markdown 结构，规则一条都不能少。

## 硬规则（违反即返工）

- **风格锁全片唯一**：`visual + quality` 两段拼一次，只在每个提示词开头出现一次，每镜不重新描述画风。
- **一个角色两张参考图**：全身定妆照（竖构图 2:3，纯白无缝背景）+ 面部特写（方形 1:1，面部占满画幅），分两次生成。**不要九宫格、不要三视图**——1024 的图切九格后每格不足 400 像素，脸只剩几十像素，模型只能猜。
- **场景基准图是空镜**：画面里没有人，只交代光位、陈设、空间布局；换场必须换新的场景基准图。
- **首帧只写"画面里有什么"**：不写"不要/禁止/避免/没有"。负面词改写成正面描述（"不要模糊" → "五官清晰、发丝根根分明"）。
- **台词逐字保留**：剧本原台词不改写，没有台词写 `—`；旁白不算台词。
- **轴线固定**：主角默认在画面右侧、视线看向画左，同场景不越轴；同伴不入画时主角不看镜头，转折之后才第一次正视镜头。
- **历史/名著人物必须考据**：先判断时代、地域、身份、阵营，再用公认造型与随身物（诸葛亮纶巾鹤氅羽扇、关羽绿袍赤面长髯偃月刀、林黛玉清瘦苍白书卷气、孙悟空金箍虎皮裙金箍棒、包拯黑面月牙官帽）。禁止跨时代混搭，古代场景不出现现代物件。
- **镜头数必须等于要求数**：按剧情顺序覆盖主要转折，不遗漏、不重复同一条信息。

## 文件地图

| 文件 | 作用 |
| --- | --- |
| [references/script-to-json.md](references/script-to-json.md) | 剧本 → 结构化 JSON 的完整规则与提示词模板（**核心，先读这个**） |
| [references/narrative-structure.md](references/narrative-structure.md) | 12 拍职能表、6/8/10/12 镜裁剪、景别运镜转场白名单、情绪曲线、轴线与调度 |
| [references/prompt-spec.md](references/prompt-spec.md) | 风格锁、三类参考图、首帧提示词四种形态、三平台视频提示词规范、锚点质检定义 |
| [references/realism.md](references/realism.md) | 写实画风的摄影链：机位/焦段/光位/胶片/光圈/快门/瑕疵 |
| [references/production-workflow.md](references/production-workflow.md) | 6 步拍摄流程、逐镜循环、常见翻车与修法、平台限制 |
| [engine/](engine/) | 确定性编译器（TypeScript，Node ≥ 22.18 直接跑，无需构建） |
| [scripts/compile.mjs](scripts/compile.mjs) | 命令行入口：输入 JSON → 分镜 Markdown / 结构化 JSON |
| [assets/examples/](assets/examples/) | 《空城计》完整样例：剧本原文、analysis JSON、成品分镜 |

## 快速开始

```bash
# 1. 看样例成品长什么样
node scripts/compile.mjs --demo --stdout

# 2. 用自己的案子（完整模式，推荐）
node scripts/compile.mjs 我的案子.json --out 我的分镜.md

# 3. 极简模式：只给一句话故事
echo '{"story":"雨夜，外卖员在巷口捡到一只会说话的猫。","style":"guoman","aspect":"9:16","shotDuration":3,"platform":"jimeng","shotCount":10,"mood":"suspense"}' > 一句话.json
node scripts/compile.mjs 一句话.json
```

输出文件名默认是输入同名 `.storyboard.md`；加 `--json` 额外落一份结构化数据，方便二次加工。

## 输入 JSON 形状

```json
{
  "input": {
    "story": "剧本原文或一句话故事",
    "style": "guoman",
    "aspect": "9:16",
    "shotDuration": 3,
    "platform": "jimeng",
    "shotCount": 10,
    "protagonist": "主角补充（可空）",
    "mood": "suspense",
    "mustHave": "必须出现的画面元素（可空）",
    "ending": "本片落点（可空）"
  },
  "analysis": {
    "title": "空城计",
    "logline": "一句话故事，60 字内",
    "characters": [
      { "name": "诸葛亮", "role": "蜀汉丞相，谋士", "anchor": "全身外观", "faceAnchor": "面部特征", "trait": "表演基调" }
    ],
    "scenes": [
      { "name": "西城城楼", "time": "清晨，薄雾", "light": "光源方向与色温", "props": "关键陈设", "layout": "空间布局", "indoor": false }
    ],
    "shots": [
      { "beat": "建立", "sceneIndex": 0, "size": "大全景", "camera": "缓慢推近", "action": "连续动作", "pose": "首帧定格姿势", "dialogue": "—", "composition": "前中背景关系", "transition": "叠化", "characters": ["诸葛亮"] }
    ]
  }
}
```

## 常见追问怎么答

- **"能不能不要表格，只要提示词？"** 可以，`exportMarkdown` 的成果里每镜提示词都是独立的代码块式段落，直接抽取"镜头提示词"一节。
- **"人物还是不像怎么办？"** 先查参考图是否两张分开生成、是否带纯白无缝背景；再查首帧是否写了"以参考图为准"；最后查 anchor 是否混入了动作和背景（anchor 只能写人物本身）。
- **"能不能一镜到底？"** 不建议：AI 视频模型单次 3–5 秒最稳，长镜头靠分镜拼接 + 6–8 帧叠化完成。
