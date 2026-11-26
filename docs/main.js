(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const allCards = window.ATLAS_CARDS || [];
  const scenes = {talk:"口播包装", explain:"讲解画面", science:"知识科普", product:"产品演示"};
  const stateName = status => status === "selected" ? "已收藏" : "候选参考";
  const labels = item => (item.scenes || []).map(key => scenes[key] || key);
  function external(value) {
    if (!value) return "";
    try {
      const url = new URL(value);
      return ["http:","https:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  const githubOwner = location.hostname.match(/^([a-z\d-]+)\.github\.io$/i);
  const githubRepo = location.pathname.split("/").filter(Boolean)[0];
  if (githubOwner && /^[a-z\d_.-]+$/i.test(githubRepo || "")) {
    get("repo-nav").href = "https://github.com/" + githubOwner[1] + "/" + githubRepo;
    get("repo-nav").hidden = false;
  }

  function artView(canvas, item) {
    if (item.art && window.AtlasArt) return window.AtlasArt.mount(canvas,item.art);
    return {draw() {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const {width:w,height:h}=canvas;
      ctx.fillStyle="#243026";ctx.fillRect(0,0,w,h);
      ctx.fillStyle="#c2f64b";ctx.font="600 "+Math.round(w*.077)+"px sans-serif";ctx.textBaseline="middle";
      ctx.fillText(item.title,w*.065,h*.5,w*.87);
    }};
  }
  const artists = new Map();
  const resize = new ResizeObserver(entries => {
    for (const {target} of entries) artists.get(target)?.repaint();
  });
  function mount(canvas,item,initial=.32) {
    unmount(canvas);
    const renderer = artView(canvas,item);
    let progress = initial;
    const handle = {
      repaint() { if(canvas.clientWidth && canvas.clientHeight) renderer.draw(progress); },
      draw(value) { progress=value;this.repaint(); },
      destroy() { renderer.destroy?.(); }
    };
    artists.set(canvas,handle);
    resize.observe(canvas);
    handle.repaint();
    return handle;
  }
  function unmount(canvas) {
    resize.unobserve(canvas);
    artists.get(canvas)?.destroy();
    artists.delete(canvas);
  }

  const heroItems = allCards.filter(item=>item.art).sort((a,b)=>Number(b.status==="selected")-Number(a.status==="selected"));
  const heroCanvas=get("hero-art"), slider=get("scrub"), playback=get("hero-play");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let heroIndex=0,heroArt,progress=.30,playing=!reduced.matches,visible=true,raf=0,previous=0;
  const duration=8000;
  function drawHero() {
    heroArt?.draw(progress);
    const fraction=Math.round(progress*1000);
    slider.value=String(fraction);
    slider.setAttribute("aria-valuetext",(progress*8).toFixed(1)+" 秒，共 8 秒");
    slider.style.setProperty("--pct",(progress*100).toFixed(1)+"%");
    get("feature-time").textContent="00:"+String(Math.floor(progress*8)).padStart(2,"0");
  }
  function updateButton() {
    const name=playing?"暂停示意":"播放示意";
    playback.setAttribute("aria-label",name);playback.title=name;
    playback.innerHTML=playing?
      '<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 3h3.6v12H4zm6.4 0H14v12h-3.6z"/></svg>':
      '<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="m5 2 10 7-10 7z"/></svg>';
  }
  function tick(now) {
    if (previous && now-previous<42) { raf=requestAnimationFrame(tick);return; }
    if (previous) progress=(progress+Math.min(now-previous,120)/duration)%1;
    previous=now;drawHero();raf=requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(raf);previous=0;
    if(heroItems.length && playing && visible && !document.hidden && !get("detail").open) raf=requestAnimationFrame(tick);
    updateButton();
  }
  function setHero(i) {
    if (!heroItems.length) { document.querySelector(".feature").hidden=true;return; }
    heroIndex=(i+heroItems.length)%heroItems.length;
    const item=heroItems[heroIndex];
    get("hero-name").textContent=item.title;get("hero-en").textContent=item.en||"";
    get("feature-index").textContent=(heroIndex+1)+" / "+heroItems.length;
    heroCanvas.setAttribute("aria-label",item.title+"的原创手法示意");
    progress=.32;heroArt=mount(heroCanvas,item,progress);drawHero();schedule();
  }
  get("prev").addEventListener("click",()=>setHero(heroIndex-1));
  get("next").addEventListener("click",()=>setHero(heroIndex+1));
  get("hero-name").addEventListener("click",()=>{const item=heroItems[heroIndex];if(item)goTo(item);});
  playback.addEventListener("click",()=>{playing=!playing;schedule();});
  slider.addEventListener("input",()=>{playing=false;progress=Number(slider.value)/1000;drawHero();schedule();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(heroCanvas);
  document.addEventListener("visibilitychange",schedule);
  reduced.addEventListener("change",()=>{playing=!reduced.matches;schedule();});

  let scene="all";
  const grid=get("cards"),buttons=new Map();
  const sceneOptions=[["all","全部场景"],...Object.entries(scenes)];
  for(const [key,label] of sceneOptions){
    const btn=document.createElement("button");btn.type="button";btn.textContent=label;
    btn.addEventListener("click",()=>{scene=key;render();});
    get("filters").append(btn);buttons.set(key,btn);
  }
  function render() {
    const query=get("query").value.trim().toLocaleLowerCase();
    const status=get("status").value;
    const items=allCards.filter(item=>{
      const words=[item.title,item.en,item.author,item.note,item.why,item.use,...(item.tags||[]),...labels(item)].join(" ").toLocaleLowerCase();
      return (scene==="all"||item.scenes?.includes(scene)) &&
        (status==="all" || item.status===status) && query.split(/\s+/).every(term=>words.includes(term));
    }).sort((a,b)=>Number(b.status==="selected")-Number(a.status==="selected"));
    for(const [key,btn] of buttons)btn.setAttribute("aria-pressed",String(scene===key));
    grid.querySelectorAll("canvas").forEach(unmount);grid.replaceChildren();
    get("results-text").textContent=items.length+" 个风格 · "+items.filter(x=>x.status!=="selected").length+" 个候选参考";
    get("empty").hidden=items.length>0;
    const noSelections=status==="selected"&&!allCards.some(x=>x.status==="selected");
    get("empty-title").textContent=noSelections?"已收藏目录待选入":"没有匹配的风格";
    get("empty-copy").textContent=noSelections?"当前案例收在候选参考中，可先打开原作看看。":"换个关键词或场景，再找一次。";
    for(const item of items){
      const fragment=get("card-template").content.cloneNode(true), card=fragment.querySelector("a");
      card.href="#style="+encodeURIComponent(item.id);
      fragment.querySelector(".format").textContent=item.format||"风格参考";
      fragment.querySelector(".card-meta").textContent=labels(item).join(" / ");
      fragment.querySelector("h3").textContent=item.title;
      fragment.querySelector(".card-credit").textContent=item.author+" · "+stateName(item.status);
      const canvas=fragment.querySelector("canvas");
      grid.append(fragment);mount(canvas,item);
    }
  }
  get("query").addEventListener("input",render);get("status").addEventListener("change",render);
  get("reset").addEventListener("click",()=>{scene="all";get("query").value="";get("status").value="all";render();});

  const dialog=get("detail"), media=get("media-box"),detailArt=get("detail-art"),watch=get("watch"),mediaLabel=get("media-label");
  let current=null,previousFocus=null;
  function restoreMedia(){
    const video=media.querySelector("video");
    if(video){video.pause();video.removeAttribute("src");video.load();video.remove();}
    media.querySelector(".media-error")?.remove();
    detailArt.hidden=false;mediaLabel.hidden=false;
  }
  function openCard(item){
    if(!dialog.open) previousFocus=document.activeElement;
    restoreMedia();current=item;
    get("detail-meta").textContent=[...labels(item),item.format,stateName(item.status)].filter(Boolean).join("  /  ");
    get("detail-title").textContent=item.title;get("detail-en").textContent=item.en||"";
    get("detail-author").textContent="原作者  "+item.author+(item.time?"  ·  原片 "+item.time:"")+(item.segment?"  ·  重点片段 "+item.segment:"");
    get("detail-why-section").hidden=!item.why;get("detail-why").textContent=item.why||"";
    get("detail-note").textContent=item.note||"";get("detail-use").textContent=item.use||"";
    get("tags").replaceChildren(...(item.tags||[]).map(text=>{const span=document.createElement("span");span.textContent=text;return span;}));
    for(const [id,url] of [["detail-source",item.source],["detail-repo",item.repo]]){
      const a=get(id),href=external(url);a.hidden=!href;if(href)a.href=href;else a.removeAttribute("href");
    }
    watch.hidden=!external(item.video);
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;mount(detailArt,item);schedule();get("close").focus({preventScroll:true});
  }
  watch.addEventListener("click",()=>{
    const url=external(current?.video);if(!url)return;
    const item=current,video=document.createElement("video");video.controls=true;video.playsInline=true;video.preload="metadata";
    detailArt.hidden=true;watch.hidden=true;mediaLabel.hidden=true;
    video.addEventListener("error",()=>{
      if(current!==item||!video.isConnected||!video.getAttribute("src"))return;
      video.remove();const message=document.createElement("div");message.className="media-error";
      const copy=document.createElement("span");copy.textContent="原片未能加载。";
      const a=document.createElement("a");a.href=external(item.source);a.target="_blank";a.rel="noopener noreferrer";a.textContent="在作者页面观看";
      message.append(copy,a);media.append(message);
    },{once:true});
    media.append(video);video.src=url;video.play().catch(()=>{ /* Native controls remain available. */ });
  });
  function goTo(item){ location.hash="style="+encodeURIComponent(item.id); }
  function closeCard(){
    if(!dialog.open)return;
    restoreMedia();unmount(detailArt);current=null;dialog.close();
    previousFocus?.focus({preventScroll:true});previousFocus=null;schedule();
  }
  function dismiss() {
    history.replaceState(null,"",location.pathname+location.search+"#directory");
    closeCard();
  }
  function route(){
    const hash=location.hash.slice(1);
    if(!hash.startsWith("style=")){closeCard();return;}
    let id;try{id=decodeURIComponent(hash.slice(6));}catch{closeCard();return;}
    const item=allCards.find(x=>x.id===id);
    if(item)openCard(item);else closeCard();
  }
  get("close").addEventListener("click",dismiss);
  dialog.addEventListener("cancel",event=>{event.preventDefault();dismiss();});
  dialog.addEventListener("click",event=>{if(event.target===dialog)dismiss();});
  window.addEventListener("hashchange",route);
  render();setHero(0);route();
})();
