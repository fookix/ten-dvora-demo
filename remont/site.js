'use strict';
(function(){
 const $=id=>document.getElementById(id);
 const buttons=[...document.querySelectorAll('.symptom')],plate=$('plate'),copy=$('copyTip'),phone=$('phone'),info=$('callInfo');
 const cases=[
  {title:'Откуда тянет?',tip:'При закрытом окне определите, где чувствуется холодный воздух. Уточните, дует между створкой и рамой или из-под подоконника. Причины могут быть разными.',say:'При закрытом окне чувствую сквозняк. Можно проверить прижим створки и состояние уплотнителя?',detail:'Стык створки и рамы',desc:'Одна из возможных зон сквозняка',label:'Сквозняк'},
  {title:'Когда ручка заедает?',tip:'Не поворачивайте ручку с усилием. Вспомните, в какой момент она останавливается и плотно ли створка прилегает к раме.',say:'Ручка не поворачивается до конца при закрывании окна. Можно проверить фурнитуру?',detail:'Оконная ручка',desc:'Важно, в каком положении она останавливается',label:'Ручка'},
  {title:'Где створка задевает?',tip:'Посмотрите, в каком месте видны потёртости. Мастеру пригодится фото следа на раме. Не пытайтесь приподнять тяжёлую створку самостоятельно.',say:'При закрывании нижний угол створки задевает раму. Можно ли проверить, нужна ли регулировка?',detail:'Нижний угол створки',desc:'Пример места, где могут появиться потёртости',label:'Створка'}
 ];
 let mode=0,revision=0;
 function set(i){
   if(i===mode)return;mode=i;revision++;
   const c=cases[i],n=String(i+1).padStart(2,'0');
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
   plate.dataset.mode=String(i);
   $('sheet-num').textContent=n+' из 03';$('detail-num').textContent=n;$('detail-title').textContent=c.detail;$('detail-desc').textContent=c.desc;
   $('problemTitle').textContent=c.title;$('tip').textContent=c.tip;$('speak').textContent=c.say;$('slip-case').textContent=n+' — '+c.label;
   copy.disabled=false;copy.classList.remove('done');$('copyStatus').textContent='';
   const selection=window.getSelection();if(selection?.anchorNode&&$('speak').contains(selection.anchorNode))selection.removeAllRanges();
   info.hidden=true;phone.setAttribute('aria-expanded','false');
 }
 buttons.forEach((btn,i)=>btn.addEventListener('click',()=>set(i)));
 phone.addEventListener('click',()=>{info.hidden=!info.hidden;phone.setAttribute('aria-expanded',String(!info.hidden));if(!info.hidden)info.scrollIntoView({block:'nearest',behavior:'instant'})});
 copy.addEventListener('click',async()=>{
   if(copy.disabled)return;copy.disabled=true;
   const v=revision,text=$('speak').textContent;
   try{
     await navigator.clipboard.writeText(text);
     if(v!==revision)return;
     copy.classList.add('done');$('copyStatus').textContent='Текст скопирован.';
   }catch(e){
     if(v!==revision)return;
     const range=document.createRange();range.selectNodeContents($('speak'));let selection=window.getSelection();
     if(selection){selection.removeAllRanges();selection.addRange(range)}
     $('copyStatus').textContent='Текст выделен. Скопируйте его через меню или Ctrl+C.';
   }finally{if(v===revision)copy.disabled=false}
 });
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
   const to=$(a.hash.slice(1));if(!to)return;e.preventDefault();
   const focus=a.hash==='#symptoms'?buttons[mode]:a.hash==='#petlya'?$('headline'):a.hash==='#message'?$('msg-title'):a.hash==='#visit'?$('visit-title'):null;
   if(focus){if(focus.tagName!=='BUTTON')focus.tabIndex=-1;focus.focus({preventScroll:true})}
   to.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
 }));
})();
