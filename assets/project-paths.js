(()=>{
  'use strict';
  const z=document.documentElement.lang.startsWith('zh'), t=(c,e)=>z?c:e;
  const by=id=>document.getElementById(id), el=id=>by('pb-'+id);
  const page=document.querySelector('article.pb'), kind=page?.dataset.kind;
  const key='zs:project-brief:1';
  const str=id=>el(id)?.value.trim()||'';
  const label=node=>node.closest('label')?.querySelector('span')?.textContent||'';
  const display=node=>node.tagName==='SELECT'?node.selectedOptions[0].textContent:node.value.trim();
  const fmt=v=>v.toLocaleString(z?'zh-CN':'en-US',{maximumFractionDigits:2});
  const unit=(n,s)=>n>0&&n<0.01?'<0.01 '+s:fmt(n)+' '+s;
  const item=(label,value)=>value?label+' — '+value:'';
  let brief=null;
  // A short-lived handoff in the current tab. No names, contact details or budget in the URL.
  function restore(){
    if(!by('proj-operation')||location.hash!=='#quote')return;
    let saved;
    try{
      const raw=sessionStorage.getItem(key);
      if(!raw)return;
      sessionStorage.removeItem(key);
      saved=JSON.parse(raw);
    }catch{return}
    if(saved?.language!==z||!(saved.until>Date.now())||typeof saved.text!=='string')return;
    const size=by('proj-size'), rate=by('proj-output'), msg=by('f-msg'), op=by('proj-operation');
    if(!size||!rate||!msg)return;
    const before=[size.value,rate.value,msg.value,op.value];
    const notes=[saved.text.slice(0,1800)];
    for(const [field,val] of [[size,saved.size],[rate,saved.rate]]){
      if(typeof val!=='string'||!val)continue;
      if(!field.value)field.value=val.slice(0,field.maxLength);
      else if(field.value!==val)notes.push(item(document.querySelector('label[for="'+field.id+'"]').textContent,val));
    }
    if(op.selectedIndex===0&&[...op.options].some(o=>o.value===saved.op))op.value=saved.op;
    const extra=notes.join('\n');
    if(!msg.value.includes(extra))msg.value=[msg.value,extra].filter(Boolean).join('\n');
    const after=[size.value,rate.value,msg.value,op.value];
    const banner=document.createElement('div'), undo=document.createElement('button');
    banner.className='full pb-ready';banner.setAttribute('role','status');
    banner.textContent=t('已带入需求，请核对后再发送。','Your brief is ready. Review before sending. ');
    undo.type='button';undo.textContent=t('撤销带入','Undo import');
    undo.onclick=()=>{
      [size,rate,msg,op].forEach((node,j)=>{if(node.value===after[j])node.value=before[j]});
      banner.remove();
    };
    banner.append(undo);by('quote-form').prepend(banner);
  }
  restore();
  function fromTools(){
    const inch=document.querySelector('input[name="tw-unit"]:checked')?.value==='inch';
    const axes=['tw-l','tw-w','tw-h'].map(id=>by(id).valueAsNumber);
    if(axes.some(v=>v<0))return null;
    const vector=ratio=>axes.map(v=>v>0?String(Number((v*ratio).toFixed(4))):'—').join(' × ');
    const lines=['tw-proc','tw-line','tw-glue','tw-path'].map(id=>item(document.querySelector('label[for="'+id+'"]')?.textContent||id,display(by(id))));
    if(inch)lines.push(item(t('原始尺寸','Original size'),vector(1)+' in'));
    return {size:vector(inch?25.4:1),text:[t('标准机未匹配，请评估非标。','No standard match. Please review a custom machine.'),...lines].join('\n')};
  }
  function fromQuiz(){
    const rows=(window.QS||[]).map(q=>q.o.find(pair=>pair[0]===window.ans?.[q.k])?.[1]);
    return {text:[t('选型问答 · 请评估非标工序','Model finder · Custom project review'),...rows.filter(Boolean)].join('\n')};
  }
  function fallback(link,obj){
    let note=by('pb-fallback');
    if(!note){
      note=document.createElement('div');note.className='pb-miss';note.id='pb-fallback';
      const a=document.createElement('a'), area=document.createElement('textarea');
      note.append(t('浏览器限制了自动带入。复制以下内容，再打开询价表。','Browser storage is unavailable. Copy the note, then open the form.'),area,a);
      area.readOnly=true;a.href=link.href;a.textContent=t('打开非标询价表 →','Open the custom enquiry form →');
      if(link.classList.contains('mcta'))document.querySelector('main').prepend(note);else link.after(note);
    }
    const area=note.querySelector('textarea');
    area.value=[obj.text,item(t('尺寸 mm','Size mm'),obj.size),item(t('件/小时','Units/h'),obj.rate)].filter(Boolean).join('\n');
    note.scrollIntoView({block:'center'});area.select();
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-brief]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    const source=a.dataset.brief;
    const payload=source==='tools'?fromTools():source==='quiz'?fromQuiz():brief;
    if(!payload)return;
    try{
      sessionStorage.setItem(key,JSON.stringify({...payload,language:z,until:Date.now()+120000}));
    }catch{e.preventDefault();fallback(a,payload)}
  });
  // Keep the mobile action aligned with an unsuccessful selection.
  const results=by('tw-results')||by('result'), sticky=document.querySelector('a.mcta');
  if(results&&sticky){
    const href=sticky.getAttribute('href'),text=sticky.textContent;
    const sync=()=>{
      const a=results.querySelector('a[data-brief]');
      if(a&&(by('tw-results')||!results.querySelector('.rcard a.btn:not([data-brief])'))){
        sticky.setAttribute('href',a.getAttribute('href'));sticky.dataset.brief=a.dataset.brief;
        sticky.textContent=t('带入条件，咨询非标','Discuss custom requirements');
      }else{
        sticky.setAttribute('href',href);delete sticky.dataset.brief;sticky.textContent=text;
      }
    };
    new MutationObserver(sync).observe(results,{childList:true});sync();
  }
  if(!page)return;
  const seconds=t('秒','s');
  let demo=false;
  const nums=ids=>ids.map(id=>el(id).valueAsNumber);
  function add(tag,content,parent=el('readout')){
    const node=document.createElement(tag);node.textContent=content;parent.append(node);return node;
  }
  function metric(name,value){
    const row=add('div','');row.className='pb-metric';add('span',name,row);add('b',value,row);
  }
  function hint(c,e){add('p',t(c,e))}
  const examples={
   sample:{type:'tray',dims:'310 × 245 × 26',material:t('纸板，厚 1.5 mm','Paperboard, 1.5 mm'),rate:600,limit:t('折角平齐，接触面无压痕','Flush folds and unmarked contact faces')},
   manual:{part:t('礼盒内托上胶','Gluing gift box inserts'),minutes:420,demand:1800,orient:6,work:4,unload:7},
   line:{motion:'flow',glue:'hot',speed:12,pitch:400,dims:'260 × 180 × 60',space:'1500 × 500 × 850',path:t('盒底两条直线，随后装内托','Two lines on the base, then tray placement')},
   cost:{aprice:72000,aextra:12000,alabor:5200,awaste:300,aexpense:700,bprice:155000,bextra:25000,blabor:9500,bwaste:500,bexpense:1500}
  };
  const fields=[...el('form').querySelectorAll('input,select')];
  function sample(){
    const tips={
      tray:t('拍展开纸板、成型内托和装入产品后的支撑点。标明折叠顺序、压线和回弹处。','Show the blank, folded insert and loaded support points. Mark scores, fold order and springback.'),
      snap:t('分开放好公扣、母扣，再拍扣合后的侧视图。标出正反面、易刮花处和扣合判据。','Photograph both loose halves, then the assembled side view. Mark orientation, cosmetic faces and how to verify engagement.'),
      glue:t('在样件上画出胶路和留白。拍一张压合前和一张压合后的近照，注明胶种。','Mark the bead and keep-out zones. Show the part before and after pressing and identify the adhesive.'),
      punch:t('标出进料方向、孔槽中心与基准边，说明纸板厚度和折线位置。','Show feed direction, hole and slot centers, the datum edge, board thickness and scores.'),
      other:t('先拍来料、成品和一次完整手工动作，圈出机器需要改变的地方。','Show incoming and finished parts plus one complete cycle. Circle what needs to change.')
    };
    el('tip').textContent=tips[str('type')];
    const chosen=[...el('form').querySelectorAll('input:checked')].map(x=>x.value);
    if(chosen.length)brief.text+='\n'+item(t('已备资料','Available'),chosen.join(t('、',', ')));
    if(['tray','snap','punch'].includes(str('type')))brief.op=display(el('type'));
    metric(t('工序','Operation'),display(el('type')));
    metric(t('已备资料','Items ready'),chosen.length+' / 5');
    if(str('dims'))metric(t('尺寸','Size'),str('dims')+' mm');
    if(str('rate'))metric(t('目标','Target'),str('rate')+t(' 件/小时',' units/h'));
    hint('只备好一件样品也可以先沟通。寄样之前，先确认寄送方式、数量和是否需要退回。','Start with the sample you have. Agree on shipping, quantities and returns before sending physical parts.');
  }
  function manual(){
    const [m,n,a,b,c]=nums(['minutes','demand','orient','work','unload']);
    if(!(m>0&&n>0&&Number.isSafeInteger(n)))return hint('填写净生产分钟数和合格件数（正整数），即可计算需求节拍。','Enter net minutes and a positive whole number of good units to calculate takt.');
    const takt=m*60/n;
    metric(t('需求节拍','Demand takt'),unit(takt,seconds));
    brief.rate=String(Math.ceil(n*60/m));
    brief.text+='\n'+item(t('需求节拍','Takt'),unit(takt,seconds));
    if(str('mode')==='parallel')return hint('并行工序不能直接相加。请在稳定生产时，记录两件连续合格品离开工位的间隔，与需求节拍对照。','Do not add overlapping work. Compare the interval between consecutive good parts at steady output with takt.');
    if(![a,b,c].every(Number.isFinite))return hint('补齐三段计时，才会比较单人串行时间。','Enter all three step times to compare sequential work.');
    const sum=a+b+c;
    if(sum<=0)return hint('请至少填一段大于零的计时。','At least one timed step must be positive.');
    metric(t('单人串行合计','Sequential total'),unit(sum,seconds));
    metric(sum>takt?t('每件超出','Over takt'):t('理论余量','Nominal margin'),unit(Math.abs(sum-takt),seconds));
    const high=Math.max(a,b,c);
    const focus=[t('取料定位','Alignment'),t('工艺动作','Processing'),t('检查放料','Unloading')].filter((_,i)=>[a,b,c][i]===high);
    metric(t('最长环节','Longest step'),focus.join(' / '));
    if(sum<=takt)hint('这一轮跟得上。继续查换型、等待和返工，先别按这一轮推算可减少的人数。','This cycle fits. Check waiting, changeovers and rejects across a shift before estimating labor savings.');
    else if(high===a)hint('先试固定基准和防反放治具，保留人工上料，再测几轮。','Try a locating fixture that prevents reversed loading. Keep manual feeding and time several cycles.');
    else if(high===b)hint('先保留取放料，把最长的重复动作单独试做。再对比良品数和返工数。','Keep manual handling. Trial the repetitive operation separately and compare good units and rework.');
    else hint('先分开计时检查和等待下游的时间，再判断是否需要改接料方式。','Separate inspection time from downstream waiting before changing the handoff.');
  }
  function line(){
    const motion=str('motion');
    if(motion==='unknown')return hint('记录连续几件的到达时刻，附最短和最长间隔。需要确认是否积料、歪斜或停线。','Record a run of arrival times with the shortest and longest gap. Note queues, skew and stops.');
    const flow=motion==='flow',[a,b]=nums(flow?['speed','pitch']:['cycle','dwell']);
    if(!(a>0&&b>0))return hint('填入两个正数即可计算。','Enter two positive values.');
    if(!flow&&b>a)return hint('可用时间不能大于完整循环时间。','Settled time cannot exceed the full cycle.');
    const interval=flow?b*0.06/a:a;
    metric(flow?t('相邻件间隔','Arrival interval'):t('循环时间','Cycle'),unit(interval,seconds));
    if(!flow)metric(t('停稳后可用','Settled window'),unit(b,seconds));
    metric(t('单道理论来料','Nominal single-lane rate'),unit(60/interval,t('件/分','parts/min')));
    hint('假设单道、每个间距或循环一件。这是来料频率，实际能否跟上还要核对定位、阀门响应和胶路。','Assumes one part per pitch or cycle in one lane. Check registration, valve response and bead travel before sizing the station.');
  }
  function balance(plans,money){
    const row=add('div','');row.className='pb-chart';
    const period=Number(str('months')||24);
    add('strong',t('第 '+period+' 个月 · 累计节省减去初始投入','Month '+period+' · Savings less upfront cost'),row);
    const values=plans.map(([cost,gain])=>gain*period-cost);
    const limit=Math.max(1,...values.map(Math.abs));
    values.forEach((v,j)=>{
      const caption=add('div','',row);caption.className='pb-chart-label';
      add('b',j?'B':'A',caption);
      add('span',money(v),caption);
      const track=add('div','',row);track.className='pb-track';track.setAttribute('aria-hidden','true');
      const bar=add('span','',track);
      bar.style.width=(Math.abs(v)/limit*50)+'%';
      bar.style.left=(v<0?50+v/limit*50:50)+'%';
      if(v<0)bar.style.background='#ffc762';
    });
    add('small',t('零线左侧还有投入未收回，右侧是超过初始投入的部分。','Left of zero is unrecovered cost. Right of zero is surplus.'),row);
  }
  function cost(){
    const plans=[];
    const money=v=>str('currency')+' '+fmt(v);
    const months=(v,g)=>g>0?unit(v/g,t('个月','months')):t('无正净节省','No positive savings');
    for(const code of ['a','b']){
      const v=nums(['price','extra','labor','waste','expense'].map(x=>code+x));
      const name=code.toUpperCase()+' · ';
      if(!v.every(Number.isFinite)||v[0]+v[1]<=0){
        metric(name+t('尚缺数据','Incomplete'),t('需填五项，投入须大于 0','Five entries, positive investment'));
        continue;
      }
      const capital=v[0]+v[1], gain=v[2]+v[3]-v[4];
      plans.push([capital,gain]);
      metric(name+t('总投入','Installed'),money(capital));
      metric(name+t('月净节省','Net per month'),money(gain));
      metric(name+t('静态回收期','Simple payback'),months(capital,gain));
    }
    if(plans.length===2){
      balance(plans,money);
      const dc=plans[1][0]-plans[0][0],dg=plans[1][1]-plans[0][1];
      if(dc>0&&dg>0)metric(t('B 比 A 多投入的回收期','Payback on B over A'),months(dc,dg));
      else if(dc>0)hint('B 的投入更高，每月没有额外节省。按当前输入，多付的费用无法靠节省收回。','B costs more with no extra monthly savings. The added investment cannot be recovered from savings here.');
      else hint('B 的初始投入没有高于 A。请直接比较每月净节省和实际工序范围。','B has no upfront premium. Compare monthly savings and scope directly.');
    }
    hint('月净节省 = 少付人工费 + 其他节省 − 新增运行费。','Monthly net = avoided labor + other savings − added running costs.');
  }
  function update(){
    el('example').hidden=!demo;
    by('pb-fallback')?.remove();
    el('readout').replaceChildren();
    if(kind==='line'){
      el('flow').hidden=str('motion')!=='flow';
      el('stop').hidden=str('motion')!=='stop';
    }
    const rows=[page.querySelector('h1').textContent];
    const active=fields.filter(n=>!n.closest('[hidden]'));
    const bad=active.find(x=>x.type==='number'&&(x.validity.badInput||x.value!==''&&(!Number.isFinite(x.valueAsNumber)||x.valueAsNumber<0||x.valueAsNumber>1e12||(x.valueAsNumber>0&&x.valueAsNumber<0.00001)||x.id==='pb-rate'&&x.valueAsNumber===0)));
    for(const x of active){
      if(kind==='cost'&&x.id!=='pb-part')continue;
      if(x.type==='checkbox'||x===bad||!x.value||x===el('dims')||x===el('rate'))continue;
      rows.push(item(label(x),display(x)));
    }
    brief={size:str('dims').slice(0,150),rate:el('rate')===bad?'':str('rate'),text:rows.join('\n')};
    if(kind==='cost')brief.text+='\n'+t('请分别说明两种配置的设备、工装和联调范围。','Please separate equipment, tooling and integration for each option.');
    if(bad)hint('请检查输入，填写合理的非负数，目标产量须大于零。','Check the inputs. Use nonnegative values and a positive target rate.');
    else ({sample,manual,line,cost})[kind]();
    if(demo&&kind!=='cost')brief.text=t('含示例数据，需替换核实。','Contains example inputs for review.')+'\n'+brief.text;
  }
  function reset(load){
    demo=load;
    for(const node of fields){
      if(node.tagName==='SELECT')node.selectedIndex=0;
      else if(node.type==='checkbox')node.checked=false;
      else node.value='';
    }
    if(load)for(const [id,value] of Object.entries(examples[kind]))el(id).value=value;
    update();
  }
  by('planner').hidden=false;
  el('form').addEventListener('input',update);
  el('form').addEventListener('change',update);
  el('demo').onclick=()=>reset(true);
  el('clear').onclick=()=>reset(false);
  update();
})();
