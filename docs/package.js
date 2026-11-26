(() => {
  "use strict";
  const pending = new Map();
  const encoder = new TextEncoder();
  const crcTable = Uint32Array.from({length:256}, (_,index) => {
    let result=index;
    for(let bit=0;bit<8;bit++) result=(result>>>1)^((result&1)?0xedb88320:0);
    return result>>>0;
  });
  function crc32(bytes) {
    let result=0xffffffff;
    for(const value of bytes) result=crcTable[(result^value)&255]^(result>>>8);
    return (result^0xffffffff)>>>0;
  }
  function archive(files) {
    let offset=0, centralSize=0;
    const local=[],central=[];
    for(const [path,content] of Object.entries(files)) {
      const name=encoder.encode(path),bytes=typeof content==="string"?encoder.encode(content):content;
      const checksum=crc32(bytes);
      const header=new Uint8Array(30), h=new DataView(header.buffer);
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);
      h.setUint32(14,checksum,true);h.setUint32(18,bytes.length,true);h.setUint32(22,bytes.length,true);h.setUint16(26,name.length,true);
      local.push(header,name,bytes);
      const entry=new Uint8Array(46),c=new DataView(entry.buffer);
      c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint16(14,0x21,true);
      c.setUint32(16,checksum,true);c.setUint32(20,bytes.length,true);c.setUint32(24,bytes.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
      central.push(entry,name);centralSize+=entry.length+name.length;offset+=header.length+name.length+bytes.length;
    }
    const end=new Uint8Array(22),e=new DataView(end.buffer),count=Object.keys(files).length;
    e.setUint32(0,0x06054b50,true);e.setUint16(8,count,true);e.setUint16(10,count,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
    return new Blob([...local,...central,end],{type:"application/zip"});
  }
  function bytes(b64) { return Uint8Array.from(atob(b64), c=>c.charCodeAt(0)); }
  function loadScript(name) {
    if(!pending.has(name)){
      pending.set(name,new Promise((resolve,reject)=>{
        const s=document.createElement("script");
        s.src="./kits/"+name+".js";s.onload=()=>resolve();s.onerror=()=>{s.remove();pending.delete(name);reject(new Error("模板包未能载入，请再试一次。"));};document.head.append(s);
      }));
    }
    return pending.get(name);
  }
  async function download(recipe, values) {
    if(!window.AveryKitShared)await loadScript("shared");
    if(!window.AveryKits?.[recipe.id])await loadScript(recipe.id);
    const shared=window.AveryKitShared,kit=window.AveryKits?.[recipe.id];
    if(!kit || !shared) throw new Error("缺少模板文件。请重新打开完整工程。");
    const current=Object.fromEntries(recipe.fields.map(f=>[f.key,values?.[f.key]??f.value??""]));
    const settings=JSON.stringify(current,null,2);
    const files={
      "index.html":shared.html,"studio.css":shared.css,"studio.js":shared.js,"mark.svg":shared.mark,
      "recipe.js":kit.source,"settings.json":settings,
      "config.js":"window.AVERY_PORTABLE="+JSON.stringify(recipe.id)+";\nwindow.AVERY_INITIAL="+settings+";\n",
      "MOTION.md":kit.motion,"README.md":shared.readme,"render.cjs":shared.renderer,
      "preview.mp4":bytes(kit.video),"poster.jpg":bytes(kit.poster)
    };
    const blob=archive(files),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.download="Avery-"+recipe.id+".zip";a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  window.AveryPackage={download};
})();
