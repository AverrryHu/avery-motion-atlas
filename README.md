# Avery 的 AI 视频风格库

[进入放映室](https://averrryhu.github.io/avery-motion-atlas/) · [给 Agent 的风格目录](https://averrryhu.github.io/avery-motion-atlas/llms.txt)

挑一种你喜欢的影像气质，先看一支短片，再把风格 prompt 和自己的选题一起交给 AI。每段 prompt 描述导演如何看待题材、镜头靠近什么、剪辑跟着什么走，以及声音如何参与叙事。样片里的故事只是其中一种拍法。

| 风格 | 样片 | 适合尝试 |
| --- | --- | --- |
| [午夜电台](https://averrryhu.github.io/avery-motion-atlas/style.html?style=midnight-frequency) | 《城市睡着以后》 | 科技口播、城市随笔 |
| [纸上调查](https://averrryhu.github.io/avery-motion-atlas/style.html?style=paper-trail) | 《消失的一站》 | 有证据可循的产品讲解、知识科普 |
| [微观漫游](https://averrryhu.github.io/avery-motion-atlas/style.html?style=small-universe) | 《两滴之间》 | 科普、材质与工业设计 |
| [随身影像手记](https://averrryhu.github.io/avery-motion-atlas/style.html?style=pocket-essay) | 《我把手机翻了个面》 | 第一人称口播、产品体验 |

## 给自己的 Agent

从风格页复制 prompt，接上自己的选题。如果 Agent 能读链接，也可以直接对它说这句话。

> 读 https://averrryhu.github.io/avery-motion-atlas/styles/pocket-essay/style.md 。用「随身影像手记」拍一条 30 秒竖屏短片，题目是「我第一次带机器狗下楼」。我有出门、等电梯和走到小区门口三段手机素材。帮我写旁白和分镜，保留现场声音。

支持读取整个库的 Agent 可以从 [llms.txt](docs/llms.txt) 或 [JSON 目录](docs/styles/index.json) 取风格名、适用场景、提示词和样片地址。风格页的 Markdown 是复制按钮和 Agent 共用的文本。

## 继续收录

1. 在[个人灵感收件箱](https://averrryhu.github.io/avery-motion-atlas/inbox.html)记下原作、喜欢的处理，以及换一个题材后仍想保留的做法。草稿保存在当前浏览器。公开风格页里的片子与文字单独创作。
2. 用独立的一段中文写出导演提示词。把它套在另一个选题上读一遍，两条片子应当可以讲不同的故事。
3. 在 `docs/styles/<风格 ID>/` 放入 `style.md`、`film.mp4` 和 `cover.jpg`。在 `docs/styles/index.json` 登记风格与样片，并运行 `python3 tools/catalog.py` 更新 Agent 目录。
4. 在项目根目录运行 `python3 -m http.server --directory docs 8000` 本地浏览。GitHub Pages 发布源为 `main` 分支的 `/docs`。

## 参考

Lemo-Opuscar 对「一段风格提示词、一支示例片、一个自己的新题目」的组织方式给了这一版启发。更多项目的出处放在[研究笔记](research/README.md)里。[Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar)
