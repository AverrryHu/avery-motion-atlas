# Avery 的 AI 视频风格收藏库

按口播包装、讲解画面、知识科普、产品演示查找有出处的视频风格。每张卡都关联一个具体手法、原作者和作品。初始六张卡是供 Avery 挑选的公开参考。

![六种候选风格的自制手法示意](docs/collection.jpg)

| 口播包装 | 讲解画面 | 知识科普 | 产品演示 |
| --- | --- | --- | --- |
| [节拍字效](https://adunext.github.io/adu-motion-video/examples/gallery/?template=01-E) | [纸面天平](https://adunext.github.io/adu-motion-video/examples/gallery/?template=02-A) · [复古版画拼贴](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/vintage-collage/) | [点云测绘](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/lidar-survey/) | [滑动对照](https://vincentwei1021.github.io/video-shotcraft/#before-after-slider-scrub) · [产品拆解](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/teardown/) |

**本地浏览**　完整解压后，双击 `docs/index.html`。本地即可浏览目录和播放手法示意，观看原作需要网络。

**公开发布**　在 Mac 上双击根目录的 `发布到GitHub.command`。脚本需要 [GitHub CLI](https://cli.github.com) 和 Git。按提示登录后，它会在当前 GitHub 账号下创建公开仓库 `avery-motion-atlas`，发布 `main` 分支的 `/docs`，并在终端显示 GitHub 返回的网址。之后从同一文件夹再次运行即可更新。若使用现有同名仓库，请从该仓库的本地克隆操作。也可以把本项目文件提交到自己的仓库，在 Settings → Pages 选择 Deploy from a branch、main 和 /docs。[GitHub Pages 文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 添加一条收藏

1. 刷到喜欢的片段，在网页的「灵感收件箱」记下原作链接、作者、时间点和喜欢之处。本机草稿存在当前浏览器里，切换设备前可以导出留存。
2. 公开展示时，在 `docs/catalog.js` 的 `ATLAS_CARDS` 中复制一条相近记录，填入唯一的英文 `id`、标题、作者、原作 `source` 和自己的观察。仅有视频原片、没有仓库时可省略 `repo`。可用 `segment` 记重点片段的起止，用 `why` 写你喜欢这一段的具体原因。有作者官方可直接播放的 MP4 时可增加 `video`，官方样片页仍保留。
3. `scenes` 可多选，`talk`、`explain`、`science`、`product` 对应四个场景。用 `tags` 标记审美或剪辑特征。用 `candidate` 标待挑参考，确认值得长期收录后将 `status` 改成 `selected`。`art` 可沿用相近的站内示意，独特的新示意在 `docs/art.js` 中添加。
4. 检查网页上的卡片、原片和来源，提交改动后 Pages 会更新。读者可在 GitHub 仓库的 Issues → New issue → 推荐一个视频风格，提交带时间点的建议。

作者原片、素材与开源工程的使用范围以各原作说明为准。站内 Canvas 预览为独立绘制的手法示意。分享具体片段时，保留原作者、可定位的原链接及必要署名。
