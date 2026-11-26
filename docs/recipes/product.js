(() => {
  "use strict";
  const W = 1280, H = 720, TAU = Math.PI * 2;
  const frame = {x:26, y:26, w:1228, h:614};
  const viewH = frame.h * W / frame.w;
  const colors = {
    left: ["#ddccb9","#b4a1ca","#53466b","#292637","#c3dbff","#847ed7","#0c172a"],
    right:["#b8aaac","#80768c","#433b50","#302c36","#a3adbd","#898296","#272737"]
  };
  const clamp = (n, lo, hi) => Math.max(lo,Math.min(hi,n));
  function eased(t, start, end) {
    const u = clamp((t-start)/(end-start),0,1);
    return u*u*(3-2*u);
  }
  function radial(c,x,y,r,stops,dx=0,dy=0) {
    const g=c.createRadialGradient(x+dx,y+dy,0,x,y,r);
    for(const [at,color] of stops) g.addColorStop(at,color);
    return g;
  }
  function linear(c,x1,y1,x2,y2,a,b) {
    const g=c.createLinearGradient(x1,y1,x2,y2);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function disc(c,x,y,r,fill) {
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
  }
  function ring(c,x,y,r,color,width) {
    c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function line(c,x1,y1,x2,y2,color,n) {
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=n;c.stroke();
  }
  function text(c,value,x,y,size,color,align="left",font='"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", Arial, sans-serif',max=800) {
    c.font="600 "+size+"px "+font;c.textAlign=align;c.textBaseline="middle";
    c.fillStyle=color;c.fillText(value,x,y,max);
  }
  function region(c,x,y,w,h) {
    c.beginPath();c.rect(x,y,w,h);c.clip();
  }

  // These are two independently shaded exposures of identical, original lens geometry.
  function lens(c,graded) {
    const a=graded?colors.left:colors.right;
    c.fillStyle=linear(c,0,0,W,H,a[0],a[1]);c.fillRect(0,0,W,H);
    c.fillStyle=radial(c,800,310,680,[[0,graded?"#f3e8cf":"#bfb0ab"],[1,"rgba(220,210,207,0)"]],-170,-120);
    c.fillRect(0,0,W,H);
    c.save();
    c.translate(686,405);c.rotate(-.18);c.scale(1,.78);
    disc(c,0,0,329,radial(c,0,0,329,[[0,"rgba(35,25,52,.70)"],[.72,"rgba(44,30,61,.43)"],[1,"rgba(45,32,57,0)"]]));
    c.restore();
    const x=640,y=310;
    disc(c,x+3,y+9,236,"#3b3341");
    disc(c,x,y,237,linear(c,x-100,y-224,x+126,y+210,graded?"#f8eadc":"#c4b8b8",a[2]));
    disc(c,x,y,230,radial(c,x,y,233,[[0,"#423c48"],[.88,a[3]],[.94,"#69616c"],[1,"#24242c"]]));
    // Machined grip, grouped reflecting cuts and a brushed steel shoulder.
    for(let i=0;i<132;i++){
      const angle=i*TAU/132, cs=Math.cos(angle), sn=Math.sin(angle);
      const shade=.14+.69*(1+Math.cos(angle+2.1))/2;
      line(c,x+cs*213,y+sn*213,x+cs*228,y+sn*228,"rgba(233,219,215,"+shade.toFixed(3)+")",i%3===0?2.3:1.25);
    }
    disc(c,x,y,213,linear(c,x-160,y-170,x+160,y+160,graded?"#ddd4d2":"#aba4aa","#504959"));
    disc(c,x,y,207,linear(c,x-140,y-160,x+160,y+160,graded?"#484350":"#514a57","#252731"));
    ring(c,x,y,198,"#716b79",1.1);
    ring(c,x,y,176,"#0f1420",3);
    // Engraved ticks retain their physical location on either side of the wipe.
    for(let i=0;i<75;i++){
      const ang=i*TAU/75, cs=Math.cos(ang),sn=Math.sin(ang);
      const r=i%5===0?188:193;
      line(c,x+r*cs,y+r*sn,x+197*cs,y+197*sn,i%5===0?"#e5dad0":"#8a8792",i%5===0?2.1:1);
    }
    for(const [str,ang] of [["2.8",-2.62],["4",-2.21],["5.6",-1.78],["8",-1.34],["11",-0.90],["16",-0.47]]){
      c.save();c.translate(x+185*Math.cos(ang),y+185*Math.sin(ang));c.rotate(ang+Math.PI/2);
      text(c,str,0,0,9,graded?"#f5e6d6":"#bfb9c0","center","monospace");c.restore();
    }
    disc(c,x,y,170,radial(c,x,y,170,[[0,a[6]],[.55,a[5]],[.78,"#4b556c"],[.94,a[4]],[1,"#171c29"]],-43,-48));
    ring(c,x,y,164,"#1f2431",4);
    disc(c,x,y,155,radial(c,x,y,155,[[0,a[6]],[.37,"#212637"],[.65,graded?"#4a527b":"#535364"],[.9,graded?"#9bbcc4":"#858692"],[1,"#1b2332"]],29,25));
    // Six iris blades curve into the same small opening.
    c.save();c.beginPath();c.arc(x,y,119,0,TAU);c.clip();
    for(let i=0;i<6;i++){
      const ang=i*TAU/6+.23;
      c.save();c.translate(x,y);c.rotate(ang);
      c.beginPath();c.moveTo(-27,-34);c.quadraticCurveTo(49,-88,126,-47);
      c.lineTo(104,82);c.quadraticCurveTo(57,7,28,-33);c.lineTo(-27,-34);c.closePath();
      c.fillStyle=linear(c,0,-99,20,55,i%2===0?a[5]:"#7e839b","#202437");c.fill();
      c.lineWidth=1;c.strokeStyle=graded?"#acadbd":"#7b7a85";c.stroke();c.restore();
    }
    c.restore();
    disc(c,x,y,38,radial(c,x,y,38,[[0,"#0a111c"],[.76,"#171d30"],[1,"#41485a"]],-9,-12));
    c.save();c.beginPath();c.arc(x,y,151,0,TAU);c.clip();
    c.translate(x,y);c.rotate(-.6);
    c.fillStyle=linear(c,0,-260,0,85,graded?"rgba(254,229,211,.8)":"rgba(218,209,220,.32)","rgba(255,255,255,0)");
    c.fillRect(-168,-143,276,29);
    c.fillStyle=graded?"rgba(198,220,254,.19)":"rgba(203,194,211,.13)";
    c.fillRect(-157,-108,260,6);
    c.restore();
    ring(c,x,y,151,"rgba(215,225,241,.45)",1.4);
    if(!graded){ c.fillStyle="rgba(113,91,117,.24)";c.fillRect(0,0,W,H); }
  }
  function fitPhoto(c,img) {
    const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
    const scale=Math.max(W/w,viewH/h),sw=W/scale,sh=viewH/scale;
    c.fillStyle="#27272b";c.fillRect(0,0,W,H);
    c.drawImage(img,(w-sw)/2,(h-sh)/2,sw,sh,0,0,W,viewH);
  }
  function validPhoto(img) {
    return img && (img.naturalWidth||img.width)>0 && (img.naturalHeight||img.height)>0;
  }
  const cache=new Map();
  function defaultPhoto(c,graded) {
    let image=cache.get(graded);
    if(!image && typeof document!=="undefined" && document.createElement){
      const canvas=document.createElement("canvas");
      canvas.width=W;canvas.height=H;
      const ctx=canvas.getContext?.("2d");
      if(ctx){lens(ctx,graded);cache.set(graded,canvas);image=canvas;}
    }
    if(image)c.drawImage(image,0,0,W,H);
    else lens(c,graded);
  }
  function layer(c,img,graded,zoom,fx,fy){
    c.save();region(c,frame.x,frame.y,frame.w,frame.h);
    c.translate(frame.x,frame.y);c.scale(frame.w/W,frame.w/W);
    // 0..1 anchors keep the shared crop bounded even at an image edge.
    c.translate((1-zoom)*W*fx,(1-zoom)*viewH*fy);c.scale(zoom,zoom);
    if(validPhoto(img))fitPhoto(c,img);else defaultPhoto(c,graded);
    c.restore();
  }
  function render(c,w,h,t,values={},assets={}) {
    const v={...defaults,...values};
    const p=clamp(t,0,8);
    const zoom=1+.75*(eased(p,.95,2.38)-eased(p,6.38,7.65));
    const split=eased(p,2.65,6.00);
    const focusX=clamp(Number(v.focusX)/100,0,1),focusY=clamp(Number(v.focusY)/100,0,1);
    const hasBefore=validPhoto(assets.before),hasAfter=validPhoto(assets.after);
    const before=hasBefore?assets.before:assets.after,after=hasAfter?assets.after:assets.before;
    const accent=/^#[0-9a-f]{6}$/i.test(v.accent)?v.accent:defaults.accent;
    c.save();c.scale(w/W,h/H);
    c.fillStyle="#27252d";c.fillRect(0,0,W,H);
    layer(c,before,false,zoom,focusX,focusY);
    if(split>0){
      c.save();region(c,frame.x,frame.y,frame.w*split,frame.h);
      layer(c,after,true,zoom,focusX,focusY);c.restore();
    }
    if(split>.003 && split<.997){
      const xx=frame.x+split*frame.w;
      line(c,xx-1,frame.y,xx-1,frame.y+frame.h,"rgba(27,23,40,.48)",5);
      line(c,xx,frame.y,xx,frame.y+frame.h,accent,3);
      c.beginPath();c.moveTo(xx-9,frame.y);c.lineTo(xx+9,frame.y);c.lineTo(xx,frame.y+12);c.closePath();
      c.fillStyle=accent;c.fill();
    }
    const topX=frame.x+22,topY=frame.y+23;
    c.fillStyle="#28262e";c.fillRect(topX,topY,233,45);
    text(c,v.caption,topX+14,topY+24,22,"#fffaf0","left",undefined,204);
    // Full-frame footer stays readable independently of the supplied photo.
    c.fillStyle=accent;c.fillRect(40,670,9,9);
    text(c,v.beforeLabel,65,675,21,"#efebef","left",undefined,255);
    text(c,"/",326,675,22,"#8f889a","center","monospace");
    text(c,v.afterLabel,350,675,21,"#efebef","left",undefined,285);
    if(hasAfter!==hasBefore){
      text(c,hasAfter?"同图占位 · 待补原图":"同图占位 · 待补处理后图",1240,675,19,"#e2d8e3","right",undefined,500);
    }else{
      text(c,Math.round(zoom*100)+"%  /  "+Math.round(split*100)+"%",1240,675,19,"#d9d1df","right","monospace");
    }
    c.restore();
  }
  const fields=[
    {key:"caption",label:"画面标题",type:"text",value:"镜片校色对照",max:14},
    {key:"beforeLabel",label:"处理前标签",type:"text",value:"原始影像",max:12},
    {key:"afterLabel",label:"处理后标签",type:"text",value:"校色结果",max:12},
    {key:"before",label:"处理前图片",type:"image",value:""},
    {key:"after",label:"处理后图片",type:"image",value:""},
    {key:"focusX",label:"关注位置 · 水平 (%)",type:"range",value:"50",min:0,max:100,step:1},
    {key:"focusY",label:"关注位置 · 垂直 (%)",type:"range",value:"47",min:0,max:100,step:1},
    {key:"accent",label:"对照线颜色",type:"color",value:"#e9faad"}
  ];
  const defaults=Object.fromEntries(fields.map(f=>[f.key,f.value]));
  window.AveryRecipes=window.AveryRecipes||{};
  window.AveryRecipes["detail-compare"]={
    id:"detail-compare",title:"细节对照",en:"Detail Match",scenes:["product"],
    tags:["前后对照","局部放大","产品评测"],duration:8,poster:4.3,
    summary:"两张图在同一位置推近，滑动分界线揭开处理后的细节。",
    idea:"先把物件的全貌交给观众，再带眼睛靠近同一个细节。比较发生时保持机位，最后回到全图检查效果。",
    beats:[
      {at:0,text:"原图停一下，先认出物件。"},
      {at:.95,text:"两张图共用关注点，推近到 175%。"},
      {at:2.65,text:"机位停住，分界线从左向右揭示处理后图片。"},
      {at:6,text:"结果留一拍，给观众时间看清差异。"},
      {at:6.38,text:"拉回全图，保留处理后的结果。"}
    ],
    keep:["使用同一构图、相同视角的一对图片。","两层共享居中裁切、放大倍率和关注位置。","滑动比较时机位停住，出现结果后略作停留。"],
    change:["替换处理前后两张图、片头短标题与两侧标签。","拖动水平与垂直位置，在待比较的细节附近放大。","上传一张时两个位置都用该图临时占位，补齐后即可比较。"],
    prompt:"用「细节对照」为两张同构图做 8 秒评测插片。先停在原图，让两张图围绕同一处细节推近到 175%，机位停稳后用滑线揭示处理后的同一位置。留半拍再退回全景。保留我的图像内容，替换标题、前后标签、比较线颜色与关注点。",
    fields,draw:render
  };
})();
