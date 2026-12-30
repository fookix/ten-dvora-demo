'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),root=document.documentElement;
const layouts=[
 {n:'Одна створка',label:'Одна',w:800,min:500,max:1100,base:11900},
 {n:'Две створки',label:'Две',w:1400,min:1000,max:1900,base:18500},
 {n:'Три створки',label:'Три',w:2100,min:1500,max:2700,base:26700}
];
const finishes=[{n:'Белый',factor:100,frame:'#e6e4d8',outline:'#8d8c7e',inner:'#fcfbef',preview:'#e8e6dd'},{n:'Графит',factor:112,frame:'#555b57',outline:'#323936',inner:'#757b75',preview:'#575d58'},{n:'Дуб',factor:118,frame:'#ba8c5d',outline:'#6b4c2e',inner:'#cb9d6e',preview:'#bb8b5c'}];
const examples=[['Кухня','Для узкого проёма над мойкой. Проверьте, не мешает ли смеситель при открывании.'],['Кабинет','Графитовая рама рядом с тёмной мебелью. Оставьте место между створкой и монитором.'],['Гостиная','Широкое окно с отделкой под дуб. Сравните оттенок рамы с полом при дневном свете.']];
const $w=q('#wide'),$h=q('#high'),qty=q('#qty'),total=q('#total'),mount=q('#mount'),request=q('#request'),draft=q('#draft'),show=q('#show'),copy=q('#copy'),motion=q('#casement'),mock=q('#mock'),model=q('#windowmodel'),dimensions=q('#dimensions'),mobile=q('#mobileModel');
const prefers=matchMedia('(prefers-reduced-motion: reduce)');const currency=n=>n.toLocaleString('ru-RU')+' ₽';
let idx=1,fin=0,count=1,opened=false,night=false,rev=0,latest=null,wasTotal=null,anim=null,drawn=null;
function estimate(i,c,w,h,qty,install){
 const m=layouts[i];if(!m||!finishes[c]||![w,h,qty].every(Number.isInteger)||w<m.min||w>m.max||h<600||h>2300||qty<1||qty>9)return null;
 const unit=Math.round(w*h*m.base*finishes[c].factor/(m.w*1400*10000))*100;
 return {unit,product:unit*qty,install:install?3500*qty:0,total:(unit+(install?3500:0))*qty};
}
const f3=n=>Number(n.toFixed(2));const R=(x,y,w,h,fill,stroke='',extra='')=>'<rect x="'+f3(x)+'" y="'+f3(y)+'" width="'+Math.max(0,f3(w))+'" height="'+Math.max(0,f3(h))+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'"':'')+' '+extra+'/>';
function panel(x,y,w,h,c,n,open,evening){
 const m=finishes[c],b=Math.min(14,w/5,h/5),gap=Math.max(2,b*.18),paneW=(w-2*b-gap*(n-1))/n,paneH=h-2*b;
 const glass=evening?'#a2abb9':'#c3d0c8',lit=evening?'#d2d8dc':'#e2eae0';let s='';
 s+=R(x+5,y+7,w,h,'#222720','', 'opacity=".14"');
 s+=R(x,y,w,h,m.frame,m.outline,'stroke-width="1.5"')+R(x+3,y+3,w-6,h-6,m.frame,m.inner,'stroke-width="2"');
 if(c===2){for(let a=4;a<Math.min(b,11);a+=3)s+=R(x+a,y+a,w-a*2,h-a*2,'none','#9d7249','stroke-opacity=".37"')}
 for(let i=0;i<n;i++){
  const X=x+b+i*(paneW+gap),Y=y+b,sw=Math.min(9,paneW/5,paneH/5);
  const inner=R(X,Y,paneW,paneH,m.frame,m.outline,'stroke-width="1"')+R(X+2,Y+2,paneW-4,paneH-4,m.frame,m.inner,'stroke-width="1.6"');
  s+=inner+R(X+sw,Y+sw,paneW-2*sw,paneH-2*sw,'#424842','', 'opacity=".9"')+R(X+sw+2,Y+sw+2,paneW-2*sw-4,paneH-2*sw-4,glass,'none');
  const X0=X+sw+2,Y0=Y+sw+2,gw=Math.max(0,paneW-2*sw-4),gh=Math.max(0,paneH-2*sw-4);
  s+='<path d="M'+f3(X0)+' '+f3(Y0)+'H'+f3(X0+gw)+'L'+f3(X0+gw)+' '+f3(Y0+gh*.24)+'L'+f3(X0)+' '+f3(Y0+gh*.82)+'Z" fill="'+lit+'" opacity=".57"/>';
  if(i===n-1&&open>0){
   let inset=Math.min(paneW*.48,Math.max(10,paneW*.54)*open),endX=X+paneW-inset,yp=Y-paneH*.055*open,yb=Y+paneH+paneH*.055*open;
   const p='M'+f3(X)+' '+f3(Y)+'L'+f3(endX)+' '+f3(yp)+'V'+f3(yb)+'L'+f3(X)+' '+f3(Y+paneH)+'Z'; 
   s+='<path d="'+p+'" fill="'+m.inner+'" stroke="'+m.outline+'" stroke-width="2.1"/>';
   let iX=X+sw,edge=endX-sw,top=yp+sw,bottom=yb-sw; 
   s+='<path d="M'+f3(iX)+' '+f3(Y+sw)+'L'+f3(edge)+' '+f3(top)+'V'+f3(bottom)+'L'+f3(iX)+' '+f3(Y+paneH-sw)+'Z" fill="'+glass+'" stroke="#626c65" stroke-width="1.1"/>';
   s+=R(endX-sw*.7,Y+paneH*.46,2.8,Math.min(19,paneH*.12),'#a39b87','#635e4f','rx=".5"');
  }else if(i===n-1){
   s+=R(X+paneW-sw*.95,Y+paneH*.46,2.8,Math.min(19,paneH*.12),'#aaa28d','#676150','rx=".6"');
  }
 }
 s+=R(x-5,y+h+1,w+10,6,m.frame,m.outline,'stroke-width="1"');
 return s;
}
function geometry(w,h){
 const k=Math.min(284/w,289/h),W=w*k,H=h*k;
 return {x:236-W/2,y:205-H/2,W,H}
}
function draw(g,open=0){
 const {x,y,W,H}=g;
 model.innerHTML=panel(x,y,W,H,fin,idx+1,open,night);
 mobile.innerHTML=panel(x,y,W,H,fin,idx+1,open,night);
}
function ruler(g,w,h){
 const {x,y,W,H}=g,X=x+W,Y=y+H,dimx=x-28,dimy=y-24;
 const path='M'+f3(x)+' '+f3(y-4)+'V'+f3(dimy-7)+' M'+f3(X)+' '+f3(y-4)+'V'+f3(dimy-7)+' M'+f3(x)+' '+f3(dimy)+'H'+f3(X)+' M'+f3(x-4)+' '+f3(dimy+4)+'l8 -8 M'+f3(X-4)+' '+f3(dimy+4)+'l8 -8 M'+f3(x-4)+' '+f3(y)+'H'+f3(dimx-7)+' M'+f3(x-4)+' '+f3(Y)+'H'+f3(dimx-7)+' M'+f3(dimx)+' '+f3(y)+'V'+f3(Y)+' M'+f3(dimx-4)+' '+f3(y+4)+'l8 -8 M'+f3(dimx-4)+' '+f3(Y+4)+'l8 -8';
 dimensions.innerHTML='<path d="'+path+'" fill="none" stroke="#8e4b36" stroke-width="1.3"/><text x="'+f3(x+W/2)+'" y="'+f3(dimy-8)+'" fill="#6e3525" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="bold">'+w+' мм</text><text transform="translate('+f3(dimx-9)+' '+f3(y+H/2)+') rotate(-90)" fill="#6e3525" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="bold">'+h+' мм</text>';
}
function animateModel(next,w,h,open=opened?1:0){
 cancelAnimationFrame(anim);
 if(prefers.matches||!drawn){draw(next,open);ruler(next,w,h);drawn={...next,open};return;}
 const start=drawn,stamp=performance.now(),dur=235;
 function frame(now){
  const t=Math.min(1,(now-stamp)/dur),e=1-Math.pow(1-t,3),mix=(a,b)=>a+(b-a)*e,g={};for(const k of ['x','y','W','H'])g[k]=mix(start[k],next[k]);
  const o=mix(start.open,open);draw(g,o);ruler(g,w,h);drawn={...g,open:o};if(t<1)anim=requestAnimationFrame(frame)
 }
 anim=requestAnimationFrame(frame);
}
function setOpen(next){
 opened=next;motion.setAttribute('aria-pressed',String(next));q('#motionLabel').textContent=next?'Закрыть створку':'Открыть створку'
 if(latest)animateModel(geometry(latest.w,latest.h),latest.w,latest.h);
}
function setNight(next){
 night=next;qa('.lightChoice button').forEach((b,i)=>b.setAttribute('aria-pressed',String(Number(next)===i)));mock.classList.toggle('evening',next);
 if(latest)animateModel(geometry(latest.w,latest.h),latest.w,latest.h);
}
function clearDraft(){
 request.hidden=true;show.setAttribute('aria-expanded','false');q('#notice').textContent='';copy.disabled=false;rev++;
}
function render(){
 clearDraft();const m=layouts[idx],f=finishes[fin],w=Number($w.value),h=Number($h.value),calc=estimate(idx,fin,w,h,count,mount.checked);
 qa('#layouts button').forEach((b,i)=>b.setAttribute('aria-pressed',i===idx));qa('#finishes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===fin));qty.textContent=count; q('#minus').disabled=count<=1;q('#plus').disabled=count>=9;
 $w.setAttribute('aria-invalid',String(!$w.checkValidity()));$h.setAttribute('aria-invalid',String(!$h.checkValidity()));q('#hint').textContent='Ширина '+m.min+'–'+m.max+' мм, высота 600–2300 мм.'+(calc?'':' Введите целые числа в этих пределах.');q('#hint').classList.toggle('error',!calc);
 total.textContent=calc?currency(calc.total):'—';q('#mobilePrice').textContent=total.textContent;q('#summary').textContent=m.n+' · '+f.n;q('#mobileSummary').textContent=q('#summary').textContent;
 if(calc&&wasTotal!==null&&calc.total!==wasTotal&&!prefers.matches)total.animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
 wasTotal=calc?.total??null;
 show.disabled=!calc;motion.disabled=!calc;mock.classList.toggle('invalid',!calc);
 q('#breakdown').textContent=calc?count+' шт. на '+currency(calc.product)+(calc.install?' + монтаж '+currency(calc.install):' · Без монтажа'):'Уточните размеры окна';
 q('#sketchnote').textContent=calc?'Размеры в миллиметрах':'Проверьте размеры';
 if(!calc){cancelAnimationFrame(anim);latest=null;model.innerHTML='';dimensions.innerHTML='';mobile.innerHTML='';mock.setAttribute('aria-label','Некорректные размеры окна. Уточните ширину и высоту.');draft.value='';return;}
 latest={w,h};mock.setAttribute('aria-label',m.n+', цвет рамы '+f.n+', '+w+' на '+h+' мм');animateModel(geometry(w,h),w,h);
 draft.value=['Здравствуйте! Хочу уточнить стоимость окон.',m.n+', '+w+' × '+h+' мм.','Цвет рамы — '+f.n.toLowerCase()+'. Количество — '+count+' шт.',calc.install?'С монтажом.':'Без монтажа.','В демо получилось '+currency(calc.total)+'.','Подскажите, сколько будет стоить такой вариант после замера?'].join('\n');
}
function choose(i,preset=false){
 idx=i;$w.min=layouts[i].min;$w.max=layouts[i].max;$w.value=layouts[i].w;
 if(preset){fin=i;$h.value=1400;count=1;mount.checked=true;}
 opened=false;motion.setAttribute('aria-pressed','false');q('#motionLabel').textContent='Открыть створку';render();
}
q('#layouts').innerHTML=layouts.map((m,i)=>'<button type="button" aria-label="'+m.n+'"><span class="mini-window" aria-hidden="true">'+('<i></i>'.repeat(i+1))+'</span>'+m.label+'</button>').join('');
q('#finishes').innerHTML=finishes.map((m,i)=>'<button type="button"><span class="finish-icon '+(i===2?'oak':'')+'" aria-hidden="true" style="--sw:'+m.preview+'"></span>'+m.n+'</button>').join('');
q('#cards').innerHTML=examples.map(([name,desc],i)=>'<article class="sample"><div class="sample-visual"><span class="sample-index">0'+(i+1)+'</span><svg viewBox="0 0 300 230" aria-hidden="true">'+(()=>{const k=Math.min(198/layouts[i].w,169/1400),w=layouts[i].w*k,h=1400*k;return panel(150-w/2,117-h/2,w,h,i,i+1,0,false)})()+'</svg></div><h3>'+name+'</h3><div class="specimen">'+layouts[i].w+' × 1400 мм · '+finishes[i].n+'</div><p>'+desc+'</p><button type="button" aria-label="Выбрать вариант для комнаты '+name+'">Выбрать этот вариант<span aria-hidden="true">↗</span></button></article>').join('');
qa('#layouts button').forEach((b,i)=>b.onclick=()=>{if(i!==idx)choose(i)});
qa('#finishes button').forEach((b,i)=>b.onclick=()=>{if(i!==fin){fin=i;render()}});
function stepper(items){items.forEach((b,i)=>b.addEventListener('keydown',e=>{const n=items.length,keys={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1};if(e.key in keys){e.preventDefault();items[keys[e.key]].focus();items[keys[e.key]].click();}}))}
stepper(qa('#layouts button'));stepper(qa('#finishes button'));stepper(qa('.lightChoice button'));
const jump=(el)=>el.scrollIntoView({block:'start',behavior:prefers.matches?'instant':'smooth'});
qa('#cards button').forEach((b,i)=>b.onclick=()=>{choose(i,true);jump(q('#calc'));const b=q('#layouts button[aria-pressed=true]');b.focus({preventScroll:true});if(matchMedia('(max-width:820px)').matches)requestAnimationFrame(()=>b.scrollIntoView({block:'center',behavior:prefers.matches?'instant':'smooth'}));});
q('#reset').onclick=()=>{choose(1,true);fin=0;render();setNight(false)};
q('#plus').onclick=()=>{count=Math.min(9,count+1);render()};
q('#minus').onclick=()=>{count=Math.max(1,count-1);render()};
$w.oninput=$h.oninput=mount.onchange=render;
motion.onclick=()=>setOpen(!opened);
qa('[data-sky]').forEach((b,i)=>b.onclick=()=>setNight(i===1));
q('#toSketch').onclick=()=>{motion.focus({preventScroll:true});jump(q('.bench'))};
q('#spec').onsubmit=e=>{e.preventDefault();if(show.disabled||!draft.value)return;request.hidden=false;show.setAttribute('aria-expanded','true');draft.focus({preventScroll:true});jump(request)};
q('#edit').onclick=()=>{clearDraft();$w.focus({preventScroll:true});$w.scrollIntoView({block:'center',behavior:prefers.matches?'instant':'smooth'})};
copy.onclick=async()=>{if(copy.disabled||request.hidden)return;const r=rev;copy.disabled=true;try{await navigator.clipboard.writeText(draft.value);if(r===rev)q('#notice').textContent='Текст скопирован. Ничего не отправлено.'}catch{if(r===rev){draft.focus();draft.select();q('#notice').textContent='Текст выделен. Скопируйте его через меню устройства или Ctrl+C.'}}finally{if(r===rev)copy.disabled=false}};
qa('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{const target=document.getElementById(a.hash.slice(1));if(target)target.tabIndex=-1;}));
prefers.addEventListener('change',()=>{if(latest){cancelAnimationFrame(anim);animateModel(geometry(latest.w,latest.h),latest.w,latest.h)}});
render();
