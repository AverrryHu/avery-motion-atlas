# Avery的视频风格库

拍一条新视频时，先看几支同场景的参考，再决定怎么拍。选片卡把原作放在前面，附上入选理由和一段可迁移的中文导演提示词。点击卡片可以继续看作者的示例，也可以把喜欢的处理用到自己的选题。

[打开视频风格库](https://averrryhu.github.io/avery-motion-atlas/) · [按场景阅读完整选片笔记](docs/llms.txt) · [给 Agent 的 JSON](docs/selection.json)

| 拍什么 | 看片时留意什么 |
| --- | --- |
| [口播](https://averrryhu.github.io/avery-motion-atlas/?scene=talk) | 说话的人何时留在画面里？在哪个词上把视线交给字幕、图像或手边的道具？ |
| [产品宣传](https://averrryhu.github.io/avery-motion-atlas/?scene=product) | 产品轮廓怎么被认出来？哪个动作让人看懂它能做什么？ |
| [电影叙事](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema) | 光从哪里来，人物与空间有多远，哪一次切镜改变了情绪？ |
| [知识科普](https://averrryhu.github.io/avery-motion-atlas/?scene=science) | 观众先看到什么变化，再理解哪个概念？图形和时间能说明怎样的因果？ |
| [单镜头 / 特效](https://averrryhu.github.io/avery-motion-atlas/?scene=shot) | 转场前后的哪一处形状、动作或构图接得上？这个镜头放在片中哪里最有效？ |

## 分场景选片

<!-- selection:start -->
<details>
<summary>口播 · 7 个参考</summary>

| 风格卡 | 入选理由 | 看原作或示例 |
| --- | --- | --- |
| [桌边口述，切到实际操作](https://averrryhu.github.io/avery-motion-atlas/?scene=talk&ref=open-ali-abdaal-workflow) | 让人先认出使用工具的那个人，再看他在桌边具体怎么做。每个插入镜头都替他说清一个日常动作，工具清单因而有了生活的顺序。 | [5 tools I use every day](https://releases.open-design.ai/open-motion/media/sha256/03b9096a894f0572289ec31f9476854e660113852a97b4898c5b88158030b9a8.gif) · Ali Abdaal |
| [杂志分栏口播](https://averrryhu.github.io/avery-motion-atlas/?scene=talk&ref=adu-01-d) | 人物与图像可以占据同一个跨页。当一侧保持安静，观众便有位置消化另一侧的新信息。 | [01-D · 杂志分屏](https://adunext.github.io/adu-motion-video/examples/gallery/?template=01-D) · 阿杜实验室 |
| [创办者的实验日记](https://averrryhu.github.io/avery-motion-atlas/?scene=talk&ref=open-khris-sheer-founder) | 真人自述交代自己为什么要做这次实验，日常补拍则把判断放回生活里。这样的剪法可以保留尝试过程里的笨拙和不确定。 | [The Founder Experiments, Ep. 1](https://releases.open-design.ai/open-motion/media/sha256/0359b48294cb978df976f9ae2ab6ca4644854bee438dca09accc1144c30259bc.gif) · @khris.sheer |
| [瑞士网格排版](https://averrryhu.github.io/avery-motion-atlas/?scene=talk&ref=lemo-swiss-motion) | 同一张海报依次示范层级、对齐和破格。适合把口播里的几条判断压到同一块版面上，让观众直接看见差异。 | [海报的五条规则](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/swiss-motion/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [真人讲解，屏幕举证](https://averrryhu.github.io/avery-motion-atlas/?scene=talk&ref=open-john-tagudin-capso) | 讲者、真实界面和局部指示各做一件事。观众知道为什么要看这一步，也能在界面里找到该动手的位置，适合一条视频只教会一个操作。 | [Tool demo with callouts](https://releases.open-design.ai/open-motion/media/sha256/a8a09b0b4837125c948bcdeff964ae7a9ff971ea0275927d045bc72f81141d72.gif) · @john.tagudin |
| [人物与悬浮工具卡](https://averrryhu.github.io/avery-motion-atlas/?scene=talk&ref=open-dan-martell-tools) | 说话的人负责判断，悬浮小卡负责让人记住被比较的工具。名词有了固定的位置，观众就能把注意力留给讲者的理由。 | [What’s the best AI tool right now?](https://releases.open-design.ai/open-motion/media/sha256/0d7e7316322a28b6ce9013beaee4208c84b12bbb5565f04fcbc175c72e6aeadc.gif) · Dan Martell |
| [重音上的动态排字](https://averrryhu.github.io/avery-motion-atlas/?scene=talk&ref=adu-01-e) | 一个词既是字幕也是施力点，字与旁边物件的撞击能给一句话留下记忆。 | [01-E · 节拍字效](https://adunext.github.io/adu-motion-video/examples/gallery/?template=01-E) · 阿杜实验室 |

</details>

<details>
<summary>产品宣传 · 8 个参考</summary>

| 风格卡 | 入选理由 | 看原作或示例 |
| --- | --- | --- |
| [双色套印的合作海报](https://averrryhu.github.io/avery-motion-atlas/?scene=product&ref=onetake-overlap) | 两张噪点色版各自都读不出图形，粉版与蓝版对准的一刻，交叠处才显出紫色的 &amp;。套印精度直接说清了两人合作的价值。 | [overlap](https://github.com/feitangyuan/onetake/blob/main/cases/overlap-15s/overlap.mp4) · 泡椒肥汤圆（feitangyuan） |
| [暗场玻璃棚拍](https://averrryhu.github.io/avery-motion-atlas/?scene=product&ref=lemo-glass-product) | 透明耳机在黑场中靠边缘高光显形，再借爆炸视图解释内部。材质揭示与功能揭示有先后。 | [Aura：听见光](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/glass-product/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [从拥堵到分流](https://averrryhu.github.io/avery-motion-atlas/?scene=product&ref=openmotion-notion-custom-agents) | 先把任务排整齐，再让它们挤到难以辨认。产品接手后重新出现秩序。功能价值直接写在画面密度里。 | [Notion — Custom Agents](https://open-design.ai/templates/notion-custom-agents-motion-design/) · Notion |
| [用一万多块屏幕拼图](https://averrryhu.github.io/avery-motion-atlas/?scene=product&ref=onetake-domino) | 从单部手机起步，成千上万块屏幕连锁倒下，视角拉远后才看见它们拼出的图。尺度变化本身承担了叙事。 | [domino](https://github.com/feitangyuan/onetake/blob/main/cases/domino-25s/domino.mp4) · 泡椒肥汤圆（feitangyuan） |
| [沿轴产品拆解](https://averrryhu.github.io/avery-motion-atlas/?scene=product&ref=lemo-teardown) | 半块开源键盘逐层分开再合拢，外壳、按键和主控的位置关系始终可追踪。适合靠结构说服人的产品。 | [二十一键](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/teardown/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [一个圆点串起整条片](https://averrryhu.github.io/avery-motion-atlas/?scene=product&ref=onetake-one-dot) | 同一个点依次承担输入提示、菜单、加载环、弹簧曲线和字母 i 上的小点。极少的图形足以让眼睛记住它走过的路径。 | [one-dot](https://github.com/feitangyuan/onetake/blob/main/cases/one-dot-15s/one-dot.mp4) · 泡椒肥汤圆（feitangyuan） |
| [餐饮品牌的火焰快切](https://averrryhu.github.io/avery-motion-atlas/?scene=product&ref=vibe-burger) | 火焰的暖色把多个近景串在一起，镜头可以切得很快，观众仍能记住主角是汉堡。适合用原料和制作动作讲质感的食品短片。 | [Burger King — Flame Shift](https://raw.githubusercontent.com/vibe-motion/skills/main/brand-launch-video-star/assets/burger-king-flame-shift.gif) · Vibe Motion |
| [用一个请求串起两块屏](https://averrryhu.github.io/avery-motion-atlas/?scene=product&ref=openmotion-an-agent-payment-with-human-approval) | 相同的一笔请求穿过对话和手机确认界面，信息链始终可追。适合解释带有人工确认的多设备流程。 | [An agent payment with human approval](https://open-design.ai/templates/an-agent-payment-with-human-approval-motion-design/) · Stripe |

</details>

<details>
<summary>电影叙事 · 8 个参考</summary>

| 风格卡 | 入选理由 | 看原作或示例 |
| --- | --- | --- |
| [纸雕灯箱里的末班车](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema&ref=lemo-paper-lantern) | 雪山、隧道、海岸都围着同一列车展开。到站后逐扇熄灭的车窗，把告别这个抽象动作拍得很具体。 | [末班夜车](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/paper-lantern/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [城市交响蒙太奇](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema&ref=lemo-city-symphony) | 车流、人流和天光各有自己的拍子。老纽约与当代街景并置，让一座城的时间成为可见的东西。 | [纽约的一天](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/city-symphony/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [六十年代间谍片头](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema&ref=lemo-spy-titles) | 被追逐的钥匙给字幕一个空间尺度，剪影可以从字缝里穿过。打击乐成为剪辑点，四种颜色已经足够。 | [天鹅绒密码](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/spy-titles/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [暗处的胶片直刻](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema&ref=lemo-scratch-film) | 深蓝底上，几粒琥珀色的光就勾出鱼腹。到拉远的一幅，整群鱼仍用同一串小光点来认，个体和群体的关系一眼就懂。 | [胶片直刻《夜里往上游》](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/scratch-film/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [赛璐璐夜行](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema&ref=lemo-cel-anime-80s) | 快递员、磁带和发射期限，把夜城霓虹变成有目标的行程。大色块的人物能从繁复的都市背景里读出来。 | [城市灯火，1987](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/cel-anime-80s/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [一束光穿过五个空间](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema&ref=onetake-ebb) | 流动光场贯穿五处空间。光铺满一个地方又退下去，下一处就从同一片光里出现，场景切换有了可以追随的方向。 | [ebb](https://github.com/feitangyuan/onetake/blob/main/cases/ebb-15s/ebb.mp4) · 泡椒肥汤圆（feitangyuan） |
| [空走廊里的伪纪录片](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema&ref=lemo-backrooms) | 一条发黄的走廊尽头只有一把红椅子。天花板的透视线把视线推到椅子上，摄像机时间码和镜头里的员工守则，又让观众相信这里有人在值夜班。 | [后室录像带《夜班入职培训》](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/backrooms/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [默片里的身体喜剧](https://averrryhu.github.io/avery-motion-atlas/?scene=cinema&ref=lemo-silent-film) | 一张双手托着面包的近景就交代了全片要追的道具；卷帘边的手摇银幕和黑底字幕卡，把动作与说话自然隔开。适合能靠一个道具讲完的小喜剧。 | [逃跑的面包](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/silent-film/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

</details>

<details>
<summary>知识科普 · 8 个参考</summary>

| 风格卡 | 入选理由 | 看原作或示例 |
| --- | --- | --- |
| [彩铅自然图鉴](https://averrryhu.github.io/avery-motion-atlas/?scene=science&ref=lemo-colored-pencil) | 赭色土层和细密排线把地下画成一本可走进去的自然图鉴。镜头只追一粒糖，观众先认清它的路线，再看到相连的树林。 | [树的另一半](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/colored-pencil/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [风场墨线地图](https://averrryhu.github.io/avery-motion-atlas/?scene=science&ref=lemo-flow-field) | 台风的路线只是图中的一条线，周围成片弯折的流线才让观众理解风如何绕着气旋移动。 | [摩羯过琼州](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/flow-field/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [把证据放在同一条时间轴](https://averrryhu.github.io/avery-motion-atlas/?scene=science&ref=lemo-visual-investigation) | 同一段几十秒的事故，新闻片、照片和证词给出不同视角。共用时间轴让观众能够自己比对，尤其适合有出处的调查口播。 | [兴登堡号：四分钟与三十二秒](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/visual-investigation/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [共享一个点的几何推演](https://averrryhu.github.io/avery-motion-atlas/?scene=science&ref=openmotion-mathematics-as-evolving-geometry) | 新图沿用上张图的几个点，观众看得见哪条边移动、哪段关系保留。用在概念讲解里，一次形变就能顶替一段口头过渡。 | [Mathematics as evolving geometry](https://open-design.ai/templates/mathematics-as-evolving-geometry-motion-design/) · OpenAI |
| [示波器推演](https://averrryhu.github.io/avery-motion-atlas/?scene=science&ref=lemo-oscilloscope-math) | 方波边缘那个一直消不掉的尖角，既是悬念也是演示的落点。屏幕刻度让异常大小可以被看懂。 | [吉布斯现象](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/oscilloscope-math/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [实物数据雕塑](https://averrryhu.github.io/avery-motion-atlas/?scene=science&ref=lemo-data-physical) | 两种能源的装机数字共用同一套计量单位。两道螺旋越过彼此的那个年份，成了观众记得住的形状。 | [两条螺旋](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/data-physical/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [纸面上的权衡](https://averrryhu.github.io/avery-motion-atlas/?scene=science&ref=adu-02-a) | 秤臂的倾斜本身就在解释取舍。观众只需记住一个轮廓，就能读懂新条件怎样改变结论。 | [02-A · 纸面天平](https://adunext.github.io/adu-motion-video/examples/gallery/?template=02-A) · 阿杜实验室 |
| [热成像勘察](https://averrryhu.github.io/avery-motion-atlas/?scene=science&ref=lemo-thermal-camera) | 窗缝、暖气和猫都沿用同一条热色标，跨场景比较的是温度。前后两次勘察因此能用画面直接对照。 | [冬夜，一栋楼的体温](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/thermal-camera/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

</details>

<details>
<summary>单镜头 / 特效 · 9 个参考</summary>

| 风格卡 | 入选理由 | 看原作或示例 |
| --- | --- | --- |
| [织在线帘上的图案](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=vibe-curtain) | 同一幅图被丝线拆开又合拢，遮挡、形变、显影都来自一个物理动作。 | [Printed Curtain](https://raw.githubusercontent.com/vibe-motion/skills/main/printed-curtain-render/assets/maoxuezhang-printed-curtain.gif) · Vibe Motion，线帘引擎改编自 Jason Labbe |
| [剪影双重曝光](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=lemo-double-exposure) | 动物外形给出第一重信息，内部风景给出栖息地。鲸身中的港湾过渡到真实海岸时，叠画也完成了叙事。 | [山海](https://lemomo-ai.github.io/lemo-opuscar/zh/styles/double-exposure/) · Lemo-Opuscar by Lemomo (LemoLab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [把片名当作取景框](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=shotcraft-text-as-mask) | 巨型字形提供一个轮廓，产品界面只从字的内部露出。标题同时承担片名和取景框，两层信息只需要一次揭示。 | [text-as-mask](https://github.com/Vincentwei1021/video-shotcraft/releases/download/gallery-media/text-as-mask.mp4) · Vincentwei1021 |
| [把平面街景推成纵深](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=vibe-perspective) | 最有意思的是观看尺度的反转：起初可以当作一张平面画读，绕开一点，原本重合的形状才显出纵深。 | [Perspective Illusion](https://raw.githubusercontent.com/vibe-motion/skills/main/perspective-illusion/assets/demo.gif) · Vibe Motion |
| [沿一道切片换场](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=openmotion-a-world-connected-by-computational-fragments) | 代码条带和错位切片同时承担纹理与换场功能。视线可以跟随一条移动边缘，从一个场景进入另一个。 | [A world connected by computational fragments](https://open-design.ai/templates/a-world-connected-by-computational-fragments-motion-design/) · Kimi |
| [三次闪光，三种取景](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=shotcraft-paparazzi-flash) | 几次相机闪光把同一主体切成不同裁切，最终停在一个数字上。主体始终连续，紧促的节拍也有了明确的句号。 | [paparazzi-flash](https://github.com/Vincentwei1021/video-shotcraft/releases/download/gallery-media/paparazzi-flash.mp4) · Vincentwei1021 |
| [隔着屏幕的鱼眼推镜](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=vibe-fisheye) | 轻微摩尔纹和暗角给截屏一个可感的表面。镜头走近时，黄色标记能把注意力收在一个细节上。 | [Fisheye Motion](https://raw.githubusercontent.com/vibe-motion/skills/main/fisheye-motion/assets/fisheye-demo.gif) · Vibe Motion |
| [会呼吸的波形海报](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=openmotion-living-waveform-poster) | 标题静止，周围的波形负责制造节拍。把阅读和运动分配给不同图层，适合作单曲预告或节目片头。 | [Living waveform poster](https://open-design.ai/templates/living-waveform-poster-motion-design/) · Deezer |
| [从指尖扩散的色彩](https://averrryhu.github.io/avery-motion-atlas/?scene=shot&ref=shotcraft-palette-theme-ripple) | 一次点选之后，新的主题色从交互起点向整个界面扩散。前后布局相同，观众能判断究竟改变了哪一层。 | [palette-theme-ripple](https://github.com/Vincentwei1021/video-shotcraft/releases/download/gallery-media/palette-theme-ripple.mp4) · Vincentwei1021 |

</details>

<!-- selection:end -->

## 把一个参考用在自己的片子里

先看原作，再回到卡片，复制导演提示词并补充选题、素材与时长。

> 我要做一条 30 秒横屏口播，解释为什么手机夜景容易糊。我有一段出镜素材和两张样张。沿用选中参考的注意力引导，标出哪一句切到样张，以及观众该看哪里。

卡中保留原作名、作者或出品方、收录项目和作者提供的预览。选片笔记与导演提示词由本库编写。原作、品牌、示范素材及项目的使用条件以各自出处为准。

## 自制样片

**立体木版画旅程 ·《给灯塔送一颗星》**是一支 36 秒的有声短片。送星人骑着锦鲤越过港町，星星连续敲响布篷，最后点亮海边的灯塔。详情页的三张剧照可直接跳播。风格取法 ChetasLua 的《The Tea Ride》。[看样片与分镜](https://averrryhu.github.io/avery-motion-atlas/style.html?style=woodblock-journey) · [导演提示词](docs/styles/woodblock-journey/style.md) · [参考原作](https://x.com/chetaslua/status/2125253343480275008)

## 收录与维护

参考范围包括 [OpenMotion](https://github.com/nexu-io/openmotion)、[Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar)、[Vibe Motion](https://github.com/vibe-motion)、[阿杜的 AI 剪辑](https://github.com/adunext/adu-motion-video)、[Video ShotCraft](https://github.com/Vincentwei1021/video-shotcraft) 和 [OneTake](https://github.com/feitangyuan/onetake)。想推荐一支具体的片子，可以留下原作链接、值得看的时间段，以及希望保留的一个画面或剪辑处理。[推荐参考](https://github.com/AverrryHu/avery-motion-atlas/issues/new?template=style-suggestion.yml) · [私人灵感收件箱](https://averrryhu.github.io/avery-motion-atlas/inbox.html)

精选参考维护在 `docs/selection.json`，自制短片与旧版存档在 `docs/styles/`。运行 `python3 tools/catalog.py` 校验素材并更新 Agent 目录。运行 `python3 -m http.server 8000 --directory docs` 可在本机预览。GitHub Pages 发布 `main` 分支的 `/docs`。
