"""Rebuild template kits from the four source recipes and their rendered media."""
import argparse
import base64
import json
from pathlib import Path
import re
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
TEMPLATES = {"talk": "pause-type", "explain": "margin-notes", "science": "scan-relief", "product": "detail-compare"}
KIT_README = """# Avery 镜头模板

双击 index.html 即可预览和调整。右侧输入框改文案、颜色或素材。点节拍说明可检查动作发生的那一帧。

- preview.mp4、poster.jpg 是默认示例，供看效果和直接剪入视频。
- config.js 保存从网站下载时的初始画面。settings.json 保存交给渲染器的参数；自选图片以 data URL 随包保存。
- MOTION.md 记录镜头节拍、应保留的动作、可改内容和给 AI 的指令。
- recipe.js 是这一镜的可编辑源码，进度由秒数决定，无需调用 AI 服务。

## 导出自己的 MP4

准备 Node.js、FFmpeg 和一款能显示中文的字体。在本目录运行：

```sh
npm install --no-save @napi-rs/canvas
node render.cjs
```

成片是 rendered.mp4，1280×720、24 fps、静音。命令读取 settings.json。若解压后又在网页里调过参数，请点击「保存渲染参数」，用下载的文件替换本目录的 settings.json，再运行。已有 rendered.mp4 时请先给旧成片另起文件名。

可设置环境变量 AVERY_CJK_FONT 为已安装中文字体的文件路径。字体因设备而异，渲染后请检查中文和换行。

这些文案、绘图、动效和工程是为 Avery 风格库制作的试用样例。用户另行提供的素材保留自身使用条件。
"""

