// From the extracted template folder: npm install @napi-rs/canvas, then node render.cjs.
// Requires FFmpeg on PATH. Set AVERY_CJK_FONT to a local Chinese font file if needed.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { once } = require("node:events");
const { spawn } = require("node:child_process");
const { createCanvas, loadImage, GlobalFonts, Path2D, ImageData, DOMMatrix } = require("@napi-rs/canvas");

function pickFonts() {
  let customFont = process.env.AVERY_CJK_FONT;
  const customName = "Avery Render CJK";
  if (customFont) {
    customFont = path.resolve(customFont);
    if (!fs.existsSync(customFont) || !GlobalFonts.registerFromPath(customFont, customName)) {
      throw new Error("AVERY_CJK_FONT 无法加载，请提供系统可读的中文字体文件。");
    }
  } else if (process.platform === "darwin") {
    // Some macOS releases keep PingFang in a dynamically named downloadable-font asset.
    const root = "/System/Library/AssetsV2";
    const nested = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir, {withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name) : [];
    for (const group of nested(root).filter(name=>name.startsWith("com_apple_MobileAsset_Font"))) {
      const folder = path.join(root, group);
      const file = nested(folder).map(name=>path.join(folder,name,"AssetData","PingFang.ttc")).find(candidate=>fs.existsSync(candidate));
      if (file && GlobalFonts.registerFromPath(file, "PingFang SC")) break;
    }
  }

  const raw = GlobalFonts.families;
  const rows = Array.isArray(raw) ? raw : JSON.parse(raw.toString());
  const names = new Set(rows.map(row=>row.family));
  const first = (...choices) => choices.find(name=>names.has(name));
  const cjk = customFont ? customName : first("PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Microsoft JhengHei", "Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", "WenQuanYi Zen Hei", "Arial Unicode MS", "Songti SC");
  if (!cjk) throw new Error("系统缺少可用的中文字体。请安装思源黑体，或用环境变量 AVERY_CJK_FONT 指定本地字体文件后重试。");
  return {
    cjk,
    serif: customFont ? customName : first("Songti SC","Noto Serif CJK SC","Source Han Serif SC","SimSun") || cjk,
    sans: first("Helvetica Neue","Arial","DejaVu Sans","Liberation Sans") || cjk,
    mono: first("Menlo","Consolas","DejaVu Sans Mono","Liberation Mono") || cjk
  };
}

function prepareCanvas(width, height, fonts) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  const measure = ctx.measureText.bind(ctx);
  const fill = ctx.fillText.bind(ctx);
  const stroke = ctx.strokeText.bind(ctx);

  function selectFont(value) {
    const match = ctx.font.match(/^(?:(\d+)\s+)?([\d.]+)px\s+(.*)$/i);
    if (!match) return;
    // Skia accepts the CSS hundreds reliably; other numeric weights can be parsed as a size.
    const weight = Math.min(900, Math.max(100, Math.round(Number(match[1] || 400) / 100) * 100));
    const cjk = /[\u2e80-\u9fff\uff00-\uffef]/.test(String(value));
    const family = cjk
      ? (/Songti|Source Han Serif|Noto Serif|SimSun/i.test(match[3]) ? fonts.serif : fonts.cjk)
      : (/mono|consolas/i.test(match[3]) ? fonts.mono : fonts.sans);
    ctx.font = weight+" "+match[2]+'px "'+family+'"';
  }
  ctx.measureText = function (value) {
    ctx.save();
    try { selectFont(value); return measure(value); } finally { ctx.restore(); }
  };
  function drawText(paint, value, x, y, maxWidth) {
    ctx.save();
    try {
      selectFont(value);
      const width = measure(value).width;
      if (maxWidth > 0 && width > maxWidth) {
        ctx.translate(x, y);ctx.scale(maxWidth / width, 1);paint(value, 0, 0);
      } else paint(value, x, y);
    } finally { ctx.restore(); }
  }
  ctx.fillText = (...args) => drawText(fill, ...args);
  ctx.strokeText = (...args) => drawText(stroke, ...args);
  return canvas;
}

async function render() {
  const dir = __dirname;
  const destination = path.join(dir, "rendered.mp4");
  if (fs.existsSync(destination)) throw new Error("已存在 rendered.mp4。请先把上次导出改名，再次运行即可生成新版。");
  const fonts = pickFonts();
  const document = { createElement(tag) {
    if (tag === "canvas") return prepareCanvas(300, 150, fonts);
    throw new Error("本地渲染仅支持画布元素，收到 "+String(tag));
  }};
  class OffscreenCanvas { constructor(w,h) { return prepareCanvas(w,h,fonts); } }
  const window = {document, OffscreenCanvas, Path2D, ImageData, DOMMatrix};
  const scope = {window, ...window, console};
  vm.runInNewContext(fs.readFileSync(path.join(dir,"recipe.js"),"utf8"), scope, {filename:"recipe.js"});
  const recipe = Object.values(scope.window.AveryRecipes)[0];
  const values = Object.assign(Object.fromEntries(recipe.fields.map(f=>[f.key,f.value])), JSON.parse(fs.readFileSync(path.join(dir,"settings.json"),"utf8")));
  const assets = {};
  for (const field of recipe.fields) {
    if (field.type !== "image" || !values[field.key]) continue;
    const source = String(values[field.key]);
    const imagePath = /^(data:|https?:)/i.test(source) ? source : path.resolve(dir,source);
    try { assets[field.key] = await loadImage(imagePath); }
    catch { throw new Error("图片未能载入，请检查「"+field.label+"」的文件路径或图像数据。"); }
  }

  const width = 1280, height = 720, fps = 24;
  const canvas = prepareCanvas(width,height,fonts), ctx = canvas.getContext("2d");
  const tmp = fs.mkdtempSync(path.join(dir,".avery-render-"));
  const staging = path.join(tmp,"rendered.mp4");
  const ff = spawn("ffmpeg", [
    "-hide_banner","-loglevel","error","-n","-f","rawvideo","-pix_fmt","rgba","-s",width+"x"+height,
    "-r",String(fps),"-i","pipe:0","-an","-c:v","libx264","-preset","veryfast","-crf","18",
    "-pix_fmt","yuv420p","-movflags","+faststart",staging
  ], {stdio:["pipe","inherit","inherit"]});
  const finished = once(ff,"close");
  finished.catch(()=>{});
  ff.stdin.on("error",()=>{});
  try {
    for (let frame=0; frame<Math.ceil(recipe.duration*fps); frame++) {
      ctx.save();
      ctx.clearRect(0,0,width,height);
      recipe.draw(ctx,width,height,frame/fps,values,assets);
      ctx.restore();
      await new Promise((resolve,reject)=>ff.stdin.write(canvas.data(),err=>err ? reject(err) : resolve()));
    }
    ff.stdin.end();
    const [code] = await finished;
    if (code !== 0) throw new Error("FFmpeg 未完成渲染，请检查上方终端信息。");
    fs.copyFileSync(staging, destination, fs.constants.COPYFILE_EXCL);
    console.log(destination);
  } catch (error) {
    ff.stdin.destroy();ff.kill();
    try { await finished; }
    catch (cause) { if (cause.code === "ENOENT") throw new Error("未找到 FFmpeg。请先安装 FFmpeg 并确保终端可执行 ffmpeg。"); }
    throw error;
  } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
}
render().catch(err=>{ console.error(err.message);process.exitCode=1; });
