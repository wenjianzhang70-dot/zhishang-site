(() => {
 const $ = id => document.getElementById(id);
 const zh = document.documentElement.lang.startsWith('zh');
 const t = (a,b) => zh ? a : b;
 if ($('faces')) {
   const face=$('faces'), mark=$('mark'), note=$('brief'), state=$('copy-state');
   const selected = el => el.selectedOptions[0].text;
   function update() {
     document.querySelectorAll('[data-face]').forEach(el=>el.hidden=el.dataset.face!==face.value);
     note.value = [t('粘接面','Joint')+' · '+selected(face),t('剥开后','Observation')+' · '+selected(mark),
       t('胶号 ____　纸批 ____　开胶位置 ____','Adhesive ____   Board batch ____   Location ____'),
       t('压合后多久开胶 ____　储存条件 ____','Time to opening ____   Storage conditions ____')].join('\n');
     state.textContent='';
   }
   for (const el of [face,mark]) el.addEventListener('change',update);
   update();
   document.querySelector('.generated').hidden=false;
   $('copy-note').hidden=false;
   $('copy-note').addEventListener('click',async()=>{
     try {
       await navigator.clipboard.writeText(note.value);
       state.textContent=t('已复制','Copied');
     } catch {
       note.focus();note.select();
       state.textContent=t('记录已选中，请手动复制。','Note selected. Copy it manually.');
     }
   });
   note.addEventListener('input',()=>state.textContent='');
 }
 if ($('timer')) {
   const fields=['line','gap','hold'].map($);
   const display=n=>n===0?'0.00 s':n<0.005?'< 0.005 s':n>1e6?n.toExponential(2)+' s':n.toFixed(2)+' s';
   function updateTime() {
     const [v,d,l]=fields.map(el=>el.valueAsNumber);
     const a=d*0.06/v, b=l*0.06/v;
     const ok=Number.isFinite(v)&&v>0&&d>=0&&l>=0&&Number.isFinite(a+b);
     $('wait').textContent=ok?display(a):'—';
     $('pressed').textContent=ok?display(b):'—';
     $('invalid').textContent=ok?'':t('请填完整。线速必须大于零，距离和长度不能为负。','Enter a positive speed and two non-negative distances.');
     const bar=document.querySelector('.clock-band');
     bar.hidden=!ok||a+b===0;
     bar.firstElementChild.style.width=ok&&a+b>0?(a/(a+b)*100)+'%':'0%';
   }
   fields.forEach(el=>el.addEventListener('input',updateTime));
   $('reset-demo').hidden=false;
   $('reset-demo').addEventListener('click',()=>{fields.forEach(el=>el.value=el.defaultValue);updateTime()});
   updateTime();
 }
})();