def b64(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")

def jsdata(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<",r"\u003c")

def code(path):
    return path.read_text(encoding="utf-8")

def records():
    paths=[str(DOCS/"recipes"/(key+".js")) for key in TEMPLATES]
    script="global.window={}; for (const path of process.argv.slice(1)) require(path); console.log(JSON.stringify(window.AveryRecipes))"
    return json.loads(subprocess.check_output(["node","-e",script,*paths], text=True))

def spec(r):
    bullet=lambda items:"\n".join("- "+s for s in items)
    return "\n\n".join([
        "# "+r["title"]+" · "+r["en"],r["summary"],"## 适用场景",r["idea"],
        "## 节拍 · "+str(r["duration"])+" 秒 · 16:9 · 静音",
        bullet([f'{b["at"]:g} 秒　{b["text"]}' for b in r["beats"]]),"## 保留的动作",bullet(r["keep"]),
        "## 可以替换",bullet(r["change"]),"## 给 AI 的指令",r["prompt"],
        "## 文件与来源","recipe.js 和演示素材均为本库独立实现。镜头编排与可替换项由同一份源码驱动。工程组织参考 OpenMotion 对镜头节奏、替换项和可编辑交付的说明。\n"
    ])

def package_kits():
    doc=code(DOCS/"studio.html")
    doc=re.sub(r'<script defer src="\./recipes/[^"]+"></script>\s*', '', doc)
    doc=doc.replace('<script defer src="./package.js"></script>', '<script defer src="./recipe.js"></script>\n  <script defer src="./config.js"></script>')
    shared=dict(html=doc,css=code(DOCS/"studio.css"),js=code(DOCS/"studio.js"),mark=code(DOCS/"mark.svg"),readme=KIT_README,renderer=code(ROOT/"tools/render.cjs"))
    kits=DOCS/"kits";downloads=DOCS/"downloads"
    kits.mkdir(exist_ok=True);downloads.mkdir(exist_ok=True)
    (kits/"shared.js").write_text("window.AveryKitShared="+jsdata(shared)+";\n")
    data=records()
    for source,key in TEMPLATES.items():
        recipe=data[key];motion=spec(recipe);src=code(DOCS/"recipes"/(source+".js"))
        video=DOCS/"media"/(key+".mp4");poster=DOCS/"media"/(key+".jpg")
        packet=dict(source=src,motion=motion,video=b64(video),poster=b64(poster))
        (kits/(key+".js")).write_text("window.AveryKits=window.AveryKits||{};window.AveryKits["+json.dumps(key)+"]="+jsdata(packet)+";\n")
        (DOCS/"recipes"/(key+".md")).write_text(motion)
        defaults={f["key"]:f.get("value","") for f in recipe["fields"]}
        config="window.AVERY_PORTABLE="+json.dumps(key)+";\nwindow.AVERY_INITIAL="+jsdata(defaults)+";\n"
        files={"index.html":doc,"studio.js":shared["js"],"studio.css":shared["css"],"mark.svg":shared["mark"],
             "MOTION.md":motion,"README.md":KIT_README,"recipe.js":src,"config.js":config,"render.cjs":shared["renderer"],"settings.json":json.dumps(defaults,ensure_ascii=False,indent=2)}
        with zipfile.ZipFile(downloads/(key+".zip"),"w",compression=zipfile.ZIP_DEFLATED,compresslevel=6) as archive:
            for name,value in files.items(): archive.writestr(name,value)
            archive.write(video,"preview.mp4");archive.write(poster,"poster.jpg")

def standalone(which, before=""):
    page=code(DOCS/which)
    mark="data:image/svg+xml;base64,"+b64(DOCS/"mark.svg")
    page=page.replace("./mark.svg",mark)
    scripts=[]
    def take(m):
        scripts.append(code(DOCS/m[1]));return ""
    page=re.sub(r'<script\b[^>]*?\bsrc="\./([^"]+)"[^>]*>\s*</script>',take,page)
    page=re.sub(r'<link rel="stylesheet" href="\./([^"]+)">',lambda m:"<style>"+code(DOCS/m[1])+"</style>",page)
    return page.replace("</body>","<script>"+before+"</script>"+"".join("<script>"+s+"</script>" for s in scripts)+"</body>")

def portable_site(out):
    studio=standalone("studio.html", "window.AVERY_STUDIO_ID=decodeURIComponent(parent.location.hash.slice(7));window.AveryKits=parent.AveryKits;window.AveryKitShared=parent.AveryKitShared;window.AVERY_MEDIA=parent.AVERY_MEDIA;")
    inbox=standalone("inbox.html")
    def routes(text):
        return re.sub(r'href="\./index.html(?:#library)?"', '''href="#library" onclick="parent.location.hash='library';return false"''', text)
    studio=routes(studio);inbox=routes(inbox)
    injected="\n".join([code(DOCS/"kits"/f) for f in ["shared.js",*[v+".js" for v in TEMPLATES.values()]]])
    injected += "\nwindow.AVERY_ONEFILE=true;window.AVERY_MEDIA=Object.fromEntries(Object.entries(window.AveryKits).map(([k,v])=>[k,'data:video/mp4;base64,'+v.video]));"
    home=standalone("index.html",injected).replace('href="./inbox.html"','href="#inbox"').replace('href="./index.html"','href="#"')
    routescript="""
const views=VIEWS;
const frame=document.getElementById('work-view');
const home=[...document.querySelectorAll('body>header,body>main,body>footer')];
let active='';
function route(){
  const hash=location.hash, key=hash==='#inbox'?'inbox':hash.startsWith('#style=')?'studio':'';
  if(key && active!==hash){frame.srcdoc=views[key];frame.title=key==='inbox'?'灵感收件箱':'可编辑镜头工作台';}
  if(!key && active)frame.removeAttribute('srcdoc');
  frame.hidden=!key;
  home.forEach(node=>node.hidden=Boolean(key));
  document.body.style.overflow=key?'hidden':'';
  active=key?hash:'';
  if(key)frame.focus();
}
window.addEventListener('hashchange',route);route();
""".replace("VIEWS",jsdata(dict(studio=studio,inbox=inbox)))
    extra='<iframe hidden id="work-view" title="镜头工作台" style="position:fixed;inset:0;width:100%;height:100%;border:0;background:#111210;z-index:100"></iframe><script>(()=>{'+routescript+'})();</script>'
    out.write_text(home.replace("</body>",extra+"</body>"))

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--portable",type=Path,help="同时生成可双击的单文件站点");args=p.parse_args()
    package_kits()
    if args.portable: portable_site(args.portable)
