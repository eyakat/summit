'use strict';
(() => {
  const canvas = document.querySelector('#canvas');
  const msg = document.querySelector('#message');
  const back = document.querySelector('#loading');
  const bar = document.querySelector('#fill');
  const retry = document.querySelector('#retry');
  let ready = false;
  let failed = false;
  const config = {"args":[],"canvasResizePolicy":2,"emscriptenPoolSize":8,"ensureCrossOriginIsolationHeaders":true,"executable":"index","experimentalVK":false,"fileSizes":{"index.pck":24763756,"index.wasm":32012415},"focusCanvas":true,"gdextensionLibs":[],"godotPoolSize":4};
  const compressed = {"index.wasm":{"parts":[["summit-wasm-4394a1a677b1-0.bin",7680000,"000972c63e470d3c32db75989852daf6aa775cc528f5cfd6298ae78381fd8d91"],["summit-wasm-4394a1a677b1-1.bin",1940207,"00aeba5de4e7aa4109808b5eff984552a8347242241d6dd046dccd38751aaf9b"]]},"index.pck":{"parts":[["summit-pck-f0350adcd73f-0.bin",4194304,"0ce5726847b17147d69ba5dda357f3ec51f8bd31cb8525e0f94746fc5a3f206a"],["summit-pck-f0350adcd73f-1.bin",4194304,"d6f0c6441265641eff6626698b293bd62191df6d7e8ebe8396b0c4c17194e338"],["summit-pck-f0350adcd73f-2.bin",4194304,"0aaee2f3a4967a601c72c8ae4b68f553085badee581339a33eb77e00f623821a"],["summit-pck-f0350adcd73f-3.bin",4194304,"27e46de3977b009d3acbf6142105b4d0d68b1050b3e27b5b08c63fd8183a8e74"],["summit-pck-f0350adcd73f-4.bin",4194304,"7961fb32aa3252b6728a69ff2453e1cb4bf96ce30c9a85fe437000a7b2467674"],["summit-pck-f0350adcd73f-5.bin",2839645,"bf3c934795886a370c5928f731f0be9b4707553033858ed638d4910f8e8f5183"]]}};
  const CACHE="summit-gh-app-v14-590c20944b6c";
  const edge = document.querySelector('#edges');
  const fit = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const mobile=matchMedia("(pointer:coarse)").matches || Math.min(box.width,box.height)<600;
    const lite=window.summitLite===true;
    const maxLong=lite?1152:(mobile?1600:2048), maxShort=lite?720:(mobile?900:1120);
    const density = Math.min(window.devicePixelRatio || 1,maxLong/Math.max(box.width,box.height),maxShort/Math.min(box.width,box.height));
    const width = Math.max(2,Math.round(box.width*density));
    const height = Math.max(2,Math.round(box.height*density));
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width;
      canvas.height = height;
    }
    const css = getComputedStyle(edge);
    window.summitInsets = [parseFloat(css.paddingLeft)/box.width,parseFloat(css.paddingTop)/box.height,
       parseFloat(css.paddingRight)/box.width,parseFloat(css.paddingBottom)/box.height].join(',');
  };
  fit();
  if (typeof ResizeObserver==="function") new ResizeObserver(fit).observe(document.getElementById("game"));
  window.addEventListener('resize',fit);
  window.addEventListener('orientationchange',() => setTimeout(fit,220));
  window.visualViewport?.addEventListener('resize',fit);
  canvas.addEventListener('contextmenu',ev=>ev.preventDefault());
  canvas.addEventListener('pointerdown',() => {
    if (matchMedia('(display-mode: standalone)').matches && screen.orientation?.lock) screen.orientation.lock('landscape').catch(()=>{});
  },{once:true});
  const fail = error => {
    if (failed) return;
    failed = true;
    console.error(error);
    back.style.opacity = 1;
    back.hidden = false;
    back.style.display = 'grid';
    back.style.pointerEvents = 'auto';
    msg.textContent = error && error.hint || 'Не удалось загрузить игру. Проверьте соединение и откройте ссылку в Safari или Chrome.';
    retry.hidden=false;
    document.getElementById('retry-lite').hidden=window.summitLite===true;
  };
  const restart=lite=>{
    const url=new URL(location.href);url.searchParams.set('play','1');
    if(lite){url.searchParams.set('lite','1');try{localStorage.setItem('summit-lite','1')}catch{}}
    location.replace(url.href);
  };
  retry.onclick=()=>restart(false);
  document.getElementById('retry-lite').onclick=()=>restart(true);
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();fail({hint:"Память графики исчерпана. Перезапустите в лёгком режиме."});
  });
  window.summitReady = () => {
    ready=true;
    bar.style.width='100%';
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      back.style.opacity = '0';
      back.style.pointerEvents='none';
      setTimeout(()=>back.style.display='none',320);
    }));
  };
  config.fileSizes["index.pck"]=24771484;
  compressed["index.pck"].parts.push(["summit-update-590c20944b6c.bin", 135919, "56bf4057f266b4471a85b59450c290a580ac0b31433defbd3920722e65ec472d"]);
  const allParts=Object.values(compressed).flatMap(pack=>pack.parts);
  const bytesTotal=allParts.reduce((n,p)=>n+p[1],0);
  const progress=new Map();
  let downloadComplete=false;
  const report=(part,n)=>{
    progress.set(part,n);
    const loaded=Array.from(progress.values()).reduce((a,b)=>a+b,0);
    const pct=Math.min(100,Math.floor(loaded*100/bytesTotal));
    bar.style.width=(5+pct*0.82)+'%';
    msg.textContent=pct>=100?'Распаковываем и запускаем 3D':'Загрузка · '+pct+'% · '+(loaded/1048576).toFixed(1)+' / '+(bytesTotal/1048576).toFixed(1)+' МБ';
    if(pct>=100)downloadComplete=true;
  };
  const nap=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const readPart=async (res,path,expected)=>{
    if(!res.ok||res.redirected||res.type==='opaque'||(res.headers.get('Content-Type')||'').includes('text/html'))throw Error('Incorrect resource '+path);
    const out=new Uint8Array(expected);
    if(!res.body || typeof res.body.getReader!=='function'){
      const buf=await res.arrayBuffer();if(buf.byteLength!==expected)throw Error('Incomplete file '+path);
      return new Uint8Array(buf);
    }
    const reader=res.body.getReader();let at=0;
    try{
      while(true){const {done,value}=await reader.read();if(done)break;if(at+value.byteLength>expected)throw Error('Oversized file '+path);out.set(value,at);at+=value.byteLength;report(path,at);}
      if(at!==expected)throw Error('Incomplete file '+path);
      return out;
    }finally{reader.releaseLock()}
  };
  const verified=async(data,expected,sha)=>{
    if(data.byteLength!==expected)throw Error('Invalid byte count');
    if(globalThis.crypto?.subtle&&sha){
      const hash=await crypto.subtle.digest('SHA-256',data);
      const hex=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
      if(hex!==sha)throw Error('Checksum mismatch');
    }
    return data;
  };
  async function fetchPart(spec){
    const [path,bytes,sha]=spec;
    const absolute=new URL(path,location.href).href;
    let cache=null;
    try{if('caches' in window)cache=await caches.open(CACHE)}catch{}
    // Retain a previous release's immutable WASM if still on this device.
    if(cache){
      try{
        const hit=await caches.match(absolute);
        if(hit){
          const data=new Uint8Array(await hit.arrayBuffer());
          await verified(data,bytes,sha);
          report(path,bytes);
          // Keep the verified engine in the new cache for future launches.
          if(!(await cache.match(absolute)))cache.put(absolute,new Response(data,{headers:{'Content-Type':'application/octet-stream'}})).catch(()=>{});
          return data;
        }
      }catch{try{await cache.delete(absolute)}catch{}}
    }
    for(let i=0;i<3;i++){
      const controller=typeof AbortController==='function'?new AbortController():null;
      const timer=controller?setTimeout(()=>controller.abort(),65000):null;
      try{
        report(path,0);
        const res=await fetch(absolute,{credentials:'same-origin',redirect:'error',cache:i?'reload':'default',...(controller?{signal:controller.signal}:{})});
        const data=await readPart(res,path,bytes);
        await verified(data,bytes,sha);
        report(path,bytes);
        if(cache)cache.put(absolute,new Response(data,{headers:{'Content-Type':'application/octet-stream'}})).catch(()=>{});
        return data;
      }catch(error){
        if(i===2)throw {hint:'Не удалось скачать игровой файл. Проверьте соединение и нажмите «Повторить».',cause:error};
        msg.textContent='Связь прервалась · повтор '+(i+1)+'/2';await nap(700*(i+1));
      }finally{if(timer)clearTimeout(timer)}
    }
  }
  let fallbackPromise;
  const fallback=()=>fallbackPromise||(fallbackPromise=new Promise((resolve,reject)=>{
    const el=document.createElement('script');el.src='./fflate-0.8.2.js';el.onload=resolve;el.onerror=()=>reject(Error('Gzip fallback unavailable'));document.head.append(el);
  }));
  // Limit concurrent transfers, especially on cellular and older phones.
  let running=0;const queue=[];
  const maxParallel=window.summitLite||matchMedia('(pointer:coarse)').matches?2:4;
  function schedule(spec){
    return new Promise((resolve,reject)=>{
      const job=()=>{running++;fetchPart(spec).then(resolve,reject).finally(()=>{running--;queue.shift()?.()})};
      if(running<maxParallel)job();else queue.push(job);
    });
  }
  window.summitFetch=async name=>{
    const pack=compressed[name];if(!pack)return fetch(name);
    const data=await Promise.all(pack.parts.map(schedule));
    const type=name.endsWith('.wasm')?'application/wasm':'application/octet-stream';
    if(name==="index.pck"){
      const delta=data.pop(), out=new Uint8Array(config.fileSizes[name]);
      const unpack=async (parts,write)=>{
        if(typeof DecompressionStream==="function"&&typeof Blob.prototype.stream==="function"){
          const reader=new Blob(parts).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
          let offset=0;
          for(;;){
            const r=await reader.read();if(r.done)return offset;
            write(r.value,offset);offset+=r.value.length;
          }
        }
        await fallback();
        const raw=window.fflate.gunzipSync(new Uint8Array(await new Blob(parts).arrayBuffer()));
        write(raw,0);return raw.length;
      };
      const length=await unpack(data,(buf,i)=>{if(i<24400000)out.set(buf.subarray(0,24400000-i),i)});
      const size=await unpack([delta],(buf,i)=>{
        if(i<48)out.set(buf.subarray(0,48-i),i);
        if(i+buf.length>48)out.set(buf.subarray(Math.max(0,48-i)),24400000+Math.max(0,i-48));
      });
      if(length!==24763756||size!==out.length-24400000+48)throw Error("Invalid world pack");
      return new Response(out,{headers:{"Content-Type":type}});
    }
    if(typeof DecompressionStream==='function'&&typeof Blob.prototype.stream==='function'){
      return new Response(new Blob(data).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':type}});
    }
    await fallback();
    const joined=new Uint8Array(data.reduce((n,x)=>n+x.length,0));let at=0;
    for(const part of data){joined.set(part,at);at+=part.length}
    const uncompressed=window.fflate.gunzipSync(joined);
    if(uncompressed.length!==config.fileSizes[name])throw Error('Unexpected game file length');
    return new Response(uncompressed,{headers:{'Content-Type':type}});
  };
  async function boot() {
    const script=document.createElement('script');
    script.src='./runtime-4394a1a677b1.js';
    await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.head.append(script);});
    const missing = Engine.getMissingFeatures({threads:false});
    if (missing.length) throw {hint:'Браузер не поддерживает запуск 3D. Нужны WebGL 2 и WebAssembly. '+ missing.join(' ')};
    const engine=new Engine({...config,canvas,canvasResizePolicy:0,ensureCrossOriginIsolationHeaders:false});
    await engine.startGame({
      onProgress:(at,total)=>{
        if(downloadComplete&&at>0&&total>0){
          const pc=Math.round(at/Math.max(1,total)*100);
          bar.style.width=Math.min(97,87+pc*0.1)+'%';
          msg.textContent=pc>=99?'Готовим горный рельеф':'Распаковываем файлы и запускаем движок';
        }
      },
      onExit:code=>{ if(code!==0 || !ready) fail(Error('Godot exited '+code)); }
    });
    if (!ready) {
      msg.textContent='Готовим горный рельеф';
      // On a restrictive host Godot's JS bridge may be unavailable even if
      // the game is running. Keep the first frame accessible in this case.
      setTimeout(()=>{ if (!ready && !failed) fail({hint:'Движок не закончил запуск. Попробуйте лёгкий режим.'}); }, 75000);
    }
    if ('serviceWorker' in navigator && isSecureContext) {
      navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(err=>console.warn('Offline cache unavailable',err));
    }
  }
  boot().catch(fail);
})();
