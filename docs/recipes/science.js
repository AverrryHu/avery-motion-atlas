// Original deterministic height field. The coordinates and colours are illustrative.
(() => {
  "use strict";
  const WIDTH = 1280, HEIGHT = 720;
  const X_COUNT = 193, Z_COUNT = 113, LEVELS = 16;
  const BASE = [9, 16, 14];
  const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
  const smooth = x => { x = clamp(x); return x*x*(3-2*x); };
  const progress = (t, a, b) => smooth((t-a)/(b-a));
  const mono = '"SFMono-Regular", Consolas, monospace';
  const sans = '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';

  function surface(x,z) {
    // A main ridge folds diagonally, accompanied by two foothills that follow different paths.
    const crest = -.23+.34*Math.sin(2.05*x+.34)+.18*x;
    const peak = .92+.19*Math.cos(3.48*x+.7)+.07*Math.cos(8*x-.24);
    const body = peak*Math.exp(-Math.pow((z-crest)/.32,2)-.93*x*x);
    const west = .48*Math.exp(-Math.pow((z+.52-.22*Math.sin(2.4*x))/.28,2)-2.8*(x+.59)**2);
    const east = .37*Math.exp(-Math.pow((z-.61+.19*Math.cos(2.9*x))/.25,2)-1.6*(x-.41)**2);
    const strata = .036*Math.sin(11*x+5*z+.8*Math.sin(z*6))+.021*Math.cos(20*z-4*x);
    const boundary = (.77+.23*Math.cos(1.38*x))*(.78+.22*Math.cos(1.42*z));
    return Math.max(.015,(.125+body+west+east+strata)*boundary);
  }
  function project(x,z,elevation) {
    return [643+489*x+105*z, 462+34*x+134*z-elevation*205];
  }
  function sampleCloud() {
    const points=Array.from({length:LEVELS},()=>[]);
    const near=Array.from({length:LEVELS},()=>[]);
    const profile=[];
    const horizon=new Float32Array(1281).fill(1000);
    // Walk from front to back, discarding returns hidden by land in front of them.
    for (let iz=Z_COUNT-1;iz>=0;iz--) {
      const z=2*iz/(Z_COUNT-1)-1;
      const row=[];
      for (let ix=0;ix<X_COUNT;ix++) {
        const x=2*ix/(X_COUNT-1)-1;
        const h=surface(x,z);
        const [sx,sy]=project(x,z,h);
        const col=Math.round(sx);
        if (sy>horizon[col]+1.2) continue;
        const dx=(surface(x+.007,z)-h)*28;
        const dz=(surface(x,z+.007)-h)*30;
        const light=clamp(.50+.25*dx+.32*dz+.20*h+.085*Math.sin(7*x-2*z),.08,1);
        const shade=Math.min(LEVELS-1,Math.floor(light*LEVELS));
        const size=1.54+1.08*light+.32*((z+1)/2);
        points[shade].push(sx,sy,size);
        if (iz%9===0 && ix%8===0) near[shade].push(sx,sy,2.8+light);
        if (iz===82) profile.push([sx,sy]);
        row.push(sx,sy);
      }
      for(let i=0;i<row.length;i+=2){
        const col=Math.round(row[i]),sy=row[i+1];
        for(let j=-2;j<=2;j++) if (sy<horizon[col+j]) horizon[col+j]=sy;
      }
    }
    return {points,near,profile};
  }
  let field;
  function rgb(hex) {
    if (!/^#[\da-f]{6}$/i.test(hex || "")) return [199,255,73];
    return [1,3,5].map(index=>parseInt(hex.slice(index,index+2),16));
  }
  const rgba=(v,a)=>"rgba("+v.join(",")+","+a+")";
  function colourAt(accent,intensity) {
    return "rgb("+BASE.map((base,i)=>Math.round(base+(accent[i]-base)*intensity)).join(",")+")";
  }
  function line(c,points,colour,width) {
    if (!points.length) return;
    c.beginPath();c.moveTo(...points[0]);
    for (let i=1;i<points.length;i++) c.lineTo(...points[i]);
    c.strokeStyle=colour;c.lineWidth=width;c.stroke();
  }
  function ground(c,accent) {
    for(let i=0;i<=12;i++){
      const p=-1+i/6;
      const edge=i===0||i===12;
      line(c,[project(-1,p,0),project(1,p,0)],rgba(accent,edge?.27:.095),edge?1.25:.7);
      line(c,[project(p,-1,0),project(p,1,0)],rgba(accent,edge?.27:.095),edge?1.25:.7);
    }
  }
  function plot(c,groups,accent,edge,tint,sparse) {
    groups.forEach((dots,index)=>{
      const a=.13+.87*((index+1)/LEVELS)**1.23;
      c.fillStyle=colourAt(accent,clamp(a*tint));
      for(let i=0;i<dots.length;i+=3) {
        const x=dots[i],y=dots[i+1],size=dots[i+2];
        if(x<=edge) c.fillRect(x,y,size,sparse?size:size*.79);
      }
    });
  }
  function label(c,copy,x,y,width,size,weight,align,colour,family=sans) {
    c.fillStyle=colour;c.textAlign=align;c.textBaseline="alphabetic";
    c.font=weight+" "+size+"px "+family;c.fillText(copy,x,y,width);
  }
  const valuesOf={headline:"山脊如何显形",subject:"模拟地形",accent:"#C7FF49"};
  const stages=["稀疏采样","扫描加密","提取截面"];
  function draw(ctx,w,h,seconds,values={}) {
    if (!field) field=sampleCloud();
    const t=clamp(Number(seconds)||0,0,8), s=t<1.5?0:t<5.85?1:2;
    const accent=rgb(values.accent||valuesOf.accent);
    const edge=20+1240*progress(t,1.5,5.85);
    const discovery=progress(t,5.85,7.18);
    ctx.save();
    ctx.scale(w/WIDTH,h/HEIGHT);
    ctx.fillStyle="#0a100f";ctx.fillRect(0,0,WIDTH,HEIGHT);
    const glow=ctx.createRadialGradient(722,339,25,686,371,730);
    glow.addColorStop(0,rgba(accent,.094));glow.addColorStop(1,rgba(accent,0));
    ctx.fillStyle=glow;ctx.fillRect(0,0,WIDTH,HEIGHT);
    ground(ctx,accent);
    plot(ctx,field.near,accent,1300,1.04,true);
    if(t>1.5) plot(ctx,field.points,accent,edge,1,false);
    // The moving band traverses the projection; each return remains at its own elevation.
    if(s===1) {
      const scan=ctx.createLinearGradient(edge-58,0,edge+3,0);
      scan.addColorStop(0,rgba(accent,0));scan.addColorStop(1,rgba(accent,.11));
      ctx.fillStyle=scan;ctx.fillRect(edge-58,144,58,480);
      ctx.setLineDash([3,7]);
      line(ctx,[[edge,149],[edge,620]],rgba(accent,.56),1.1);
      ctx.setLineDash([]);
    }
    if(discovery>0){
      const visible=field.profile.slice(0,Math.max(2,Math.ceil(discovery*field.profile.length)));
      line(ctx,visible,rgba(accent,.25),7);line(ctx,visible,"#e8f7d9",2.2);
      const last=visible[visible.length-1];
      if(last){ctx.fillStyle="#f6fdeb";ctx.fillRect(last[0]-2,last[1]-2,4,4);}
    }
    label(ctx,String(values.headline||valuesOf.headline),51,89,760,62,750,"left","#f0f4e9");
    label(ctx,String(values.subject||valuesOf.subject)+" / 相对高程",55,124,655,20,500,"left","#a4aea0");
    ctx.fillStyle=colourAt(accent,.9);ctx.fillRect(1121,61,12,12);
    label(ctx,"采样示意",1226,74,86,19,550,"right","#c6cfc1");
    line(ctx,[[53,641],[1227,641]],"#384238",1.2);
    for(let i=0;i<3;i++) {
      const x=55+i*180;
      ctx.fillStyle=i<=s?colourAt(accent,i===s?1:.54):"#495347";ctx.fillRect(x,667,8,8);
      label(ctx,stages[i],x+20,679,130,21,i===s?700:500,"left",i===s?"#eef2e7":"#849181");
    }
    label(ctx,"固定视角",1226,679,160,18,500,"right","#92a18d",mono);
    ctx.restore();
  }

  window.AveryRecipes=window.AveryRecipes||{};
  window.AveryRecipes["scan-relief"]={
    id:"scan-relief",title:"逐点成像",en:"Field Scan",scenes:["science"],tags:["科学可视化","点云","截面"],duration:8,poster:6.95,
    summary:"在同一视角里，零散的测点逐渐补齐成山脊，最后沿坡面描出一道截线。",
    idea:"先给观众看几颗已经有高度的点，再扫入更多位置的测点。点一直留在原位，地形的显现来自采样变密。画面采用程序生成的模拟地形。",
    beats:[{at:0,text:"稀疏测点落在固定坐标中，先交代观察对象。"},{at:1.5,text:"扫描带从左向右，逐步显示同一地形上的密集测点。"},{at:5.85,text:"画出单条横截线，沿线看局部地势起伏。"}],
    keep:["锁住观察角度；已有测点的高度始终一致。","先呈现稀疏测点，再加密，最后只强调一条截线。"],
    change:["标题、对象名称和强调色可在预览里直接修改。","代码中的高度函数决定地貌。替换为实测数据时，请补充单位、采样方式和来源。"],
    prompt:"使用《逐点成像》模板做一段采样原理讲解。按我的文案修改标题、对象和强调色。锁住镜头，先显示少量有高低的测点，再随扫描带补齐，最后沿一个截面读出起伏。保留示意标注；使用实际测量数据时补充数据来源与单位。",
    fields:[{key:"headline",label:"主标题",type:"text",value:valuesOf.headline,max:15},{key:"subject",label:"观察对象",type:"text",value:valuesOf.subject,max:15},{key:"accent",label:"点云颜色",type:"color",value:valuesOf.accent}],
    draw
  };
})();
