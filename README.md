# Avery 的 AI 视频风格库

[打开在线风格库](https://averrryhu.github.io/avery-motion-atlas/) · [试用「细节对照」](https://averrryhu.github.io/avery-motion-atlas/studio.html?style=detail-compare)

四个可以换文案或素材的镜头。首页看样片，点进工作台调参数，复制给 AI 的指令，下载保留当前设置的工程。四个首发模板是独立制作的试用样例，覆盖口播、讲解、科普和产品演示。

![重音留白、旁注接力、逐点成像和细节对照的默认画面](docs/collection.jpg)

| 场景与模板 | 可以换什么 | 可直接取用 |
| --- | --- | --- |
| **口播 · 重音留白** | 铺垫句、重音词、补充句、强调色 | [默认样片](docs/media/pause-type.mp4) · [镜头说明](docs/recipes/pause-type.md) · [模板包](docs/downloads/pause-type.zip) |
| **讲解 · 旁注接力** | 同一张笔记上的三处摘录、批注、标题与墨色 | [默认样片](docs/media/margin-notes.mp4) · [镜头说明](docs/recipes/margin-notes.md) · [模板包](docs/downloads/margin-notes.zip) |
| **科普 · 逐点成像** | 标题、观察对象标签与点云颜色。内置地形用来演示采样，标签不会改变几何形状 | [默认样片](docs/media/scan-relief.mp4) · [镜头说明](docs/recipes/scan-relief.md) · [模板包](docs/downloads/scan-relief.zip) |
| **产品演示 · 细节对照** | 两张图片、标签、共同关注的位置和分界线颜色 | [默认样片](docs/media/detail-compare.mp4) · [镜头说明](docs/recipes/detail-compare.md) · [模板包](docs/downloads/detail-compare.zip) |

## 使用

解压后双击 `docs/index.html`，或者打开随分发包附带的「打开风格库.html」。浏览和调参数都在本机进行。下载的每个 ZIP 包含预览 MP4、独立编辑页、完整绘图代码、带时间的 MOTION.md、当前设置和本地渲染脚本。MP4 是默认样片，改过的设置可在解压后的文件夹运行 `node render.cjs` 输出新片，依赖见模板包内 README。

## 从参考到模板

1. 本机灵感收件箱用来记片段链接、作者、感兴趣的几秒和想借的动作。可以导出草稿。旧版六条外部候选在 [研究资料](research/README.md)。
2. 用自己的内容写出动作、节拍和替换项，另做绘图和演示。优先验证换一段文案或第二组素材后是否仍然讲得通。
3. 节拍、参数和绘图函数放在 `docs/recipes/*.js`。默认静音样片和封面放进 `docs/media/`。给新模板添加首页与工作台脚本引用，并在 `tools/build.py` 注册。
4. 从仓库根目录运行 `python3 tools/build.py` 重建镜头说明、默认模板包及站内定制打包文件。使用 `--portable 输出文件.html` 可生成单文件全站；该输出应放在 docs 之外。

## 发布

Mac 可双击根目录的「发布到GitHub.command」，按提示使用当前 GitHub 账号。脚本需要 Git 和 [GitHub CLI](https://cli.github.com)，默认新建公开仓库 `avery-motion-atlas`，推送后配置 GitHub Pages。已有项目按 GitHub 的 Settings → Pages 选择 main 分支与 /docs 即可。发布后的浏览和改参数仍由静态网页完成。

## 制作参考

模板的工程组织借鉴了 OpenMotion 关于时间线、可替换项、预览和源码同行分发的做法。本库使用自己的浏览器 Canvas 2D 实现和渲染脚本。OpenMotion Studio 的直接导入兼容性未经验证。[OpenMotion 原项目](https://github.com/nexu-io/openmotion)
