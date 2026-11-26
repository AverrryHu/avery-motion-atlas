/* Original visual studies. No external media or fonts. */
(() => {
  "use strict";

  const W = 800, H = 450, TAU = 2 * Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function polygon(c, points, fill, stroke, line = 1) {
    c.beginPath();
    for (const [i, pt] of points.entries()) i ? c.lineTo(...pt) : c.moveTo(...pt);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = line; c.stroke(); }
  }

  function segment(c, x1, y1, x2, y2, color, width = 1) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }

  function ellipse(c, x, y, rx, ry, fill, stroke, width = 1, rotation = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rotation, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }

  function rounded(c, x, y, w, h, r, fill, stroke, width = 1) {
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x+rr,y); c.lineTo(x+w-rr,y);
    c.quadraticCurveTo(x+w,y,x+w,y+rr); c.lineTo(x+w,y+h-rr);
    c.quadraticCurveTo(x+w,y+h,x+w-rr,y+h); c.lineTo(x+rr,y+h);
    c.quadraticCurveTo(x,y+h,x,y+h-rr); c.lineTo(x,y+rr);
    c.quadraticCurveTo(x,y,x+rr,y); c.closePath();
    if(fill){ c.fillStyle=fill; c.fill(); }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }

  function gradient(c, x1,y1,x2,y2, stops) {
    const g = c.createLinearGradient(x1,y1,x2,y2);
    stops.forEach(([offset, color]) => g.addColorStop(offset, color));
    return g;
  }

  function solid(c, color) { c.fillStyle = color; c.fillRect(0,0,W,H); }

  function dust(c, seed, color, count) {
    const rng = random(seed);
    c.fillStyle = color;
    for (let i = 0; i < count; i++) c.fillRect(rng()*W, rng()*H, rng()*1.1+.32, rng()*.55+.3);
  }

  // A height field scanned back to front, with occlusion along each scan line.
  // Bake the 42k returns once. Playback moves the camera across the same relief.
  function buildCloud(pixelWidth) {
    const off = document.createElement("canvas");
    off.width = Math.round(clamp(pixelWidth * 1.09, 720, 1670));
    off.height = Math.round(off.width * H / W);
    const c = off.getContext("2d");
    c.scale(off.width/W,off.height/H);
    solid(c, gradient(c,0,0,W,H,[[0,"#080d09"],[.42,"#101a0a"],[1,"#050b09"]]));
    const glow = c.createRadialGradient(502,173,2,502,173,420);
    glow.addColorStop(0,"rgba(106,135,27,.13)"); glow.addColorStop(1,"rgba(48,70,13,0)");
    c.fillStyle=glow; c.fillRect(0,0,W,H);
    dust(c,83691,"rgba(164,183,98,.3)",1750);
    const rng = random(60918);
    const bands = [
      [-.63,.39,.57,.16,.30],[-.15,.63,.42,.16,.43],
      [.38,.42,.70,.16,.48],[1.0,.77,.63,.19,.44]
    ];
    function height(x,z) {
      const drift = .090*Math.sin(3*x+.45) + .048*Math.sin(7.8*x+.5);
      let h = 0;
      for(const [cx,cz,wx,wz,amp] of bands){
        const dx=(x-cx)/wx, dz=(z-cz-drift)/wz;
        h+=amp*Math.exp(-dx*dx - dz*dz);
      }
      const spine = Math.exp(-((z-.73+.19*Math.cos(2.4*x))**2)/.027);
      h+=spine*(.10+.065*Math.cos(x*5.2));
      const folds=.017*Math.sin(36*z+5.4*x+1.8*Math.sin(5*x)) +
                  .010*Math.sin(66*z-6.5*x+1.05*Math.sin(7*x+3*z));
      return h + folds*(.48+h) + .014*Math.sin(11*x+8*z)*Math.sin(4*x-12*z);
    }
    const surfaceTone=light=>{
      const v=clamp((light-.17)/.83)**2.3;
      return 'rgb('+Math.round(5+65*v)+','+Math.round(13+71*v)+','+Math.round(9+8*v)+')';
    };
    const tones=Array.from({length:80},(_,i)=>{
      const t=i/79;
      const r=Math.round(37+204*t**1.35),g=Math.round(55+193*t**.78),b=Math.round(28+43*t**2.7);
      return 'rgb('+r+','+g+','+b+')';
    });
    const cols=255, rows=167;
    for(let j=0;j<rows;j++){
      const z=1.16*j/(rows-1), points=[];
      for(let i=0;i<cols;i++){
        const x=-1.26+2.52*i/(cols-1);
        const h=height(x,z);
        const slope=(height(x+.003,z)-h)/.003;
        const depth=(height(x,z+.002)-h)/.002;
        const sx=400+x*(355+55*z)+(z-.5)*30;
        const sy=119+382*z-409*h + 11*x + 2.2*Math.sin(3*x+.4);
        const light=clamp(.53 - slope*.45 - depth*.17 + h*.30,0,1);
        points.push([sx,sy,light,h,slope,depth]);
      }
      // Blank the hidden returns from more distant ridges.
      c.beginPath(); c.moveTo(points[0][0],H+4);
      points.forEach(point=>c.lineTo(point[0],point[1]+1.3));
      c.lineTo(points[cols-1][0],H+4); c.closePath();
      const surface=c.createLinearGradient(points[0][0],0,points[cols-1][0],0);
      for(let i=0;i<=16;i++){
        const sample=points[Math.round(i*(cols-1)/16)];
        surface.addColorStop(i/16,surfaceTone(sample[2]));
      }
      c.fillStyle=surface; c.fill();
      // Fine scan line in the lit creases; individual returns still dominate.
      c.beginPath(); let connected=false;
      for(const [x,y,light] of points){
        if(light>.52){ if(connected)c.lineTo(x,y);else c.moveTo(x,y); connected=true; }
        else connected=false;
      }
      c.strokeStyle=j%4===0?"rgba(163,210,65,.24)":"rgba(135,178,50,.08)";
      c.lineWidth=j%4===0?.58:.42; c.stroke();
      for(const [x,y,lighting,h,,depth] of points){
        const jitter=rng(), phase=rng();
        const beam = .08*Math.sin(j*.8+h*20) + .10*Math.sin(j*.20);
        let value = lighting*.85 + beam + .18*(jitter-.5) + .08*h;
        if(Math.abs(depth)<.27 && lighting>.52) value+=.16;
        const index=Math.round(clamp(value)*79);
        const size=.66 + .47*z + .85*clamp(value)**2 + (j%5===0?.24:0);
        c.fillStyle=tones[index];
        c.fillRect(x+(phase-.5)*.60,y+(jitter-.5)*.64,size,size*.85);
      }
    }
    const shade=c.createRadialGradient(427,217,114,412,208,502);
    shade.addColorStop(0,"rgba(2,8,5,0)"); shade.addColorStop(.77,"rgba(2,8,5,.08)");
    shade.addColorStop(1,"rgba(0,5,3,.66)"); c.fillStyle=shade; c.fillRect(0,0,W,H);
    return off;
  }

  function kinetic(c,p) {
    solid(c,"#ff6545");
    dust(c,7420,"rgba(99,28,12,.22)",2200);
    c.save(); c.translate(W*.51,H*.515); c.rotate(-.093);
    const word="BEAT", glyphWidth=155;
    c.textAlign="center"; c.textBaseline="middle";
    c.font='1000 297px "Arial Black", Impact, "Helvetica Neue", Arial, sans-serif';
    for(let i=0;i<word.length;i++){
      const beat=Math.cos(TAU*p-i*.76);
      const x=(i-1.5)*glyphWidth;
      const y=beat*20 + (i-1.5)*-2;
      c.save(); c.translate(x,y); c.scale(.9,1.12);
      c.lineJoin="round"; c.lineWidth=1.1;
      for(let j=4;j>0;j--){c.strokeStyle="rgba(40,28,23,"+(0.28+j*.07)+")";c.strokeText(word[i],-j*3.25,j*8,180);}
      c.fillStyle="#291e19"; c.fillText(word[i],0,0,180);
      c.restore();
    }
    c.restore();
    // The registration marks form a beat track and stay clear of the lettering.
    const active=Math.floor(p*24)%24;
    for(let i=0;i<24;i++) {
      const xx=68+i*16.4;
      segment(c,xx,386,xx,386-((i%6===0)?14:6),i===active?"#fff3cb":"#522e25",i%6===0?2.6:1);
    }
    c.fillStyle="#fef0c8"; c.fillRect(66+active*16.4,392,6,3);
  }

  function balance(c,p){
    solid(c,gradient(c,0,0,800,450,[[0,"#e1decf"],[.58,"#e8e3d4"],[1,"#d1cfbc"]]));
    dust(c,743,"rgba(72,69,48,.22)",5400);
    const ground=c.createRadialGradient(410,367,8,410,367,280);
    ground.addColorStop(0,"rgba(75,67,45,.16)"); ground.addColorStop(1,"rgba(78,67,39,0)");
    c.save();c.translate(0,292);c.scale(1,.21);c.fillStyle=ground;c.fillRect(0,0,800,1000);c.restore();
    // Paper cut-outs, with shadows printed slightly out of register.
    polygon(c,[[353,344],[416,236],[475,348]],"#8f8e82");
    polygon(c,[[348,342],[408,236],[466,342]],"#254ca4","#273953",1.3);
    polygon(c,[[408,236],[466,342],[479,345],[422,241]],"#162a62","#273953",1);
    for(let i=0;i<11;i++){
      const x=360+i*8.4, h=clamp(1-Math.abs(x-407)/59)*86;
      segment(c,x,339,x+h*.20,339-h*.17,"rgba(153,179,230,.35)",.8);
    }
    const inclination=(-.08+.062*Math.sin(TAU*p));
    c.save();c.translate(409,233);c.rotate(inclination);
    polygon(c,[[-275,-2],[268,-2],[260,9],[-271,8]],"#3d382e");
    polygon(c,[[-277,-6],[273,-7],[268,-1],[-275,-1]],"#f4efdb","#373a30",1.4);
    // A stack of squat paper disks opposite one large terracotta ball.
    for(let i=0;i<4;i++){
      const cx=-172+Math.sin(4*i)*4,cy=-15-i*17;
      rounded(c,cx-48,cy-12,96,20,6,i%2?"#c29e57":"#e4bf79","#4b4335",1.3);
      ellipse(c,cx,cy-10,48,8.2,"#efd391","#4b4335",1.2);
      for(let j=0;j<11;j++)segment(c,cx-40+8*j,cy+1,cx-40+8*j,cy+5,"#a4854c",.65);
    }
    const sphere=c.createRadialGradient(137,-92,2,172,-62,82);
    sphere.addColorStop(0,"#f58653");sphere.addColorStop(.47,"#e3623e");sphere.addColorStop(1,"#a93e2c");
    ellipse(c,168,-60,54,54,sphere,"#9b412e",1);
    c.save();c.beginPath();c.arc(168,-60,54,0,TAU);c.clip();
    const rng=random(4711);for(let i=0;i<6000;i++){
      const xx=114+rng()*108, yy=-113+rng()*108;
      if((xx-115)*.37+(yy+112)*.63>42+rng()*72){c.fillStyle="rgba(104,51,35,.48)";c.fillRect(xx,yy,1.15,.8);}
    }c.restore(); c.restore();
  }

  function device(c,wire){
    const line=wire?"#d3e0fa":"#343f3c";
    c.save();c.translate(406,230);c.rotate(-.115);
    if(!wire){
      c.save();c.shadowColor="rgba(61,42,21,.34)";c.shadowBlur=19;c.shadowOffsetX=9;c.shadowOffsetY=13;
      rounded(c,-147,-99,309,211,27,"#947658");c.restore();
    }
    rounded(c,-148,-104,303,210,27,wire?null:"#636b5e",line,wire?1.45:2);
    rounded(c,-154,-111,302,211,27,wire?null:gradient(c,-140,-110,130,110,[[0,"#faf1d7"],[.35,"#c8cfb7"],[.7,"#9dab96"],[1,"#bcc4a9"]]),line,wire?1.45:2.1);
    rounded(c,-140,-97,274,181,18,wire?null:"#b7c1ac",line,1.1);
    ellipse(c,-53,0,68,68,wire?null:"#293831",line,2);
    ellipse(c,-53,0,61,61,wire?null:"#536457",line,1.2);
    c.save();c.beginPath();c.arc(-53,0,58,0,TAU);c.clip();
    for(let i=-12;i<=12;i++)for(let j=-13;j<=13;j++){
      let xx=-53+i*6.8+(j%2)*3.4, yy=j*5.9;
      if(wire){if((i+j)%3===0)ellipse(c,xx,yy,1.23,1.23,"#d3e0fa");}
      else ellipse(c,xx,yy,2.0,2.0,"#213329");
    }c.restore();
    rounded(c,29,-66,77,41,4,wire?null:"#4d6253",line,1.2);
    for(let i=0;i<=14;i++)segment(c,34+i*4.7,-49,34+i*4.7,-49-(i%3===0?10:5),wire?line:"#cbd3ad",1);
    segment(c,80,-61,78,-38,wire?line:"#f9945a",1.7);
    ellipse(c,67,26,26,26,wire?null:"#52604f",line,1.4);
    ellipse(c,65,23,23,23,wire?null:"#c3c8af",line,1.0);
    for(let i=0;i<21;i++){
      let a=i*TAU/21;
      segment(c,65+17*Math.cos(a),23+17*Math.sin(a),65+21*Math.cos(a),23+21*Math.sin(a),line,.65);
    }
    segment(c,64,22,75,11,line,2.4);
    rounded(c,-45,-118,68,5,2,wire?null:"#576759",line,1);
    c.restore();
  }

  function beforeAfter(c,p){
    const split=400+113*Math.sin(TAU*(p-.32));
    solid(c,gradient(c,0,0,W,H,[[0,"#f6dbae"],[1,"#dfae7c"]]));
    dust(c,481,"rgba(96,74,51,.2)",2900);
    device(c,false);
    c.save();c.beginPath();c.rect(0,0,split,H);c.clip();
    solid(c,"#263e69");
    for(let i=-20;i<820;i+=20){segment(c,i,0,i,H,"rgba(190,211,244,.12)",.75);}
    for(let i=-15;i<480;i+=20){segment(c,0,i,W,i,"rgba(190,211,244,.12)",.75);}
    device(c,true);
    c.restore();
    segment(c,split,0,split,H,"#fff4cf",1.7);
    ellipse(c,split,H/2,11.5,11.5,"#fff3cd","#5d624c",.65);
    segment(c,split-3,H/2-3,split-3,H/2+3,"#485347",1.2);segment(c,split+2,H/2-3,split+2,H/2+3,"#485347",1.2);
  }

  function collage(c,p) {
    solid(c,"#e7d9be");
    const rng=random(54181);
    // Offset sheets give the print a visible torn edge.
    c.save(); c.translate(0,Math.sin(p*TAU)*4);
    const torn=[];
    for(let x=-30;x<=840;x+=8)torn.push([x,313-.22*x+rng()*10]);
    polygon(c,[...torn,[840,470],[-30,470]],"#eee5cd");
    polygon(c,[...torn.map(([x,y])=>[x,y+9]),[840,470],[-30,470]],"#b7523e");
    c.restore();
    c.save();c.translate(194,183);c.rotate(-.21);
    c.fillStyle="#b6ab8e"; c.fillRect(-86,-99,210,277);
    c.fillStyle="#d3c7a6"; c.fillRect(-90,-104,210,277);
    for(let lines=0;lines<31;lines++){
      for(let col=0;col<2;col++){
        let start=-78+col*94;
        for(let w=0;w<7;w++){const len=4+rng()*12; c.fillStyle="rgba(59,59,44,.54)";c.fillRect(start,-90+lines*7,len,1.5);start+=len+2.2;if(start>6+col*94)break;}
      }
    }
    c.restore();
    c.save();c.translate(461,209);c.rotate(-.13+.022*Math.sin(p*TAU));
    // A perforated quadrilateral floats over newsprint.
    c.fillStyle="rgba(47,47,36,.15)";c.fillRect(-212+5,-139+7,420,282);
    c.fillStyle="#f9eed2";c.fillRect(-214,-140,420,280);
    const inset=7;
    for(let j=0;j<2;j++) {
      const yy=j===0?-140:140;
      for(let x=-208;x<206;x+=13)ellipse(c,x,yy,3.5,3.5,j===0?"#e3d5b9":"#bc6752");
    }
    for(let j=0;j<2;j++){
      const xx=j===0?-214:206;
      for(let y=-136;y<141;y+=13)ellipse(c,xx,y,3.2,3.2,j===0?"#c8ba9d":"#decdb1");
    }
    c.strokeStyle="#424941";c.lineWidth=1.1;c.strokeRect(-198,-124,387,248);
    c.strokeStyle="rgba(55,65,55,.76)";c.strokeRect(-194,-120,379,240);
    c.save();c.beginPath();c.rect(-189,-115,369,230);c.clip();
    solidArea(c,-190,-116,376,235,"#ced1b4");
    for(let i=-150;i<251;i+=3.6) {
      c.beginPath();
      for(let j=0;j<=28;j++){
        const x=-195+j*13.5,y=i+3.0*Math.sin(x/33+i/19)+.004*(x-10);
        j?c.lineTo(x,y):c.moveTo(x,y);
      }
      c.strokeStyle=i%7<3?"rgba(55,77,66,.49)":"rgba(64,80,67,.32)";
      c.lineWidth=.72;c.stroke();
    }
    // Engraved planet: needle-cut latitude lines and a foreshortened ring.
    c.translate(-4,1);c.rotate(-.2);
    ellipse(c,0,0,140,36,null,"#374b42",15,0);
    ellipse(c,0,0,140,36,null,"#ede4c4",9.8,0);
    for(let j=0;j<5;j++)ellipse(c,0,0,133+j*2.25,31+j*.9,null,"#5a6b57",.85);
    ellipse(c,-1,-5,64,64,"#ddd7b1","#2d483e",1.5);
    c.save();c.beginPath();c.arc(-1,-5,63,0,TAU);c.clip();
    for(let j=-86;j<75;j+=2.6){
      c.beginPath();c.moveTo(-78,j);c.bezierCurveTo(-25,j+10,14,j+32,78,j+19);
      const line=.65+1.2*clamp((j+70)/128);
      c.strokeStyle=(Math.sin(j*.21)>.65)?"#2b423b":"#596752";c.lineWidth=line;c.stroke();
    }
    for(let i=0;i<2300;i++){
      const xx=rng()*129-64,yy=rng()*129-67;
      if(xx+yy*.36>10+40*rng()){c.fillStyle="rgba(32,58,47,.52)";c.fillRect(xx,yy,1.1,.65);}
    }c.restore();
    for(let j=0;j<7;j++){
      c.beginPath();c.ellipse(0,0,130.6+j*2.1,31+j*.95,0,0,Math.PI);
      c.strokeStyle=j===0?"#324b40":j%2?"#e7dfbd":"#667661";c.lineWidth=j===0?3:1.3;c.stroke();
    }
    c.restore();c.restore();
    c.save();c.translate(626,100);c.rotate(.18);
    for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(-28,15+i*6);c.bezierCurveTo(-5,-5+i*6,12,30+i*6,40,6+i*6);
      c.strokeStyle="rgba(140,55,42,.65)";c.lineWidth=1.35;c.stroke();
    }c.restore();
    dust(c,8115,"rgba(68,55,37,.27)",5000);
  }

  function solidArea(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}

  function exploded(c,p){
    solid(c,gradient(c,0,0,W,H,[[0,"#aec8ce"],[.53,"#d8e0d4"],[1,"#a8c4c5"]]));
    dust(c,37,"rgba(46,76,84,.13)",2500);
    // Orthographic workbench. Positive v points toward the front of the keyboard.
    const px=(u,v)=>402+u*.96-v*.67;
    const py=(u,v,y)=>y+u*.198+v*.395;
    const at=(u,v,y)=>[px(u,v),py(u,v,y)];
    const face=(u,v,w,d,y)=>[at(u,v,y),at(u+w,v,y),at(u+w,v+d,y),at(u,v+d,y)];
    function box(u,v,w,d,y,depth,colors,outline="#304d55",lw=1.2) {
      polygon(c,[at(u,v+d,y),at(u+w,v+d,y),at(u+w,v+d,y+depth),at(u,v+d,y+depth)],colors[1],outline,lw);
      polygon(c,[at(u+w,v,y),at(u+w,v+d,y),at(u+w,v+d,y+depth),at(u+w,v,y+depth)],colors[2],outline,lw);
      polygon(c,face(u,v,w,d,y),colors[0],outline,lw);
    }
    const spread=(1-Math.cos(TAU*p))*.5;
    const base=312, board=282-32*spread, plate=258-68*spread, caps=233-107*spread;
    const footprint=face(-153,-63,315,131,base+27);
    c.save();c.shadowColor="rgba(39,65,63,.25)";c.shadowBlur=13;c.shadowOffsetY=10;
    polygon(c,footprint,"rgba(87,111,106,.28)");c.restore();
    for(const [u,v] of [[-141,-58],[149,-58],[149,55],[-141,55]]){
      c.setLineDash([3,5]);segment(c,...at(u,v,caps-18),...at(u,v,base+13),"rgba(72,99,101,.8)",1.0);c.setLineDash([]);
    }
    box(-161,-67,322,134,base,16,["#e0e3d2","#95acaa","#6c9299"]);
    polygon(c,face(-149,-57,300,115,base-.2),"#91a5a0","#34545b",1);
    for(const [u,v] of [[-150,-57],[150,-57],[150,57],[-150,57]]){
      ellipse(c,...at(u,v,base-1),3,1.4,"#35515c");
    }
    box(-155,-63,310,126,board,4,["#527a71","#53675c","#304f49"]);
    for(let col=0;col<7;col++)for(let row=0;row<3;row++){
      const u=-134+col*42,v=-44+row*41;
      segment(c,...at(u,v,board-.2),...at(u+15,v,board-.2),"#d6ca90",1.3);
      segment(c,...at(u+15,v,board-.2),...at(u+20,v+7,board-.2),"#d6ca90",1.2);
      ellipse(c,...at(u+20,v+7,board-1),2.3,1.1,"#e2d298");
    }
    box(-155,-63,310,126,plate,4,["#e7e8df","#a9b8b4","#768e91"]);
    for(let row=0;row<3;row++)for(let col=0;col<7;col++){
      const u=-146+col*42,v=-56+row*40;
      polygon(c,face(u+8,v+6,27,29,plate-1),"#799097","#4b646c",.9);
      polygon(c,face(u+13,v+13,15,13,plate-2.6),"#c0ccbb","#4b646c",.65);
    }
    for(let row=0;row<3;row++)for(let col=0;col<7;col++){
      const u=-146+col*42,v=-56+row*40;
      const warm=col===6&&row===0;
      const top=warm?"#eb7f4f":"#f5f0de", front=warm?"#c85b38":"#c5c7bb", side=warm?"#ab553f":"#a6b3ac";
      const keyTop=face(u+5,v+5,30,28,caps-6);
      const bottom=face(u+1,v,39,37,caps+7);
      polygon(c,[keyTop[3],keyTop[2],bottom[2],bottom[3]],front,"#45565a",.9);
      polygon(c,[keyTop[2],keyTop[1],bottom[1],bottom[2]],side,"#45565a",.9);
      polygon(c,keyTop,top,"#45565a",.9);
      const [xx,yy]=at(u+11,v+14,caps-6.5);
      segment(c,xx,yy,xx+5,yy+1.0,warm?"#6c392f":"#738079",.98);
    }
  }

  let sharedRelief=null;
  function reliefFor(width) {
    if(!sharedRelief || (width>sharedRelief.width*1.35 && sharedRelief.width<1650)) {
      sharedRelief=buildCloud(width);
    }
    return sharedRelief;
  }

  const aliases={
    "point-cloud":"cloud", "kinetic-type":"kinetic","paper-balance":"paper",
    "before-after":"product","vintage-collage":"collage","exploded-view":"hardware",
    science:"cloud",blueprint:"hardware"
  };
  const renderers={kinetic, paper:balance, product:beforeAfter, collage, hardware:exploded};
  function mount(canvas, requestedType) {
    const type=aliases[requestedType]||requestedType;
    const c=canvas.getContext("2d",{alpha:false});
    let cloud=null, width=0, height=0, destroyed=false;
    function draw(progress=0) {
      if(!c || destroyed)return;
      const rect=canvas.getBoundingClientRect();
      if(!rect.width || !rect.height)return;
      const ratio=Math.min(window.devicePixelRatio||1,2);
      const w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));
      if(w!==width||h!==height){
        canvas.width=w;canvas.height=h;width=w;height=h;
        if(type==="cloud")cloud=reliefFor(w);
      }
      const p=clamp(Number(progress)||0);
      const scale=Math.max(w/W,h/H);
      c.setTransform(scale,0,0,scale,(w-W*scale)/2,(h-H*scale)/2);
      c.save();
      if(type==="cloud"&&cloud){
        const phase=TAU*p,zoom=1.035+.012*Math.sin(phase);
        c.translate(W/2+7*Math.sin(phase),H/2+2.9*Math.cos(phase));
        c.scale(zoom,zoom);c.drawImage(cloud,-W/2,-H/2,W,H);
      }else (renderers[type]||kinetic)(c,p);
      c.restore();
    }
    return {draw,destroy(){destroyed=true;cloud=null;}};
  }

  window.AtlasArt={mount};
})();
