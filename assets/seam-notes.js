(() => {
  const $ = id => document.getElementById(id);
  const box=$('seam-note');
  if(!box) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const t=(a,b)=>zh?a:b;
  const state=$('copy-state'), note=$('brief');
  const select = id => $(id).selectedOptions[0].text;
  const tests=[...document.querySelectorAll('.seam-field .trial')];
  const finishes=[...document.querySelectorAll('.finish-case')];
  function update(){
    const i=$('mark').selectedIndex;
    const next=tests[i].querySelector('dd').textContent;
    const face=finishes[$('faces').selectedIndex].querySelector('p').textContent;
    const lines=[t('粘接面','Joint')+' · '+select('faces'),t('现象','Appearance')+' · '+select('mark'),
      t('建议先查','First check')+' · '+next];
    if(i===1)lines.push(t('若无改善，再分组比较','If unchanged, compare separately')+' · '+face);
    lines.push(t('本次单一改动','One trial change')+' · '+($('change').value.trim()||'____'),$('trial-notes').value);
    note.value=lines.join('\n');
    state.textContent='';
  }
  for(const id of ['faces','mark','change','trial-notes']) $(id).addEventListener('input',update);
  tests.forEach((test,i)=>{
    const link=document.createElement('a');
    link.href='#seam-note';
    link.textContent=t('把这项检查填入试样单 ↓','Use this check in the trial sheet ↓');
    link.className='use-check';
    link.addEventListener('click',()=>{ $('mark').selectedIndex=i;update(); });
    test.append(link);
  });
  $('copy-note').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(note.value);state.textContent=t('记录已复制','Copied');}
    catch{note.focus();note.select();state.textContent=t('内容已选中，请手动复制','Selected. Copy manually.');}
  });
  $('save-note').addEventListener('click',()=>{
    const file=new Blob(['\ufeff',note.value],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(file),a=document.createElement('a');
    a.href=url;a.download=t('礼盒胶缝对照记录.txt','paperboard-bond-trial.txt');
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  });
  box.hidden=false;update();
})();
