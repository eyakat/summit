'use strict';
(() => {
  const canvas = document.querySelector('#canvas');
  const msg = document.querySelector('#message');
  const back = document.querySelector('#loading');
  const bar = document.querySelector('#fill');
  const retry = document.querySelector('#retry');
  let ready = false;
  let failed = false;
  const config = {"args":[],"canvasResizePolicy":2,"emscriptenPoolSize":8,"ensureCrossOriginIsolationHeaders":true,"executable":"index","experimentalVK":false,"fileSizes":{"index.pck":21070132,"index.wasm":32012415},"focusCanvas":true,"gdextensionLibs":[],"godotPoolSize":4};
  const compressed = {"index.wasm":{"parts":[["summit-wasm-4394a1a677b1-0.bin",7680000,"000972c63e470d3c32db75989852daf6aa775cc528f5cfd6298ae78381fd8d91"],["summit-wasm-4394a1a677b1-1.bin",1940207,"00aeba5de4e7aa4109808b5eff984552a8347242241d6dd046dccd38751aaf9b"]]},"index.pck":{"parts":[["summit-pck-0730973cff64-0.bin",4194304,"e62e321ce10d2bad0d669ce458ac8ba090dd95fe94f5b449b2f1b1b9253e030a"],["summit-pck-0730973cff64-1.bin",4194304,"7a54a54d2f4806d6d4845f6fa5e78c4cf9954fd1a210c7950ad2c7da534c4e8f"],["summit-pck-0730973cff64-2.bin",4194304,"b6d91f4bc75f5b0d53a0b9164f83288ba73fce7ef9e3c44162f51275e613954f"],["summit-pck-0730973cff64-3.bin",4194304,"c0b9801392c56ce6ac7c8fb268ad85dd29a068afae4302c69e0a2154cc22914a"],["summit-pck-0730973cff64-4.bin",3382224,"92b55a953704b8a963205b6f141736a90ce67da1295804161c17be6c369c80b3"]]}};
  const CACHE="summit-gh-app-0730973cff64";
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
