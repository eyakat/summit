(()=>{
'use strict';
const $=s=>document.querySelector(s), intro=$('#intro'), modal=$('#modal'), wind=$('#wind'),sound=$('#sound'),film=$('#film'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(intro.hidden)return;
const frames=[[22,'К2 · Разведка с воздуха'],[23,'Эльбрус · Открытый массив'],[24,'Эверест · Спасательный дрон'],[25,'Маттерхорн · Подход к вершине'],[16,'Монблан · Вечер на гребне'],[11,'К2 · Лагерь Балторо'],[1,'Маттерхорн · Скалолазание'],[2,'Белуха · Долина Аккем'],[9,'Белуха · Озёрный лагерь'],[10,'Маттерхорн · Вершина'],[12,'Эверест · Сумерки'],[3,'Латок II · Гранитные башни'],[6,'Казбек · Гергетский ледник'],[13,'Маттерхорн · Закат'],[0,'Эверест · Кхумбу'],[15,'Латок II · Желоб']];
const peaks=[
[1,'Эверест','Гималаи','8 849','Высокий','Установи лестницы над трещинами ледопада Кхумбу. На Южном седле проверь запас кислорода перед штурмом вершины.'],
[2,'К2','Каракорум','8 611','Очень высокий','За мореной открывается скалистое ребро. Береги силы для узкого кулуара и оставь точки страховки на спуск.'],
[3,'Латок II','Каракорум','7 108','Экстремальный','Гранитные башни сменяются узкими полками. Чередуй руки на длинных стенах и ищи подходящие зацепки.'],
[0,'Белуха','Алтай','4 506','Начальный','От леса в долине Аккем поднимись к озеру. Выше морены тропа выходит к снежному седлу.'],
[4,'Эльбрус','Кавказ','5 642','Средний','С поляны Азау поднимись к ледовому куполу. Преодолей трещину и выйди через седловину на западную вершину.'],
[5,'Казбек','Кавказ','5 054','Высокий','Первая переправа ждёт в ущелье. За скальным порогом начинается Гергетский ледник, а выше — вулканический гребень.'],
[6,'Монблан','Альпы','4 806','Высокий','Оставь альпийские луга внизу, пройди кулуар Гуте и поднимись на заснеженный гребень Босс.'],
[7,'Маттерхорн','Альпы','4 478','Экстремальный','На гребне Хёрнли придётся искать опоры в скале. Успей пройти открытое ребро до ухудшения погоды.']];
let shot=0,index=0;
function show(id){
 for(const el of modal.querySelectorAll('section'))el.hidden=el.id!==id;
 modal.classList.toggle('zoom',id==='viewer');
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
$('#instructions').onclick=()=>show('install');$('#credits').onclick=()=>show('about');
$('.dismiss').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
const devices={
 ios:'Открой сайт в Safari и поверни iPhone или iPad горизонтально. Для полного экрана выбери «Поделиться» → «На экран Домой» и запусти игру с иконки.',
 android:'Открой сайт в Chrome и поверни телефон горизонтально. Для полного экрана выбери «Установить приложение» в меню ⋮ и запусти игру с иконки.',
 pc:'Открой игру в браузере с WebGL 2. Чтобы развернуть окно на весь экран в Windows, нажми F11.'
};
function device(key){
 const pc=key==='pc';
 $('#how').innerHTML='<p>'+devices[key]+'</p>'+(pc?
 '<p><strong>Открытый массив.</strong> В главном меню выбери гору и дрон. WASD — движение, мышь или стрелки — обзор. F — взлёт, E и Q — высота, R — возврат, P — фото. Пробел — лазание, G — страховка, Z — перила.</p>':
 '<p><strong>Открытый массив.</strong> Выбери гору и дрон в главном меню игры. Веди стик и поворачивай камеру свайпом. Нажми «Дрон» и удерживай «Набор высоты». Кнопка «Возврат» посадит дрон у пилота.</p>')+'<p><strong>Классические маршруты</strong></p>'+(pc?
 '<p><strong>Движение.</strong> WASD или стрелки. Shift для бега. Зажми левую кнопку мыши и веди мышью для обзора.</p><p><strong>На стене.</strong> Нажми 1–4 для выбора зацепки или E для следующего движения. Q ставит страховку.</p><p><strong>Под рукой.</strong> B — рюкзак, C — камера, F — фото, Esc — пауза.</p>':
 '<p><strong>Движение.</strong> Веди стик слева, для обзора проведи пальцем справа. На тропе удерживай ледоруб для ускорения.</p><p><strong>На стене.</strong> Нажимай метки рук и ног. Голубые зацепки надёжнее. Кнопка страховки ставит точку, а у разлома — лестницу.</p>')+
 '<p><strong>Первая экспедиция.</strong> Выбери Белуху и режим «Обучение». Дойди до первого лагеря и вернись на базу.</p>';
 for(const b of document.querySelectorAll('[data-device]'))b.setAttribute('aria-pressed',b.dataset.device===key);
 try{localStorage.setItem('summit-device',key)}catch{}
}
for(const b of document.querySelectorAll('[data-device]'))b.onclick=()=>device(b.dataset.device);
function guide(){
 let k;try{k=localStorage.getItem('summit-device')}catch{}
 device(Object.hasOwn(devices,k)?k:/android/i.test(navigator.userAgent)?'android':/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'ios':'pc');
 show('guide');modal.scrollTop=0;
}
$('#startgame').onclick=guide;$('#manual').onclick=e=>{e.preventDefault();guide()};
let checking=false;
async function health(){
 if(checking||intro.hidden||document.hidden)return;
 checking=true;
 const now=performance.now(),abort=new AbortController(),timer=setTimeout(()=>abort.abort(),6000);
 try{
  await new Promise((resolve,reject)=>{const probe=new Image();probe.onload=resolve;probe.onerror=reject;abort.signal.addEventListener('abort',()=>{probe.src='';reject(Error('timeout'))},{once:true});probe.src='https://summit-beyond-limit-74k.fancywolf131073.chatgpt.site/ice-180.png?probe='+Date.now()});
  $('.status').classList.add('up');$('#health').textContent='Сайт игры доступен';$('#latency').textContent=Math.round(performance.now()-now)+' мс';
 }catch{
  $('.status').classList.remove('up');$('#health').textContent='Нет связи с сайтом игры';$('#latency').textContent='— мс';
 }finally{clearTimeout(timer);checking=false}
}
health();const loop=setInterval(health,60000);
window.addEventListener('online',health);window.addEventListener('offline',health);

const burger=$('#burger');
function menu(open){$('nav').classList.toggle('open',open);burger.setAttribute('aria-expanded',open)}
burger.onclick=()=>menu(!$('nav').classList.contains('open'));
intro.addEventListener('click',e=>{if(!burger.contains(e.target))menu(false)});
for(const link of document.querySelectorAll('#intro a:not(#manual)[href^="#"]'))link.onclick=e=>{
 e.preventDefault();$(link.hash).scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
};
wind.volume=.52;
sound.onclick=async()=>{if(!wind.paused)wind.pause();else try{await wind.play()}catch{sound.title='Звук недоступен'}};
for(const name of ['play','pause'])wind.addEventListener(name,()=>{
 sound.setAttribute('aria-pressed',!wind.paused);sound.title=wind.paused?'Включить звук ветра':'Выключить звук ветра';sound.setAttribute('aria-label',sound.title);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)wind.pause()});
function display(n){
 shot=(n+frames.length)%frames.length;
 const [id,title]=frames[shot], img=$('#viewer img');
 img.src='./frame-'+id+'.webp';img.alt=title;$('#caption').textContent=title;
 if(!reduce.matches)img.animate([{opacity:.3},{opacity:1}],{duration:280});
 show('viewer');
}
frames.forEach(([id,title],i)=>{
 const btn=document.createElement('button');btn.className='shot';
 btn.innerHTML='<img loading="lazy" alt="" src="./frame-'+id+'.webp"><span>'+title+'<svg><use href="#expand"/></svg></span>';
 btn.onclick=()=>display(i);film.append(btn);
});
function arrows(area,move){$(area+' .prev').onclick=()=>move(-1);$(area+' .next').onclick=()=>move(1)}
arrows('#viewer',d=>display(shot+d));arrows('#peaks',d=>select(index+d));
arrows('#gallery',d=>{
 const end=film.scrollWidth-film.clientWidth;
 const step=film.children[1].offsetLeft-film.firstChild.offsetLeft;
 const left=d===1&&film.scrollLeft>=end-2?0:d===-1&&film.scrollLeft<=2?end:film.scrollLeft+d*step;
 film.scrollTo({left,behavior:reduce.matches?'instant':'smooth'});
});
let touch=0;
$('#viewer').ontouchstart=e=>touch=e.touches[0].clientX;
$('#viewer').ontouchend=e=>{const dx=touch-e.changedTouches[0].clientX;if(Math.abs(dx)>50)display(shot+Math.sign(dx))};
document.addEventListener('keydown',e=>{
 if(intro.hidden)return;
 if(e.key==='Escape')menu(false);
 if(modal.open&&!$('#viewer').hidden&&['ArrowLeft','ArrowRight'].includes(e.key))display(shot+(e.key==='ArrowRight'?1:-1));
});
peaks.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v[1];b.onclick=()=>select(i);$('#tabs').append(b)});
$('#makeRoom').onclick=()=>{window.summitOnline.open()};
const map=$('#relief'),ctx=map.getContext('2d'), snow=$('#snow'),sky=snow.getContext('2d');
let data,angle=-.58,drag=null,dirty=true,lastRender=0,flakes=[],lastSnow=0,visible=false;
function select(n){
 index=(n+8)%8;
 const [,name,range,height,diff,route]=peaks[index];
 $('#number').textContent='0'+(index+1)+' / 08';$('#mountain').textContent=name;$('#range').textContent=range;
 $('#facts').textContent=height+' м  ·  '+diff+' уровень';$('#route').textContent=route;
 [...$('#tabs').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
 const tab=$('#tabs').children[index];$('#tabs').scrollTo({left:tab.offsetLeft-$('#tabs').offsetLeft-($('#tabs').clientWidth-tab.offsetWidth)/2,behavior:reduce.matches?'instant':'smooth'});
 if(!reduce.matches)for(const el of [$('.details'),map])el.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:410});
 dirty=true;
}
select(0);
const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true});
observer.observe(map);
fetch('./relief11.bin').then(r=>r.arrayBuffer()).then(buf=>{if(buf.byteLength!==414736)throw Error();data=new Uint16Array(buf);dirty=true}).catch(()=>{$('.hint').textContent='Рельеф недоступен без подключения'});
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag=e.clientX};
map.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.011;drag=e.clientX;dirty=true}};
map.onlostpointercapture=map.onpointercancel=map.onpointerup=()=>drag=null;
// Orthographic height field rendered in depth order. Works even without WebGL.
let buffer;
function terrain(){
 const w=map.width,h=map.height,scale=Math.min(w*.46,h*.76),cs=Math.cos(angle),sn=Math.sin(angle);
 if(!w||!h)return;
 const start=peaks[index][0]*25921,center=w>>1,base=h*.63,rx=scale*.91;
 if(!buffer||buffer.width!==w||buffer.height!==h)buffer=ctx.createImageData(w,h);
 const pixels=buffer.data;pixels.fill(0);
 for(let col=Math.ceil(center-rx);col<center+rx;col++){
  const u=(col-center)/rx,lim=Math.sqrt(1-u*u);
  let edge=Math.min(h,Math.round(base+lim*rx*.322));
  for(let z=lim;z>=-lim;z-=.009){
   const x=(u*cs+z*sn)*76+80,y=(z*cs-u*sn)*76+80,ix=x|0,iy=y|0,f=x-ix,g=y-iy;
   const i=start+iy*161+ix;
   const a=data[i],b=data[i+1],c=data[i+161],d=data[i+162];
   const cut=Math.min(1,Math.max(0,(1-u*u-z*z)*4.8));
   const alt=((a*(1-f)+b*f)*(1-g)+(c*(1-f)+d*f)*g)*cut/65535;
   const row=Math.max(0,Math.round(base+z*rx*.322-rx*alt*.79-3));
   if(row>=edge)continue;
   const dx=((b-a)*(1-g)+(d-c)*g)/1100,dz=((c-a)*(1-f)+(d-b)*f)/1100;
   const steep=Math.sqrt(1+dx*dx+dz*dz);
   const light=Math.max(0,((dx*cs-dz*sn)*.76-(dx*sn+dz*cs)*.36+.61)/steep);
   const ice=Math.min(1,Math.max(0,(alt-.41)*2.65+(1.6-steep)*.22));
   const shade=.13+light*.83,blue=11+(1-z)*9;
   const line=(alt*26%1)<.063?1:0;
   for(let j=row;j<edge;j++){
    const p=(j*w+col)*4;
    pixels[p]=4+(35+202*ice)*shade+6*line;
    pixels[p+1]=blue+(87+145*ice)*shade+31*line;
    pixels[p+2]=blue*1.6+(126+103*ice)*shade+34*line;
    pixels[p+3]=255;
   }
   edge=row;
  }
 }
 ctx.putImageData(buffer,0,0);
 ctx.save();ctx.translate(center,base);ctx.scale(scale,scale);
 ctx.strokeStyle='#7feeff55';ctx.lineWidth=1/scale;
 for(const r of [.924,.967,1.05]){ctx.beginPath();ctx.ellipse(0,0,r,.322*r,0,0,7);ctx.stroke()}
 for(let i=0;i<120;i++){
  const x=Math.cos(i*Math.PI/60),y=Math.sin(i*Math.PI/60)*.322,k=i%10===0?1.044:.989;
  ctx.beginPath();ctx.moveTo(x*.962,y*.962);ctx.lineTo(x*k,y*k);ctx.stroke();
 }
 ctx.restore();
}
function resize(){
 const d=Math.min(devicePixelRatio,2);
 map.width=map.clientWidth*d;map.height=map.clientHeight*d;
 snow.width=snow.clientWidth*d;snow.height=snow.clientHeight*d;
 flakes=Array.from({length:Math.min(190,snow.clientWidth/6)},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
 dirty=true;
}
resize();window.addEventListener('resize',resize);
function tick(t){
 if(intro.hidden){clearInterval(loop);observer.disconnect();window.removeEventListener('resize',resize);return}
 requestAnimationFrame(tick);
 if(modal.open||!$('#net-dialog').hidden)return;
 if(visible&&data&&(dirty||(!reduce.matches&&drag===null&&t-lastRender>55))){
  if(drag===null&&!reduce.matches)angle+=Math.min(100,t-lastRender)*.00014;
  terrain();dirty=false;lastRender=t;
 }
 if(document.body.scrollTop<snow.clientHeight&&!reduce.matches&&t-lastSnow>32){
  lastSnow=t;const w=snow.width,h=snow.height;
  sky.clearRect(0,0,w,h);sky.fillStyle='#fff';
  for(const [x,y,z,p] of flakes){
   const u=(x+t*(.000012+.000036*z))%1,v=(y+t*(.000014+.000027*z)+.01*Math.sin(p+t*.001)+1)%1;
   sky.globalAlpha=(.28+.22*Math.sin(t*.001+p))*(.5+z);sky.beginPath();sky.arc(u*w,v*h,.45+z*z*1.65,0,6.29);sky.fill();
  }
 }
}
requestAnimationFrame(tick);
})();
