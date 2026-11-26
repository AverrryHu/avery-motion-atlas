/* Original Canvas study for Avery's motion library. All marks are drawn in code. */
(() => {
  "use strict";
  const fields = [
    {key:"title", label:"记录标题", type:"text", value:"一句口播，三次删改", max:18},
    {key:"evidence1", label:"第一处摘录", type:"text", value:"其实，我当时有一点犹豫。", max:22},
    {key:"note1", label:"第一条旁注", type:"text", value:"听一遍原句", max:12},
    {key:"evidence2", label:"第二处摘录", type:"text", value:"我当时有一点犹豫。", max:22},
    {key:"note2", label:"第二条旁注", type:"text", value:"删掉缓冲词", max:12},
    {key:"evidence3", label:"第三处摘录", type:"text", value:"我犹豫了。", max:22},
    {key:"note3", label:"第三条旁注", type:"text", value:"让动词收尾", max:12},
    {key:"accent", label:"批注用色", type:"color", value:"#274DCC"}
  ];
  const defaults = Object.fromEntries(fields.map(field => [field.key,field.value]));
  const serif = '"Songti SC","Noto Serif CJK SC","Source Han Serif SC",SimSun,Georgia,serif';
  const mono = '"SFMono-Regular",Consolas,monospace';
  const starts = [0.64, 2.67, 4.73];
  const ys = [265, 370, 475];
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => {const x=clamp(n);return x*x*(3-2*x);};
  const paper = "#f5f1e6", ink = "#192939";

  function line(c,x1,y1,x2,y2,color,width=1) {
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function label(c, text, x, y, maxWidth, size, family, color, weight) {
    c.font = (weight || 500)+" "+size+"px "+family;
    const measured = c.measureText(text).width;
    if(measured>maxWidth) c.font=(weight || 500)+" "+(size*maxWidth/measured)+"px "+family;
    c.fillStyle=color;c.fillText(text,x,y);
    return Math.min(maxWidth, c.measureText(text).width);
  }
  // Arc-length interpolation makes a short pen stroke stop precisely at its endpoint.
  function traced(c, points, progress, color, width) {
    const fraction=clamp(progress);if(fraction<=0)return;
    const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
    let remaining=lengths.reduce((sum,n)=>sum+n,0)*fraction;
    c.beginPath(); c.moveTo(...points[0]);
    for(let i=0;i<lengths.length;i++){
      const length=lengths[i],from=points[i],to=points[i+1];
      const f=length?Math.min(remaining/length,1):1;
      c.lineTo(from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f);
      remaining-=length;if(remaining<=0)break;
    }
    c.strokeStyle=color;c.lineWidth=width;c.lineJoin="round";c.lineCap="round";c.stroke();
  }
  function page(c, x, y, fill) {
    c.save();
    c.translate(x,y);c.beginPath();c.moveTo(0,0);c.lineTo(1074,0);
    c.lineTo(1074,576);c.lineTo(1050,602);c.lineTo(0,602);c.closePath();
    c.fillStyle=fill;c.fill();c.restore();
  }

  function draw(c,w,h,seconds,values) {
    const v=Object.assign({},defaults,values);
    const accent=v.accent||defaults.accent;
    const t=Math.max(0,Math.min(8,seconds));
    c.save();c.scale(w/1280,h/720);
    c.fillStyle="#1c345b";c.fillRect(0,0,1280,720);
    // Printed drafting lines remain fixed while the camera follows the paper.
    c.save();c.globalAlpha=.28;
    for(let x=-2;x<1280;x+=31)line(c,x,0,x,720,"#59758f",.75);
    for(let y=8;y<720;y+=31)line(c,0,y,1280,y,"#59758f",.75);
    c.restore();

    const weights=starts.map((s,i)=>ease((t-s+.25)/.6)*(1-ease((t-(i===2?6.84:starts[i+1]-.48))/.67)));
    const focus=weights.reduce((a,b)=>a+b,0);
    const offset=weights.reduce((sum,weight,i)=>sum+weight*([16,0,-16][i]),0);
    c.translate(640,360);c.scale(1+.027*focus,1+.027*focus);
    c.translate(-640,-360+offset);c.translate(105,59);
    c.rotate(-.015+ease(t/.72)*.005);
    page(c,9,10,"#122541");page(c,5,5,"#dad4bf");page(c,0,0,paper);
    c.fillStyle="#eee9d9";c.fillRect(0,0,36,602);
    line(c,37,0,37,602,"#b7b5a7",1);
    for(const y of [52,298,546]){
      c.beginPath();c.ellipse(17,y,5,5.4,0,0,Math.PI*2);c.fillStyle="#243c55";c.fill();
      line(c,13,y+4,19,y+5,"#efedde",1);
    }
    // Small, repeatable flecks give the close-up the surface of a work sheet.
    for(let i=0;i<165;i++){
      const x=44+(i*293)%1014,y=6+(i*131)%584;
      c.fillStyle=i%3?"#e9e5d9":"#dedacf";c.fillRect(x,y,1+(i%4)*.35,.85);
    }
    c.beginPath();c.moveTo(1050,602);c.lineTo(1050,577);c.lineTo(1074,576);
    c.fillStyle="#e3dcc9";c.fill();
    c.textBaseline="alphabetic";c.textAlign="left";
    c.fillStyle=accent;c.fillRect(75,43,27,4);
    label(c,"编辑手记",114,51,185,19,serif,accent,600);
    label(c,"MARGIN NOTES",836,50,170,17,mono,"#535d60",400);
    label(c,v.title,73,134,930,67,serif,ink,700);
    line(c,75,166,1000,166,ink,2.3);
    label(c,"摘录",112,202,140,18,serif,"#606968",500);
    label(c,"旁注",732,202,140,18,serif,"#606968",500);
    line(c,688,180,688,525,"#b5b8b0",.9);

    ys.forEach((y,i)=>{
      const s=starts[i],active=weights[i],order=String(i+1).padStart(2,"0");
      const excerpt=v["evidence"+(i+1)], note=v["note"+(i+1)];
      label(c,order,75,y-3,30,17,mono,active>.25?accent:"#737b78",500);
      const width=label(c,excerpt,112,y,471,37,serif,ink,600);
      const end=Math.max(120,112+width);
      line(c,75,y+51,1000,y+51,"#c2c5bb",.9);
      const underline=ease((t-s)/.46),leader=ease((t-s-.40)/.44);
      c.save();
      c.globalAlpha=.15+.08*active;
      traced(c,[[112,y+8],[139,y+9],[Math.max(141,end-21),y+8],[end+5,y+6]],underline,accent,11);
      c.restore();
      traced(c,[[112,y+10],[128,y+8],[Math.max(134,end-22),y+10],[end+7,y+7]],underline,accent,2);
      const bend=Math.min(633,end+38);
      traced(c,[[end+14,y+8],[bend,y+8],[bend+17,y-8],[710,y-8]],leader,accent,1.8);
      if(leader>.94){
        c.beginPath();c.arc(711,y-8,3.5,0,Math.PI*2);c.fillStyle=accent;c.fill();
      }
      const inkIn=ease((t-s-.76)/.34);
      if(inkIn>0){
        c.save();c.globalAlpha=inkIn;c.translate(0,(1-inkIn)*6);
        label(c,note,733,y+2,258,33,serif,accent,600);c.restore();
      }
    });
    for(let i=0;i<3;i++){
      const shown=ease((t-starts[i]-.8)/.4);
      c.fillStyle="#d1d1c3";c.fillRect(75+i*14,558,9,4);
      c.fillStyle=accent;c.fillRect(75+i*14,558,9*shown,4);
    }
    c.restore();
  }

  window.AveryRecipes=window.AveryRecipes||{};
  window.AveryRecipes["margin-notes"]={
    id:"margin-notes", title:"旁注接力", en:"Margin Notes", scenes:["explain"],
    tags:["纸面批注","逐项讲解","编辑手记"],duration:8,poster:6.65,
    summary:"沿着一道手画引线读完一条批注，再把视线交给下一行。",
    idea:"一张纸上并排保留原句和判断。先让观众自己看摘录，再沿着下划线和折线，把目光从证据送到解释。",
    beats:[
      {at:0,text:"整页入镜，三条摘录先出现，给观众半拍读标题。"},
      {at:.64,text:"划出第一处证据，引线抵达后才显出旁注。"},
      {at:2.67,text:"镜头随第二行下移，第一条证据和批注留在原位。"},
      {at:4.73,text:"最后一条完成，三次修改可以在同一页比较。"},
      {at:6.84,text:"镜头回到全页，留出读完最后一行的时间。"}
    ],
    keep:["先读原句再显旁注，所有证据始终留在同一页。","每次只绘制一根引线，同一标注色贯穿三行。"],
    change:["替换标题、三处摘录和对应判断。","让每条判断能回答这处摘录说明了什么，长句先删成短语。","按片子色调更换标注墨色。"],
    prompt:"用「旁注接力」模板讲解我的材料。提取三处能独立读懂的短摘录，为每处写一句紧贴原文的旁注。把它们放在同一页，依次划线、连接到页边、再显示批注，末尾留全页供复看。先给我可编辑预览。",
    fields,draw
  };
})();
