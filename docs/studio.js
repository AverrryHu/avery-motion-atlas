(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const registry = window.AveryRecipes || {};
  const portable = window.AVERY_PORTABLE;
  const style = portable || window.AVERY_STUDIO_ID || new URLSearchParams(location.search).get("style") || Object.keys(registry)[0];
  const recipe = Object.hasOwn(registry, style) ? registry[style] : null;
  if (!recipe) { get("missing").hidden = false; return; }

  const sceneNames = {talk: "口播包装", explain: "讲解画面", science: "知识科普", product: "产品演示"};
  const form = get("settings");
  const palette = get("stage");
  const context = palette.getContext("2d", {alpha: false});
  const values = Object.create(null);
  const assets = Object.create(null);
  const pending = new Map();
  const assetTokens = new Map();
  const fieldErrors = new Map();
  const controls = new Map();
  const beats = [];
  let activeBeat = -1;
  const duration = recipe.duration;
  const boundedTime = n => Math.max(0, Math.min(duration, n));
  let time = boundedTime(Number(recipe.poster) || 0);
  let started = 0, playing = false, raf = 0, lastPaint = 0;

  document.title = recipe.title + " · Avery 模板工作台";
  get("study").hidden = false;
  get("category").textContent = recipe.scenes.map(key => sceneNames[key] || key).join(" / ");
  get("name").textContent = recipe.title;
  get("summary").textContent = recipe.summary;
  get("english").textContent = recipe.en;
  get("spec").textContent = duration + " s  /  16:9";
  get("length").textContent = duration;
  get("timeline").max = duration;
  get("idea").textContent = recipe.idea;
  palette.setAttribute("aria-label", recipe.title + "模板的实时预览");
  for (const kind of ["keep","change"]) {
    for (const line of recipe[kind] || []) {
      const li = document.createElement("li"); li.textContent = line; get(kind).append(li);
    }
  }
  if (portable) {
    document.querySelector(".brand").removeAttribute("href");
    document.querySelector(".return-link").hidden = true;
  }
  const sample = get("portable-preview");
  sample.href = portable ? "./preview.mp4" : (window.AVERY_MEDIA?.[recipe.id] || "./media/" + recipe.id + ".mp4");
  sample.hidden = false;
  const sampleDialog=get("sample-dialog"),samplePlayer=get("sample-player");
  sample.addEventListener("click",event=>{
    if(!sampleDialog.showModal)return;
    event.preventDefault();stop();
    samplePlayer.src=sample.href;
    get("save-sample").href=sample.href;get("save-sample").download=recipe.id+"-sample.mp4";
    sampleDialog.showModal();samplePlayer.play().catch(()=>{});
  });
  get("close-sample").addEventListener("click",()=>sampleDialog.close());
  sampleDialog.addEventListener("close",()=>{samplePlayer.pause();samplePlayer.removeAttribute("src");samplePlayer.load();sample.focus();});
  const hasDownload = !portable && typeof window.AveryPackage?.download === "function";
  get("download").hidden = !hasDownload && !portable;
  get("save-hint").hidden = !hasDownload;
  if (portable) {
    get("save-hint").hidden = false;
    get("download").textContent = "保存渲染参数";
    get("save-hint").textContent = "保存后用 settings.json 替换包内同名文件，即可渲染当前版本。";
  }
  function say(message) { get("notice").textContent = message; }
  function updateAvailability() {
    get("download").disabled = pending.size > 0;
    get("copy").disabled = pending.size > 0;
  }
  function paint() {
    if (context) {
      context.save();
      try {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, palette.width, palette.height);
        recipe.draw(context, palette.width, palette.height, time, values, assets);
      } finally { context.restore(); }
    }
    get("timeline").value = String(time);
    get("timeline").setAttribute("aria-valuetext", time.toFixed(1) + " 秒，共 " + duration + " 秒");
    get("clock").textContent = time.toFixed(1);
    const next = beats.findIndex(beat => time < beat.at);
    const index = next === -1 ? beats.length - 1 : next - 1;
    if(index !== activeBeat){
      beats[activeBeat]?.button.removeAttribute("aria-current");
      beats[index]?.button.setAttribute("aria-current", "true");activeBeat=index;
    }
  }
  function stop() {
    playing = false; cancelAnimationFrame(raf);
    get("play").setAttribute("aria-label", "播放预览");
    get("play").title = "播放预览";
    get("play-icon").setAttribute("d", "M6 3.5 17 10 6 16.5Z");
  }
  function tick(now) {
    if (!playing) return;
    time = boundedTime((now - started) / 1000);
    if (now - lastPaint >= 1000/30 || time >= duration) { paint(); lastPaint = now; }
    if (time >= duration) stop();
    else raf = requestAnimationFrame(tick);
  }
  function play(fromBeginning = false) {
    stop();
    if (fromBeginning || time >= duration - .01) time = 0;
    playing = true; started = performance.now() - time * 1000; lastPaint = 0;
    get("play").setAttribute("aria-label", "暂停预览");
    get("play").title = "暂停预览";
    get("play-icon").setAttribute("d", "M4 3h4v14H4zM12 3h4v14h-4z");
    paint(); raf = requestAnimationFrame(tick);
  }
  function seek(t) { stop(); time = boundedTime(Number(t)); paint(); }
  get("play").addEventListener("click", () => playing ? stop() : play());
  get("replay").addEventListener("click", () => play(true));
  get("timeline").addEventListener("input", event => seek(event.target.value));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });

  for (const beat of recipe.beats) {
    const at = boundedTime(Number(beat.at));
    const button = document.createElement("button");
    button.className = "beat"; button.type = "button";
    button.setAttribute("aria-label", "跳到 " + at + " 秒，" + beat.text);
    const timestamp = document.createElement("span"); timestamp.className = "time";
    timestamp.textContent = at.toFixed(1) + " s";
    const caption = document.createElement("span"); caption.textContent = beat.text;
    button.append(timestamp, caption);
    button.addEventListener("click", () => seek(at));
    get("beats").append(button); beats.push({at,button});
  }
  function normalized(field, raw) {
    if (raw === null || raw === undefined) raw = field.value;
    const value = String(raw ?? "");
    if (field.type === "color") return /^#[\da-f]{6}$/i.test(value) ? value : field.value;
    if (field.type === "range") {
      const n = value === "" ? NaN : Number(value);
      return String(Math.max(Number(field.min ?? 0), Math.min(Number(field.max ?? 100), Number.isFinite(n) ? n : Number(field.value))));
    }
    if (field.type === "image") return /^data:image\//i.test(value) ? value : "";
    return typeof field.max === "number" ? value.slice(0,field.max) : value;
  }
  function refreshField(field) {
    const {input, output, clear} = controls.get(field.key), value = values[field.key];
    if (field.type === "image") {
      const loading = pending.has(field.key), error = fieldErrors.get(field.key);
      output.textContent = loading ? "正在读取图片…" : error || (value ? "已载入本机图片" : "使用内置画面");
      clear.hidden = !value && !loading && !error;
    } else {
      input.value = value;
      if (output) output.textContent = field.type === "color" ? value.toUpperCase() : value;
    }
  }
  function nextToken(key) {
    const token = (assetTokens.get(key) || 0) + 1;
    assetTokens.set(key, token); pending.delete(key); fieldErrors.delete(key);
    return token;
  }
  async function loadPicture(field, fileOrUrl) {
    const key = field.key, token = nextToken(key);
    get("copy-fallback").hidden = true; say("");
    pending.set(key, token); updateAvailability(); refreshField(field);
    try {
      const url = typeof fileOrUrl === "string" ? fileOrUrl : await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("read"));
        reader.readAsDataURL(fileOrUrl);
      });
      if (!/^data:image\//i.test(url)) throw new Error("format");
      const img = await new Promise((resolve, reject) => {
        const source = new Image();
        source.onload = () => resolve(source); source.onerror = () => reject(new Error("decode"));
        source.src = url;
      });
      if (assetTokens.get(key) !== token) return;
      values[key] = url; assets[key] = img;
    } catch {
      if (assetTokens.get(key) !== token) return;
      fieldErrors.set(key, "图片读取失败，请换一张 JPG、PNG 或 WebP。");
    } finally {
      if (assetTokens.get(key) === token) {
        pending.delete(key); updateAvailability(); refreshField(field); paint();
      }
    }
  }
  function clearPicture(field) {
    nextToken(field.key);
    controls.get(field.key).input.value = "";
    values[field.key] = ""; delete assets[field.key];
    updateAvailability(); refreshField(field);
  }
  function buildField(field) {
    const wrapper = document.createElement("div"); wrapper.className = "field";
    const label = document.createElement("label"); const input = document.createElement("input");
    input.id = "param-" + field.key; label.htmlFor = input.id; label.textContent = field.label;
    input.type = field.type === "image" ? "file" : field.type; wrapper.append(label);
    const row = document.createElement("div");
    const handle = {input}; controls.set(field.key, handle);
    if (field.type === "text") {
      if (Number.isInteger(field.max)) input.maxLength = field.max;
      wrapper.append(input);
    } else if (field.type === "image") {
      row.className = "file-row"; input.accept = "image/*";
      const output = document.createElement("span");output.className = "file-status";output.setAttribute("role","status");
      const clear = document.createElement("button");clear.className = "link-button";clear.type = "button";clear.textContent = "移除图片";
      clear.addEventListener("click", () => {clearPicture(field);get("copy-fallback").hidden=true;say("");paint();});
      row.append(input,output,clear);wrapper.append(row);Object.assign(handle,{output,clear});
      input.addEventListener("change", () => {const file=input.files?.[0];if(file)void loadPicture(field,file);});
    } else {
      const output = document.createElement("output");output.setAttribute("for",input.id);
      handle.output = output;
      row.className = field.type === "range" ? "range-row" : "color-row";
      output.className = field.type === "range" ? "amount" : "color-text";
      if (field.type === "range") {
        input.min = field.min ?? 0;input.max = field.max ?? 100;input.step = field.step ?? 1;
      }
      row.append(input,output);wrapper.append(row);
    }
    if(field.type !== "image") input.addEventListener("input", () => {
      values[field.key] = normalized(field,input.value);
      if(handle.output)refreshField(field);
      get("copy-fallback").hidden = true; say(""); paint();
    });
    form.append(wrapper);
  }
  form.addEventListener("submit", event => event.preventDefault());
  function reset(initial = {}) {
    stop();
    for(const field of recipe.fields) {
      const value = normalized(field,initial[field.key]);
      if(field.type === "image"){
        clearPicture(field); if(value)void loadPicture(field,value);
      }else{values[field.key] = value;refreshField(field);}
    }
    get("copy-fallback").hidden = true; time = boundedTime(Number(recipe.poster)||0);paint();
  }
  for(const field of recipe.fields)buildField(field);
  get("reset").addEventListener("click",()=>{reset();say("已恢复模板默认设置。");});
  reset(window.AVERY_INITIAL || {});

  function promptText() {
    const settings = recipe.fields.map(field => {
      const value = values[field.key];
      let rendered = value;
      if (field.type === "image") rendered = value ? "已替换，请使用随模板提供的图片" : "使用模板内置画面";
      return "• " + field.label + " = " + rendered;
    });
    return [recipe.prompt, "\n当前模板设置", ...settings, "\n使用这些设置生成预览，并保留可编辑工程。"].join("\n");
  }
  get("copy").addEventListener("click",async()=>{
    const text = promptText(), fallback = get("copy-fallback");
    try{
      if(!navigator.clipboard?.writeText)throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(text); fallback.hidden=true;say("已复制当前版本的 AI 指令。");
    }catch{
      fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();
      try {
        if(document.execCommand("copy")){fallback.hidden=true;get("copy").focus();say("已复制当前版本的 AI 指令。");return;}
      }catch{}
      say("指令已选中，请按系统复制快捷键。");
    }
  });
  get("download").addEventListener("click",async()=>{
    if (pending.size) return;
    if (portable) {
      const url=URL.createObjectURL(new Blob([JSON.stringify(values,null,2)],{type:"application/json"}));
      const a=document.createElement("a");a.download="settings.json";a.href=url;document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);say("已保存当前版本的渲染参数。");return;
    }
    if (!hasDownload) return;
    try{
      get("download").disabled=true;
      await window.AveryPackage.download(recipe, {...values});
      say("模板包已准备好，请查看浏览器的下载。");
    }catch{say("打包未完成，请重试。");}
    finally{updateAvailability();}
  });
})();
