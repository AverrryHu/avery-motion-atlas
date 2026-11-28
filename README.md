# Avery 的 AI 视频风格库

[打开风格库](https://averrryhu.github.io/avery-motion-atlas/) · [浏览所有风格](https://averrryhu.github.io/avery-motion-atlas/#catalog) · [Agent 目录](docs/llms.txt)

选你要拍的场景，看一支原创示例短片。喜欢它的画面与节奏，就把导演提示词连同自己的选题发给 AI。每个风格页都精选三张剧照，点开可以跳到片中对应的一刻。

| 口播叙事 | 知识讲解 |
| --- | --- |
| [![餐桌和窗边的一顿早饭](docs/styles/pocket-essay/cover.jpg)](https://averrryhu.github.io/avery-motion-atlas/?scene=talk) | [![纸页上印着一座空站台](docs/styles/paper-trail/cover.jpg)](https://averrryhu.github.io/avery-motion-atlas/?scene=explain) |
| [**随身影像手记** ·《我把手机翻了个面》](https://averrryhu.github.io/avery-motion-atlas/?scene=talk) | [**纸上调查** ·《消失的一站》](https://averrryhu.github.io/avery-motion-atlas/?scene=explain) |
| **科普可视化** | **产品体验** |
| [![叶面上的露珠](docs/styles/small-universe/cover.jpg)](https://averrryhu.github.io/avery-motion-atlas/?scene=science) | [![桌面音量旋钮](docs/styles/tactile-test/cover.jpg)](https://averrryhu.github.io/avery-motion-atlas/?scene=product) |
| [**微观漫游** ·《两滴之间》](https://averrryhu.github.io/avery-motion-atlas/?scene=science) | [**手感实测** ·《把音量拧小一点》](https://averrryhu.github.io/avery-motion-atlas/?scene=product) |

**无对白叙事** · [立体木版画旅程《给灯塔送一颗星》](https://averrryhu.github.io/avery-motion-atlas/?scene=silent) 用三次落在布篷上的碰撞奏出旋律。换个题目，可以跟着唱针走进唱片沟槽，看看第一声音乐从哪里来。

也可从[午夜电台 ·《城市睡着以后》](https://averrryhu.github.io/avery-motion-atlas/style.html?style=midnight-frequency)试听声音怎样把几个空间接成一个故事。

## 给自己的 Agent

从风格页复制 prompt，接上自己的选题。如果 Agent 能读链接，也可以直接对它说这句话。

> 读 https://averrryhu.github.io/avery-motion-atlas/styles/pocket-essay/style.md 。用「随身影像手记」拍一条 30 秒竖屏短片，题目是「我第一次带机器狗下楼」。我有出门、等电梯和走到小区门口三段手机素材。帮我写旁白和分镜，保留现场声音。

支持读取整个库的 Agent 可以从 [llms.txt](docs/llms.txt) 或 [JSON 目录](docs/styles/index.json) 取风格名、适用场景、提示词和样片地址。风格页的 Markdown 是复制按钮和 Agent 共用的文本。

## 继续收录

1. 在[个人灵感收件箱](https://averrryhu.github.io/avery-motion-atlas/inbox.html)记下原作、喜欢的处理，以及换一个题材后仍想保留的做法。草稿保存在当前浏览器。公开风格页里的片子与文字单独创作。
2. 用独立的一段中文写出导演提示词。把它套在另一个选题上读一遍，两条片子应当可以讲不同的故事。
3. 在 `docs/styles/<风格 ID>/` 放入 `style.md`、`film.mp4` 和 `cover.jpg`。在 `docs/styles/index.json` 登记风格与样片。选出能看清变化的画面，将截图、时间点和短说明登记在 `beats`。首页各个场景的推荐与迁移选题放在同一文件的 `scenes` 中。运行 `python3 tools/catalog.py` 更新 Agent 目录。
4. 在项目根目录运行 `python3 -m http.server --directory docs 8000` 本地浏览。GitHub Pages 发布源为 `main` 分支的 `/docs`。

## 参考

Lemo-Opuscar 对「一段风格提示词、一支示例片、一个自己的新题目」的组织方式给了这一版启发。更多项目的出处放在[研究笔记](research/README.md)里。[Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar)
