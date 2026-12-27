(()=>{
'use strict';
const $=s=>document.querySelector(s), intro=$('#intro'), modal=$('#modal'), wind=$('#wind'),sound=$('#sound'),film=$('#film'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(intro.hidden)return;
const frames=[[16,'Монблан · Вечер на гребне'],[11,'К2 · Лагерь Балторо'],[1,'Маттерхорн · Скалолазание'],[2,'Белуха · Долина Аккем'],[9,'Белуха · Озёрный лагерь'],[10,'Маттерхорн · Вершина'],[12,'Эверест · Сумерки'],[3,'Латок II · Гранитные башни'],[6,'Казбек · Гергетский ледник'],[13,'Маттерхорн · Закат'],[0,'Эверест · Кхумбу'],[15,'Латок II · Желоб']];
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
const burger=$('#burger');
function menu(open){$('nav').classList.toggle('open',open);burger.setAttribute('aria-expanded',open)}
burger.onclick=()=>menu(!$('nav').classList.contains('open'));
intro.addEventListener('click',e=>{if(!burger.contains(e.target))menu(false)});
for(const link of document.querySelectorAll('#intro a[href^="#"]'))link.onclick=e=>{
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
$('#makeRoom').onclick=()=>{window.summitOnline.open();$('#net-mountain').value=peaks[index][0]};
const map=$('#relief'),ctx=map.getContext('2d'), snow=$('#snow'),sky=snow.getContext('2d');
let data,angle=-.58,drag=null,dirty=true,lastRender=0,flakes=[],lastSnow=0,visible=false;
function select(n){
 index=(n+8)%8;
 const [,name,range,height,diff,route]=peaks[index];
 $('#number').textContent='0'+(index+1)+' / 08';$('#mountain').textContent=name;$('#range').textContent=range;
 $('#facts').textContent=height+' м  ·  Уровень — '+diff.toLowerCase();$('#route').textContent=route;
 [...$('#tabs').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
 const tab=$('#tabs').children[index];$('#tabs').scrollTo({left:tab.offsetLeft-$('#tabs').offsetLeft-($('#tabs').clientWidth-tab.offsetWidth)/2,behavior:reduce.matches?'instant':'smooth'});
 if(!reduce.matches)for(const el of [$('.details'),map])el.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:410});
 dirty=true;
}
select(0);
const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true});
observer.observe(map);
fetch('./relief.bin').then(r=>r.arrayBuffer()).then(buf=>{if(buf.byteLength!==42632)throw Error();data=new Uint8Array(buf);dirty=true}).catch(()=>{$('.hint').textContent='Рельеф недоступен без подключения'});
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag=e.clientX};
map.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.011;drag=e.clientX;dirty=true}};
map.onlostpointercapture=map.onpointercancel=map.onpointerup=()=>drag=null;
function terrain(){
 const w=map.width,h=map.height,scale=Math.min(w*.47,h*.735),cs=Math.cos(angle),sn=Math.sin(angle);
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w*.5,h*.62);ctx.scale(scale,scale);
 ctx.strokeStyle='#7faacd50';ctx.lineWidth=1/scale;
 for(const r of [.88,.95,1]){ctx.beginPath();ctx.ellipse(0,0,r,.36*r,0,0,7);ctx.stroke()}
 const start=peaks[index][0]*5329, points=[],faces=[];
 for(let i=0;i<5329;i++){
  const x=(i%73-36)/42,z=(Math.floor(i/73)-36)/42;
  const radius=Math.hypot(x,z);
  const height=data[start+i]/255*Math.min(1,Math.max(0,(.86-radius)*6));
  const dist=z*cs+x*sn;
  points.push([x*cs-z*sn,dist*.36-height*.72,dist,height,radius]);
 }
 for(let i=0;i<5256;i++){
  if(i%73===72||points[i][4]>.865)continue;
  const a=points[i],b=points[i+1],c=points[i+74],d=points[i+73];
  const slope=(b[3]-a[3])*cs-(d[3]-a[3])*sn;
  const light=Math.min(1,Math.max(.03,a[3]*.89-slope*6.4+.03));
  faces.push([a[2],a,b,c,d,light]);
 }
 faces.sort((a,b)=>a[0]-b[0]);ctx.lineWidth=.85/scale;
 for(const [,a,b,c,d,l] of faces){
  ctx.fillStyle='rgb('+Math.round(10+217*l*l)+','+Math.round(30+206*l)+','+Math.round(49+192*l)+')';
  ctx.strokeStyle='#639ed565';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
function resize(){
 const d=Math.min(devicePixelRatio,1.6);
 map.width=map.clientWidth*d;map.height=map.clientHeight*d;
 snow.width=snow.clientWidth*d;snow.height=snow.clientHeight*d;
 flakes=Array.from({length:Math.min(190,snow.clientWidth/6)},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
 dirty=true;
}
resize();window.addEventListener('resize',resize);
function tick(t){
 if(intro.hidden){observer.disconnect();window.removeEventListener('resize',resize);return}
 requestAnimationFrame(tick);
 if(modal.open||!$('#net-dialog').hidden)return;
 if(visible&&data&&(dirty||(!reduce.matches&&drag===null&&t-lastRender>85))){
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
