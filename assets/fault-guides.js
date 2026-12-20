(()=>{
 'use strict';
 const page=document.querySelector('.fnotes');
 if(!page)return;
 const tr=(zh,en)=>document.documentElement.lang.startsWith('zh')?zh:en;
 const cases=[...page.querySelectorAll('.f-case')], links=[...page.querySelectorAll('.f-images a')];
 const report=page.querySelector('.f-report'), status=report.querySelector('span'), fallback=report.querySelector('textarea');
 let chosen=0, result='';
 function reset(){fallback.hidden=true;fallback.value='';status.textContent=''}
 function show(i){
  reset();chosen=i;
  cases.forEach((node,j)=>{node.hidden=j!==i;links[j].setAttribute('aria-current',String(j===i))});
 }
 const fromHash=()=>show(Math.max(0,cases.findIndex(x=>'#'+x.id===location.hash)));
 fromHash();
 links.forEach((el,i)=>el.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();show(i);
  try{history.replaceState(null,'',el.hash)}catch{}
  if(cases[i].getBoundingClientRect().top>innerHeight-120)el.closest('.f-images').scrollIntoView({block:'center'});
 }));
 window.addEventListener('hashchange',fromHash);
 const calc=page.querySelector('.f-calc');
 if(calc){
  const inputs=[...calc.querySelectorAll('input')],out=calc.querySelector('output');
  const fmt=n=>Number(n.toFixed(3)).toString();
  function update(){
   result='';
   const x=inputs.map(i=>i.valueAsNumber);
   if(x.some(v=>!Number.isFinite(v))){
    out.textContent=tr('填完所有数字后显示结果。','Complete all fields to see the result.');return;
   }
   if(x.length===2){
    const [c,w]=x;
    if(c<0||w<=0){out.textContent=tr('中心距不能为负，宽度须大于零。','Enter a nonnegative distance and a positive width.');return}
    const m=c-w/2;
    const margin=Math.abs(m)<0.0005?tr('接近纸边，直接复测','At or near the edge. Measure directly.'):
     (m<0?tr('约越界 ','Approximate overrun '):tr('约留边 ','Approximate clearance '))+fmt(Math.abs(m))+' mm';
    out.textContent=margin;
    result=tr('中心距 / 全宽 ','Center / width ')+c+' / '+w+' mm · '+margin;
   }else{
    if(x.some((v,i)=>!Number.isSafeInteger(v)||v<0||(i%2===1&&(v===0||x[i-1]>v)))){
     out.textContent=tr('请填非负整数，总数须大于零，开箱数不能超过总数。','Use whole numbers. Total must be positive and at least the open count.');return;
    }
    result=[0,2,4].map(i=>'ABC'[i/2]+' '+x[i]+'/'+x[i+1]+' ('+(100*x[i]/x[i+1]).toFixed(1)+'%)').join('  ·  ');
    const hint=x[0]>0?tr('先复核入库前封口。','Recheck the initial seal first.'):x[2]>0?tr('常温也有开箱，先排查共同原因。','Ambient failures warrant a shared-cause check.'):x[4]>0?tr('仅冷库组出现开箱，复核裂纹和搬运差异。','Only C failed. Compare cracks and handling.'):tr('留样暂未复现。','No failures observed in these samples.');
    out.textContent=result+' — '+hint;
   }
  }
  calc.hidden=false;calc.addEventListener('input',update);update();
 }
 report.hidden=false;page.addEventListener('input',reset);
 report.querySelector('button').addEventListener('click',async()=>{
  const items=[page.querySelector('h1').textContent,cases[chosen].querySelector('h3').textContent,result];
  report.querySelectorAll('input').forEach(i=>{if(i.value.trim())items.push(i.closest('label').textContent+' — '+i.value.trim())});
  const note=items.filter(Boolean).join('\n');
  try{
   await navigator.clipboard.writeText(note);
   status.textContent=tr('已复制，可粘贴到需求栏。','Copied. Paste into the project message.');
  }catch{
   fallback.hidden=false;fallback.value=note;fallback.select();status.textContent=tr('请手动复制选中的内容。','Copy the selected text manually.');
  }
 });
})();