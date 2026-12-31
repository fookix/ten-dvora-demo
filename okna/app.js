'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),root=document.documentElement;
const layouts=[
 {n:'Одна створка',label:'Одна',w:800,min:500,max:1100,base:11900},
 {n:'Две створки',label:'Две',w:1400,min:1000,max:1900,base:18500},
 {n:'Три створки',label:'Три',w:2100,min:1500,max:2700,base:26700}
];
const finishes=[{n:'Белый',factor:100,frame:'#e6e4d8',outline:'#8d8c7e',inner:'#fcfbef',preview:'#e8e6dd'},{n:'Графит',factor:112,frame:'#555b57',outline:'#323936',inner:'#757b75',preview:'#575d58'},{n:'Дуб',factor:118,frame:'#ba8c5d',outline:'#6b4c2e',inner:'#cb9d6e',preview:'#bb8b5c'}];
const examples=[['Кухня','Для узкого проёма над мойкой. Проверьте, не мешает ли смеситель при открывании.'],['Кабинет','Графитовая рама рядом с тёмной мебелью. Оставьте место между створкой и монитором.'],['Гостиная','Широкое окно с отделкой под дуб. Сравните оттенок рамы с полом при дневном свете.']];
const $w=q('#wide'),$h=q('#high'),qty=q('#qty'),total=q('#total'),mount=q('#mount'),request=q('#request'),draft=q('#draft'),show=q('#show'),copy=q('#copy'),motion=q('#casement'),mock=q('#mock'),model=q('#windowmodel'),dimensions=q('#dimensions'),picture=q('#windowPicture');
const prefers=matchMedia('(prefers-reduced-motion: reduce)');const currency=n=>n.toLocaleString('ru-RU')+' ₽';
let pinned=null, idx=1,fin=0,count=1,opened=false,night=false,rev=0,latest=null,wasTotal=null,anim=null,drawn=null;
function estimate(i,c,w,h,qty,install){
 const m=layouts[i];if(!m||!finishes[c]||![w,h,qty].every(Number.isInteger)||w<m.min||w>m.max||h<600||h>2300||qty<1||qty>9)return null;
 const unit=Math.round(w*h*m.base*finishes[c].factor/(m.w*1400*10000))*100;
 return {unit,product:unit*qty,install:install?3500*qty:0,total:(unit+(install?3500:0))*qty};
}
const f3=n=>Number(n.toFixed(2));const R=(x,y,w,h,fill,stroke='',extra='')=>'<rect x="'+f3(x)+'" y="'+f3(y)+'" width="'+Math.max(0,f3(w))+'" height="'+Math.max(0,f3(h))+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'"':'')+' '+extra+'/>';
const P=(d,fill,stroke='',extra='')=>'<path d="'+d+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'"':'')+' '+extra+'/>';
function view(evening){
 const sky=evening?'url(#evensky)':'url(#sky)',town=evening?'#9a9796':'#c7c2a5',wood=evening?'#445451':'#687f58',leaf=evening?'#58695c':'#7b9b62';let s=R(0,0,3200,2700,sky);
 s+=P('M0 1530Q430 1260 830 1510T1530 1430T2420 1450T3200 1290V2700H0Z',evening?'#7d8886':'#a1b6a5');
 // A continuous distant neighbourhood remains in the same place behind every window.
 for(const [x,y,w,h] of [[90,1470,300,330],[520,1370,490,570],[1160,1500,260,360],[2850,1370,210,420]]){
   s+=R(x,y,w,h,town)+P('M'+x+' '+y+'l'+(w*.5)+' -110 '+(w*.5)+' 110Z',evening?'#6f6a69':'#a18d72');
   for(let a=x+37;a<x+w-47;a+=102)for(let b=y+55;b<y+h-65;b+=116)s+=R(a,b,46,72,evening?'#e4c5a1':'#8b978b')
 }
 const bx=1860,by=1220,bw=975,bh=825;
 s+=P('M'+bx+' '+by+'l180 -89 975 0 -180 89Z',evening?'#aa8d83':'#c5a68c')+R(bx,by,bw,bh,evening?'#b19b8d':'#c9ac87')+P('M2835 1220l180 -89v824l-180 90Z',evening?'#827872':'#9e825e');
 s+=R(bx,by+bh-61,bw,61,evening?'#82776a':'#aa987e');
 for(let row=0;row<5;row++)for(let col=0;col<5;col++){const x=bx+55+col*177,y=by+48+row*141;const win=evening&&((row+col*2)%4===0)?'#f5d496':evening?'#747f87':'#9aa9aa';
  s+=R(x-8,y-9,113,110,evening?'#888174':'#b29370')+R(x,y,98,91,win)+P('M'+(x+49)+' '+y+'v91M'+x+' '+(y+54)+'h98','none',evening?'#c7bdad':'#e2ded2','stroke-width="6"')+R(x-10,y+92,118,9,evening?'#756d61':'#ddd0ae');
 }
 for(let row=0;row<5;row++){const y=by+34+row*142;s+=P('M2835 '+y+'l180 -89','none',evening?'#9d8d83':'#c3a07b','stroke-width="4"')}
 s+=P('M0 2050Q600 1990 1290 2110T3200 2050V2700H0Z',evening?'#566759':'#82906b');
 s+=P('M0 2360Q950 2150 1850 2410T3200 2260V2700H0Z',evening?'#626b66':'#b4a88d');
 let rand=79;const rng=()=>((rand=rand*48271%2147483647)/2147483647);
 function tree(x,y,sc){
  let t='<g transform="translate('+x+' '+y+') scale('+sc+')">';
  t+=P('M-15 0L-3 -610 16 -660 9 -435 42 0Z',evening?'#69685f':'#776e52');
  t+=P('M2 -350L-120 -505M8 -390L123 -610M-4 -500L-110 -680M4 -570L60 -710','none',evening?'#68695d':'#74654b','stroke-width="20" stroke-linecap="round"');
  const clouds=[[-130,-620,130,190],[36,-740,140,190],[147,-555,130,175],[-60,-440,165,150],[43,-520,170,205],[-17,-795,111,140],[-170,-430,95,115]];
  clouds.forEach(([cx,cy,rx,ry],i)=>{t+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+(i%3===0?wood:leaf)+'"/>';
    for(let k=0;k<25;k++){const angle=rng()*Math.PI*2,r=Math.sqrt(rng()),px=cx+Math.cos(angle)*rx*r,py=cy+Math.sin(angle)*ry*r; t+='<ellipse cx="'+f3(px)+'" cy="'+f3(py)+'" rx="'+f3(12+rng()*24)+'" ry="'+f3(7+rng()*15)+'" transform="rotate(-28 '+f3(px)+' '+f3(py)+')" fill="'+(k%3===0?(evening?'#71806d':'#9eb786'):wood)+'" opacity=".52"/>'}
  });return t+'</g>';
 }
 s+=tree(730,2350,1.1)+tree(1200,2430,.84)+tree(260,2360,.85)+tree(2820,2440,.83);
 return s
}
function panel(x,y,w,h,c,n,open,evening){
 const m=finishes[c],b=70,gap=8,paneW=(w-2*b-gap*(n-1))/n,paneH=h-2*b,sw=50;let s='';
 const world=evening?'#worldEvening':'#worldDay';
 // Shading of the surrounding plaster remains an illustration; the outline itself is in mm.
 s+=R(x-38,y-38,w+76,h+76,'#a69783','none','rx="3"')+R(x-26,y-24,w+52,h+54,'url(#revealfill)','#a0907d','stroke-width="4"');
 s+=R(x,y,w,h,m.frame,m.outline,'stroke-width="4" filter="url(#shadow)"')+R(x+17,y+17,w-34,h-34,'none',m.inner,'stroke-width="10"')+R(x+31,y+31,w-62,h-62,'none',m.outline,'stroke-width="3" opacity=".4"');
 // Real pane widths proportional to a fixed 1-mm SVG coordinate unit.
 for(let i=0;i<n;i++){
  const X=x+b+i*(paneW+gap),Y=y+b,gx=X+sw,gy=Y+sw,gw=paneW-2*sw,gh=paneH-2*sw,id='gl'+i;
  const gloss='M'+f3(gx)+' '+f3(gy)+'H'+f3(gx+gw)+'L'+f3(gx+gw)+' '+f3(gy+gh*.23)+'L'+f3(gx)+' '+f3(gy+gh*.78)+'Z';
  const isOpen=i===n-1&&open>.001;
  if(!isOpen){
   s+=R(X,Y,paneW,paneH,m.frame,m.outline,'stroke-width="5"')+R(X+12,Y+12,paneW-24,paneH-24,'none',m.inner,'stroke-width="7"')+R(gx-7,gy-7,gw+14,gh+14,'#44504b',m.outline,'stroke-width="3"');
   s+='<clipPath id="'+id+'">'+R(gx,gy,gw,gh,'white')+'</clipPath><use href="'+world+'" clip-path="url(#'+id+')"/>'+R(gx,gy,gw,gh,'url(#glassglare)')+P(gloss,'#f7fff4','','opacity=".25"');
   s+=R(gx+5,gy+5,gw-10,gh-10,'none','#4e665d','stroke-width="3" opacity=".3"');
   if(c===2){for(let q=1;q<6;q++)s+=R(X+q*6,Y+q*6,paneW-q*12,paneH-q*12,'none','#795535','stroke-width="2" stroke-opacity=".27"')}
  }else{
   s+=R(X,Y,paneW,paneH,m.outline,m.outline,'stroke-width="5"')+'<clipPath id="'+id+'">'+R(X+10,Y+10,paneW-20,paneH-20,'white')+'</clipPath><use href="'+world+'" clip-path="url(#'+id+')"/>';
  }
  if(i===n-1){
   const hingeX=X,shut=X+paneW,endX=shut-open*paneW*.58,yp=Y-open*paneH*.09,yb=Y+paneH+open*paneH*.09;
   if(open>.001){
    const outer='M'+f3(X)+' '+Y+'L'+f3(endX)+' '+f3(yp)+'L'+f3(endX)+' '+f3(yb)+'L'+f3(X)+' '+f3(Y+paneH)+'Z';
    const edge=endX-30,id2='open-glass';const gpath='M'+f3(X+32)+' '+f3(Y+43)+'L'+f3(edge)+' '+f3(yp+42)+'L'+f3(edge)+' '+f3(yb-42)+'L'+f3(X+32)+' '+f3(Y+paneH-43)+'Z';
    s+=P(outer,m.frame,m.outline,'stroke-width="6" filter="url(#shadow)"')+P('M'+f3(X+8)+' '+f3(Y+8)+'L'+f3(endX-9)+' '+f3(yp+9)+'V'+f3(yb-9)+'L'+f3(X+8)+' '+f3(Y+paneH-8), 'none',m.inner,'stroke-width="6"');
    s+='<clipPath id="'+id2+'">'+P(gpath,'white')+'</clipPath><use href="'+world+'" clip-path="url(#'+id2+')" opacity=".94"/>'+P(gpath,'url(#glassglare)','#3c4b43','stroke-width="5"')+R(edge+7,Y+paneH*.46,12,Math.min(96,paneH*.12),m.inner,m.outline,'stroke-width="3" rx="3"');
   }else{s+=R(X+paneW-44,Y+paneH*.46,15,Math.min(101,paneH*.13),m.inner,m.outline,'stroke-width="3" rx="4"')}
  }
 }
 const sillY=y+h+10;s+=P('M'+f3(x-24)+' '+f3(sillY)+'h'+f3(w+48)+'l40 32h-'+f3(w+128)+'Z','url(#sill)','#8e7e65','stroke-width="4"')+R(x-64,sillY+31,w+128,18,'#acc0ad','none','opacity=".15"');
 return s
}
function geometry(w,h){return{x:1600-w/2,y:1330-h/2,W:w,H:h}}
function draw(g,open=0){const {x,y,W,H}=g;model.innerHTML=panel(x,y,W,H,fin,idx+1,open,night)}
function txt(x,y,t,extra=''){return '<text x="'+f3(x)+'" y="'+f3(y)+'" font-family="Arial,sans-serif" font-size="96" font-weight="700" fill="#30463a" '+extra+'>'+t+'</text>'}
function ruler(g,w,h){
 const {x,y,W,H}=g,X=x+W,Y=y+H,dimx=x-80,dimy=y-82,stroke='#526551';
 const d='M'+x+' '+(y-30)+'V'+(dimy-15)+'M'+X+' '+(y-30)+'V'+(dimy-15)+'M'+x+' '+dimy+'H'+X+'M'+(x-15)+' '+(dimy+15)+'l30 -30M'+(X-15)+' '+(dimy+15)+'l30 -30M'+(x-30)+' '+y+'H'+(dimx-15)+'M'+(x-30)+' '+Y+'H'+(dimx-15)+'M'+dimx+' '+y+'V'+Y+'M'+(dimx-15)+' '+(y+15)+'l30 -30M'+(dimx-15)+' '+(Y+15)+'l30 -30';
 dimensions.innerHTML=P(d,'none',stroke,'stroke-width="5"')+txt(x+W/2,dimy-19,Math.round(W)+' мм','text-anchor="middle"')+'<g transform="translate('+f3(dimx-19)+' '+f3(y+H/2)+') rotate(-90)">'+txt(0,0,Math.round(H)+' мм','text-anchor="middle"')+'</g>';
}
q('#drawing defs').insertAdjacentHTML('beforeend','<g id="worldDay">'+view(false)+'</g><g id="worldEvening">'+view(true)+'</g>');
q('#reference').innerHTML=R(88,2477,500,22,'#425a47')+R(588,2477,500,22,'#ede2cb','#425a47','stroke-width="3"')+P('M88 2462v44M588 2462v44M1088 2462v44','none','#425a47','stroke-width="5"')+txt(88,2448,'0','text-anchor="middle"')+txt(588,2448,'500','text-anchor="middle"')+txt(1088,2448,'1000 мм','text-anchor="middle"');
function drawPin(calc){
 const btn=q('#pin'),note=q('#pintext');btn.setAttribute('aria-pressed',String(!!pinned));btn.disabled=!calc&&!pinned;
 if(!pinned){q('#pinnedmodel').innerHTML='';btn.textContent='Закрепить вариант';note.textContent='Пунктир покажет сохранённую раму при изменении параметров.';return;}
 btn.textContent='Убрать сравнение';
 const g=geometry(pinned.w,pinned.h),{x,y,W,H}=g,b=70, gap=8, cell=(W-2*b-gap*pinned.idx)/ (pinned.idx+1);
 let marks='';for(let i=1;i<=pinned.idx;i++){const xx=x+b+i*cell+(i-.5)*gap;marks+='M'+f3(xx)+' '+(y+b)+'V'+(y+H-b)}
 q('#pinnedmodel').innerHTML=calc?R(x,y,W,H,'none','#8b361e','stroke-dasharray="28 21" stroke-width="11"')+P(marks,'none','#8b361e','stroke-width="10" stroke-dasharray="20 18"'):'';
 const diff=calc?calc.total-pinned.total:null;
 note.textContent='Закреплено: '+pinned.w+' × '+pinned.h+' мм, '+layouts[pinned.idx].n.toLowerCase()+', '+finishes[pinned.fin].n.toLowerCase()+', '+pinned.count+' шт. '+(pinned.install?'с монтажом':'без монтажа')+' · '+currency(pinned.total)+(diff===null?'':diff===0?' · цена та же':' · сейчас '+(diff>0?'дороже на ':'дешевле на ')+currency(Math.abs(diff)));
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
function render(keepLayoutNote=false){
 if(keepLayoutNote!==true)q('#layoutnote').textContent='При смене числа створок ширина сохранится, если подходит к выбранному типу.';
 clearDraft();const m=layouts[idx],f=finishes[fin],w=Number($w.value),h=Number($h.value),calc=estimate(idx,fin,w,h,count,mount.checked);
 qa('#layouts button').forEach((b,i)=>b.setAttribute('aria-pressed',i===idx));qa('#finishes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===fin));qty.textContent=count; q('#minus').disabled=count<=1;q('#plus').disabled=count>=9;
 $w.setAttribute('aria-invalid',String(!$w.checkValidity()));$h.setAttribute('aria-invalid',String(!$h.checkValidity()));q('#hint').textContent='Ширина '+m.min+'–'+m.max+' мм, высота 600–2300 мм.'+(calc?'':' Введите целые числа в этих пределах.');q('#hint').classList.toggle('error',!calc);
 total.textContent=calc?currency(calc.total):'—';q('#mobilePrice').textContent=total.textContent;q('#summary').textContent=m.n+' · '+f.n;
 if(calc&&wasTotal!==null&&calc.total!==wasTotal&&!prefers.matches)total.animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
 wasTotal=calc?.total??null;
 show.disabled=!calc;motion.disabled=!calc;mock.classList.toggle('invalid',!calc);
 drawPin(calc);q('#breakdown').textContent=calc?count+' шт. на '+currency(calc.product)+(calc.install?' + монтаж '+currency(calc.install):' · Без монтажа'):'Уточните размеры окна';
 q('#sketchnote').textContent=calc?'Размеры в миллиметрах':'Проверьте размеры';
 if(!calc){cancelAnimationFrame(anim);latest=null;model.innerHTML='';dimensions.innerHTML='';picture.setAttribute('aria-label','Некорректные размеры окна. Уточните ширину и высоту.');draft.value='';return;}
 latest={w,h};picture.setAttribute('aria-label',m.n+', цвет рамы '+f.n+', '+w+' на '+h+' мм');animateModel(geometry(w,h),w,h);
 draft.value=['Здравствуйте! Хочу уточнить стоимость окон.',m.n+', '+w+' × '+h+' мм.','Цвет рамы — '+f.n.toLowerCase()+'. Количество — '+count+' шт.',calc.install?'С монтажом.':'Без монтажа.','В демо получилось '+currency(calc.total)+'.','Подскажите, сколько будет стоить такой вариант после замера?'].join('\n');
}
function choose(i,preset=false){
 const prev=Number($w.value),m=layouts[i];idx=i;$w.min=m.min;$w.max=m.max;const compatible=Number.isInteger(prev)&&prev>=m.min&&prev<=m.max;$w.value=preset||!compatible?m.w:prev;
 q('#layoutnote').textContent=preset?'Возвращены исходные размеры и цвет.':compatible?'Ширина '+prev+' мм сохранена. Можно сравнить створки в том же проёме.':'Для этого типа ширина изменена на '+m.w+' мм (допустимо '+m.min+'–'+m.max+').';
 if(preset){fin=i;$h.value=1400;count=1;mount.checked=true;}
 opened=false;motion.setAttribute('aria-pressed','false');q('#motionLabel').textContent='Открыть створку';render(true);
}
q('#layouts').innerHTML=layouts.map((m,i)=>'<button type="button" aria-label="'+m.n+'"><span class="mini-window" aria-hidden="true">'+('<i></i>'.repeat(i+1))+'</span>'+m.label+'</button>').join('');
q('#finishes').innerHTML=finishes.map((m,i)=>'<button type="button"><span class="finish-icon '+(i===2?'oak':'')+'" aria-hidden="true" style="--sw:'+m.preview+'"></span>'+m.n+'</button>').join('');
qa('#layouts button').forEach((b,i)=>b.onclick=()=>{if(i!==idx)choose(i)});
qa('#finishes button').forEach((b,i)=>b.onclick=()=>{if(i!==fin){fin=i;render()}});
function stepper(items){items.forEach((b,i)=>b.addEventListener('keydown',e=>{const n=items.length,keys={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1};if(e.key in keys){e.preventDefault();items[keys[e.key]].focus();items[keys[e.key]].click();}}))}
stepper(qa('#layouts button'));stepper(qa('#finishes button'));stepper(qa('.lightChoice button'));
const jump=(el)=>el.scrollIntoView({block:'start',behavior:prefers.matches?'instant':'smooth'});
q('#reset').onclick=()=>{pinned=null;choose(1,true);fin=0;render();setNight(false)};
q('#pin').onclick=()=>{const w=Number($w.value),h=Number($h.value),calc=estimate(idx,fin,w,h,count,mount.checked);if(pinned)pinned=null;else if(calc)pinned={w,h,idx,fin,count,install:mount.checked,total:calc.total};drawPin(calc);};
q('#plus').onclick=()=>{count=Math.min(9,count+1);render()};
q('#minus').onclick=()=>{count=Math.max(1,count-1);render()};
$w.oninput=$h.oninput=mount.onchange=render;
motion.onclick=()=>setOpen(!opened);
qa('[data-sky]').forEach((b,i)=>b.onclick=()=>setNight(i===1));
q('#spec').onsubmit=e=>{e.preventDefault();if(show.disabled||!draft.value)return;request.hidden=false;show.setAttribute('aria-expanded','true');draft.focus({preventScroll:true});jump(request)};
q('#edit').onclick=()=>{clearDraft();$w.focus({preventScroll:true});$w.scrollIntoView({block:'center',behavior:prefers.matches?'instant':'smooth'})};
copy.onclick=async()=>{if(copy.disabled||request.hidden)return;const r=rev;copy.disabled=true;try{await navigator.clipboard.writeText(draft.value);if(r===rev)q('#notice').textContent='Текст скопирован. Ничего не отправлено.'}catch{if(r===rev){draft.focus();draft.select();q('#notice').textContent='Текст выделен. Скопируйте его через меню устройства или Ctrl+C.'}}finally{if(r===rev)copy.disabled=false}};
qa('.artlink').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();picture.focus({preventScroll:true});picture.scrollIntoView({block:'center',behavior:prefers.matches?'instant':'smooth'})}));
qa('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{const target=document.getElementById(a.hash.slice(1));if(target)target.tabIndex=-1;}));
prefers.addEventListener('change',()=>{if(latest){cancelAnimationFrame(anim);animateModel(geometry(latest.w,latest.h),latest.w,latest.h)}});
render();
