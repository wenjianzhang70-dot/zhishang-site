(() => {
  'use strict';
  const one = s => document.querySelector(s);
  const cn = document.documentElement.lang.startsWith('zh');
  const t = (zh,en) => cn ? zh : en;
  const film = one('#ps-film');
  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const io = new IntersectionObserver(items => {
      for (const item of items) {
        if (item.isIntersecting) visible.add(item.target);
        else visible.delete(item.target);
      }
      document.body.classList.toggle('ps-reading', visible.size > 0);
    });
    document.querySelectorAll('.ps-maker, .ps-chapter').forEach(el => io.observe(el));
  }
  if (film) {
    const btns = [...document.querySelectorAll('button[data-seek]')];
    const status = one('.ps-status');
    let token = 0;
    const update = () => {
      const n = btns.filter(b => Number(b.dataset.seek) <= film.currentTime + 0.05).length - 1;
      btns.forEach((b,i) => b.setAttribute('aria-current', i === n ? 'true':'false'));
    };
    for (const b of btns) b.addEventListener('click', async () => {
      const here = ++token;
      status.textContent = '';
      if (matchMedia('(max-width: 850px)').matches) film.scrollIntoView({block:'center'});
      try {
        film.currentTime = Number(b.dataset.seek);
        await film.play();
        update();
      } catch (err) {
        if (here === token && film.paused) status.textContent = t('请用播放器的播放键继续。','Use the video play button to continue.');
      }
    });
    film.addEventListener('timeupdate', update);
    film.addEventListener('play', () => { status.textContent=''; });
    document.querySelectorAll('.ps-page video').forEach(v => v.addEventListener('play', () => {
      document.querySelectorAll('.ps-page video').forEach(other => { if (other !== v) other.pause(); });
    }));
  }
  const panel=one('.ps-picks');
  const form=one('#quote-form');
  if (!panel || !form) return;
  const machine = panel.dataset.kind === 'machine';
  const [first,second] = panel.querySelectorAll('select');
  const detail = panel.querySelector('input');
  const tips = {
    side:t('拍一张侧视图，标出盒深和胶线到口沿的距离。','Show box depth and bead distance below the rim in a side view.'),
    both:t('画出盒底与侧壁两条路径，标清角落是否要连续。','Draw the base and wall paths. Mark any corners that need a continuous bead.'),
    cutout:t('提供平片俯拍图，标清孔径、胶路和避胶区。','Mark hole diameter, bead path and keep-clear zones on a top view.'),
    edge:t('在条形件照片上标注起止位置与需要的涂胶宽度。','Mark the start, end and required strip width.'),
    other:t('先发成品正面和侧面照片，圈出要上胶的部位。','Send front and side views with the glue areas circled.'),
    unknown:t('拍一张剥开后的局部图，左右两面都要入镜。','Photograph both sides of the separated joint in the same frame.'),
    paper:t('面纸和灰板各留一片，标出纸背是否有涂层。','Keep a piece of wrap and board. Mark any coating on the paper back.'),
    film:t('留一个完整盒角和一片带膜余料，注明膜种或写“未知”。','Keep a finished corner and film-laminated offcut. Note the film type if known.'),
    coating:t('保留带原涂层的余料，标出局部 UV 或上光覆盖范围。','Keep the finished offcut and mark any spot UV or varnished area.')
  };
  const extras = {
    inline:t('补充线高、料距和前后工位视频。','Include line height, spacing and a short clip of the adjacent stations.'),
    station:t('补充最大和最小工件的尺寸。','Include the largest and smallest part dimensions.'),
    trial:t('说明试样要达到的外观和粘接要求。','Describe the finish and bond you need.'),
    lift:t('标明翘边是在压合后立刻出现，还是放置后出现。','Note whether lifting starts immediately or later.'),
    peel:t('留一份正常样和一份开胶样作对比。','Compare an intact sample with a failed one.'),
    line:t('说明目前的涂胶方式和上胶到压合的时间。','Note how you apply glue and the time to pressing.')
  };
  const summary=one('.ps-summary');
  const label=el=>el.selectedOptions[0].textContent;
  const refresh=()=>{summary.textContent=[tips[first.value],extras[second.value]].filter(Boolean).join(cn?'':' ');};
  panel.addEventListener('change', refresh);
  refresh();
  const text = one('#f-msg');
  const cached = new Map();
  function prefill(node,value) {
    if (node && (!node.value.trim() || node.value===cached.get(node))) {
      node.value=value;
      cached.set(node,value);
    }
  }
  const use = one('.ps-use');
  use.addEventListener('click', () => {
    if (!text.isConnected) return;
    const detailText = detail.value.trim();
    const parts = [machine?t('胶位','Glue position'):t('粘接面','Surface'),label(first),label(second)];
    if (detailText) parts.push((machine?t('尺寸或胶位','Dimensions'):t('现用胶','Current adhesive'))+' '+detailText);
    let extra = one('#ps-brief');
    if (!extra) {
      const container=document.createElement('div');
      container.className='full';
      const cap=document.createElement('label');
      cap.htmlFor='ps-brief';
      cap.textContent=t('带入的需求（可修改）','Project brief (editable)');
      extra=document.createElement('textarea');
      extra.id='ps-brief';
      extra.name='project_brief';
      extra.rows=3;
      container.append(cap,extra);
      text.parentElement.before(container);
    }
    const next=parts.join(' · ');
    if (extra.value && extra.value!==cached.get(extra) && extra.value!==next) {
      if (!window.confirm(t('你修改过询价摘要，要用新选择替换它吗？','Replace your edited brief with the new selection?'))) return;
    }
    extra.value=next;
    cached.set(extra,next);
    if (!machine) {
      prefill(one('#proj-adhesive'),detailText);
      prefill(one('#proj-materials'),first.value==='paper'?t('面纸背面与灰板','Paper backing and greyboard'):'');
      prefill(one('#proj-finish'),['unknown','paper'].includes(first.value)?'':label(first));
      const req = one('#proj-request');
      if (req && !req.dataset.manual) req.selectedIndex={trial:0,lift:1,peel:1,line:2}[second.value];
    }
    requestAnimationFrame(()=>extra.focus({preventScroll:true}));
  });
  one('#proj-request')?.addEventListener('change',e=>e.target.dataset.manual='yes');
  form.addEventListener('zs:accepted',()=>{
    use.textContent=t('已发送，查看回执','Sent · view confirmation');
    panel.querySelectorAll('input,select').forEach(el=>{el.disabled=true;});
  });
})();
