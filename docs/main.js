(() => {
  "use strict";
  const get=id=>document.getElementById(id);
  const recipes=Object.values(window.AveryRecipes||{});
  const scenes={talk:"口播包装",explain:"讲解画面",science:"知识科普",product:"产品演示"};
  const styleUrl=id=>window.AVERY_ONEFILE?"#style="+encodeURIComponent(id):"./studio.html?style="+encodeURIComponent(id);
  const media=(id,ext)=>window.AVERY_ONEFILE
    ? (ext==="jpg"?"data:image/jpeg;base64,":"data:video/mp4;base64,") + window.AveryKits[id][ext==="jpg"?"poster":"video"]
    : "./media/"+id+"."+ext;
  const oldIds={"point-cloud":"scan-relief","kinetic-type":"pause-type","before-after":"detail-compare"};
  if(!window.AVERY_ONEFILE && location.hash.startsWith("#style=")){
    const key=location.hash.slice(7),target=window.AveryRecipes[key]?key:oldIds[key];
    if(target){location.replace(styleUrl(target));return;}
  }
  const host=location.hostname.match(/^([a-z\d-]+)\.github\.io$/i);
  const repo=location.pathname.split("/").filter(Boolean)[0];
  if(host && /^[a-z\d_.-]+$/i.test(repo||"")){get("repo-link").href="https://github.com/"+host[1]+"/"+repo;get("repo-link").hidden=false;}

  const video=get("featured-video"),play=get("play"),bar=get("timeline");
  const featured=["scan-relief","detail-compare","pause-type","margin-notes"].filter(id=>window.AveryRecipes[id]);
  let featuredIndex=0, current, manualPause=matchMedia("(prefers-reduced-motion: reduce)").matches, inView=true;
  function button(){
    const stopped=video.paused;
    play.textContent=stopped?"▶":"Ⅱ";play.setAttribute("aria-label",stopped?"播放样片":"暂停样片");play.title=play.getAttribute("aria-label");
  }
  const clock=n=>"0:"+String(Math.max(0,Math.floor(n))).padStart(2,"0");
  function tick(){
    if(!current)return;
    const t=video.currentTime||0;
    bar.value=String(Math.round(1000*t/current.duration));
    bar.setAttribute("aria-valuetext",t.toFixed(1)+" 秒，共 "+current.duration+" 秒");
    get("timer").textContent=clock(t)+" / "+clock(current.duration);
  }
  function maybePlay() {
    if(manualPause||!inView||document.hidden||location.hash.startsWith("#style=")||location.hash==="#inbox"){video.pause();return;}
    video.play().catch(button);
  }
  function select(index){
    if(!featured.length)return;
    featuredIndex=(index+featured.length)%featured.length;
    current=window.AveryRecipes[featured[featuredIndex]];
    get("feature-link").textContent="试用「"+current.title+"」";get("feature-link").href=styleUrl(current.id);
    get("feature-en").textContent=current.en;
    get("position").textContent=(featuredIndex+1)+" / "+featured.length;
    video.setAttribute("aria-label",current.title+"默认样片");video.poster=media(current.id,"jpg");video.src=media(current.id,"mp4");video.load();
    tick();maybePlay();button();
  }
  play.addEventListener("click",()=>{if(video.paused){manualPause=false;video.play().catch(button);}else{manualPause=true;video.pause();}});
  video.addEventListener("timeupdate",tick);video.addEventListener("play",button);video.addEventListener("pause",button);
  bar.addEventListener("input",()=>{if(!current||video.readyState<1)return;manualPause=true;video.pause();video.currentTime=Number(bar.value)/1000*current.duration;tick();});
  get("prev").addEventListener("click",()=>select(featuredIndex-1));
  get("next").addEventListener("click",()=>select(featuredIndex+1));
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;maybePlay();}).observe(video);
  document.addEventListener("visibilitychange",maybePlay);window.addEventListener("hashchange",maybePlay);

  const template=get("card"),grid=get("cards"),filters=new Map();
  let scene="all";
  for(const [id,title] of [["all","全部"],...Object.entries(scenes)]){
    const b=document.createElement("button");b.type="button";b.textContent=title;
    b.addEventListener("click",()=>{scene=id;render();});filters.set(id,b);get("filters").append(b);
  }
  function render(){
    const terms=get("query").value.trim().toLocaleLowerCase().split(/\s+/);
    const list=recipes.filter(r=>{
      const words=[r.title,r.en,r.summary,r.idea,...r.tags,...r.scenes.map(s=>scenes[s])].join(" ").toLocaleLowerCase();
      return (scene==="all"||r.scenes.includes(scene)) && terms.every(term=>words.includes(term));
    });
    for(const [id,b] of filters)b.setAttribute("aria-pressed",String(id===scene));
    get("count").textContent=list.length+" 个模板";get("empty").hidden=list.length>0;grid.replaceChildren();
    for(const r of list){
      const f=template.content.cloneNode(true);
      f.querySelector("a").href=styleUrl(r.id);f.querySelector("img").src=media(r.id,"jpg");
      f.querySelector(".length").textContent=r.duration+" s";f.querySelector(".category").textContent=r.scenes.map(s=>scenes[s]).join(" / ");
      f.querySelector("h3").textContent=r.title;f.querySelector("p").textContent=r.summary;f.querySelector(".card-en").textContent=r.en;
      grid.append(f);
    }
  }
  get("query").addEventListener("input",render);
  get("clear").addEventListener("click",()=>{get("query").value="";scene="all";render();});
  render();select(0);
})();
