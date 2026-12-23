(() => {
  'use strict';
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (en, cn) => zh ? cn : en;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const model = $('.pdetail .model')?.textContent.trim();
  const url = location.origin + location.pathname;
  const note = extra => 'https://wa.me/8615820928436?text=' + encodeURIComponent(extra);

  // WhatsApp opens with the page the visitor is asking about.
  const hello = model ? t(`Hello Zhishang, I am looking at ${model}: ${url}`, `您好，我在看 ${model}：${url}`)
                      : t(`Hello Zhishang, I have a question about: ${url}`, `您好，我想咨询：${url}`);
  $$('a[href^="https://wa.me/"]').forEach(a => { a.href = note(hello); });

  // Remember how this visit started, for the inquiry email only.
  let first = {};
  try {
    first = JSON.parse(sessionStorage.getItem('zs-first') || 'null') || (() => {
      const q = new URLSearchParams(location.search);
      const utm = ['utm_source', 'utm_medium', 'utm_campaign'].map(k => q.get(k)).filter(Boolean).join(' / ').slice(0, 120);
      let ref = '';
      try { ref = document.referrer && new URL(document.referrer).hostname; } catch (_) { /* no referrer */ }
      const v = { page: location.pathname, from: utm || (ref !== location.hostname && ref) || 'direct' };
      sessionStorage.setItem('zs-first', JSON.stringify(v));
      return v;
    })();
  } catch (_) { /* storage blocked */ }

  const form = $('#quote-form');
  if (form) {
    const hide = (name, value) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = name; i.value = value; form.append(i); };
    hide('sent_from', location.pathname);
    if (first.page) { hide('first_page', first.page); hide('visit_source', first.from); }

    const contact = $('#f-contact');
    contact.placeholder = t('name@company.com or +1 555 0100', '手机号、微信号或邮箱');
    const check = () => {
      const v = contact.value.trim();
      contact.setCustomValidity(!v || /\S+@\S+\.\S+/.test(v) || (v.match(/\d/g) || []).length >= 6 || (zh && v.length >= 5) ? '' :
        t('Enter an email address or a phone number with country code.', '请填写完整的手机号、微信号或邮箱。'));
    };
    contact.addEventListener('input', check);

    const area = $('#f-msg');
    if (area && form.dataset.kind === 'machine') {
      const row = document.createElement('div');
      row.className = 'full chips';
      row.innerHTML = `<span>${t('Tap to add a detail. It helps us match a machine sooner.', '点一下添加一项，方便我们更快匹配机型。')}</span>`;
      [[t('Box size', '盒子尺寸'), t('Box size (L × W × H, mm): ', '盒子尺寸（长 × 宽 × 高，毫米）：')],
       [t('Box type', '盒型'), t('Box type: ', '盒型：')],
       [t('Glue used now', '现用胶水'), t('Glue used now: ', '现用胶水：')],
       [t('Boxes per hour', '每小时产量'), t('Boxes per hour: ', '每小时产量：')],
       [t('Country', '所在地区'), t('Country: ', '所在地区：')]].forEach(([label, text]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = '+ ' + label;
        b.onclick = () => {
          if (!area.value.includes(text)) area.value += (area.value && !area.value.endsWith('\n') ? '\n' : '') + text;
          const at = area.value.indexOf(text) + text.length;
          area.focus(); area.setSelectionRange(at, at);
        };
        row.append(b);
      });
      area.closest('.full').after(row);
    }
    const summary = () => ['name', 'contact', 'model', 'message'].map(n => form.elements[n]?.value?.trim()).filter(Boolean).join('\n');
    const wechat = $('[data-wechat]')?.dataset.wechat;
    form.addEventListener('zs:failed', () => {
      $('.retry')?.remove();
      if (zh && wechat) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'retry specsave'; b.textContent = '复制填写内容，改用微信发送';
        b.onclick = async () => {
          try { await navigator.clipboard.writeText(summary()); b.textContent = `已复制，请微信添加 ${wechat} 后粘贴发送`; }
          catch (_) { b.textContent = `请微信添加 ${wechat}，再发送上面填写的内容`; }
        };
        $('#q-status').after(document.createElement('br'), b);
        return;
      }
      const a = document.createElement('a');
      a.className = 'retry'; a.target = '_blank'; a.rel = 'noopener';
      a.href = note(summary() + '\n' + url);
      a.textContent = t('Send the same message on WhatsApp', '用 WhatsApp 发送同样的内容');
      $('#q-status').after(document.createElement('br'), a);
    });
    form.addEventListener('zs:accepted', () => {
      const who = form.elements.name?.value.trim();
      setTimeout(() => {
        const p = document.createElement('p');
        p.className = 'full';
        if (zh && wechat) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'btn wa'; b.dataset.wechat = wechat; b.textContent = '复制微信号，补发盒子照片';
          p.append(b); form.append(p);
          return;
        }
        const a = document.createElement('a');
        a.className = 'btn wa'; a.target = '_blank'; a.rel = 'noopener';
        a.href = note(`Hello Zhishang, I just sent an inquiry from your website (${who}). Here are photos of my box.`);
        a.textContent = 'Add photos on WhatsApp';
        p.append(a); form.append(p);
      });
    });
  }

  // The product menu closes with Escape or a click elsewhere.
  const shut = () => $$('.navdd.open').forEach(d => { d.classList.remove('open'); $('.ddbtn', d)?.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.activeElement?.closest('.navdd')) { shut(); document.activeElement.blur(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('header')) shut(); });

  // One dialog plays videos and enlarges photos.
  let box;
  const open = node => {
    if (!box) {
      box = document.createElement('dialog');
      box.className = 'zbox';
      box.innerHTML = `<button type="button" aria-label="${t('Close', '关闭')}">×</button><div></div>`;
      box.addEventListener('click', e => { if (e.target === box || e.target.closest('button')) box.close(); });
      box.addEventListener('close', () => { box.lastElementChild.replaceChildren(); });
      document.body.append(box);
    }
    box.lastElementChild.replaceChildren(node);
    box.showModal();
  };
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const clip = e.target.closest('[data-clip]');
    if (clip) {
      e.preventDefault();
      const v = document.createElement('video');
      Object.assign(v, { src: clip.href, controls: true, playsInline: true, autoplay: true });
      return open(v);
    }
    const img = e.target.closest('.gallery img');
    if (img) {
      const big = new Image();
      big.src = img.currentSrc || img.src; big.alt = img.alt;
      return open(big);
    }
    if (e.target.closest('[data-print]')) print();
  });

  // Product catalogue filter.
  const bar = $('#pfilter'), groups = $('.pgroups');
  if (bar && groups) {
    const state = { glue: '', setup: '' }, cards = $$('.pcard', groups);
    const total = cards.length, out = document.createElement('output');
    const pickers = [['glue', t('Glue', '胶水'), [['', t('All', '全部')], ['cold', t('Cold', '冷胶')], ['hot', t('Hot melt', '热胶')], ['spray', t('Spray', '喷胶')]]],
      ['setup', t('Setup', '机型'), [['', t('All', '全部')], ['inline', t('Inline', '随线')], ['cabinet', t('Cabinet', '柜式')], ['dual', t('Dual-station', '双工位')]]]];
    const draw = () => {
      const on = state.glue || state.setup;
      let n = 0;
      cards.forEach(c => {
        const ok = (!state.glue || c.dataset.glue === state.glue) && (!state.setup || c.dataset.setup === state.setup);
        c.hidden = !ok; n += ok;
      });
      $$('.pgrp', groups).forEach(g => { g.hidden = !!on && !$('.pcard:not([hidden])', g); });
      groups.classList.toggle('narrow', !!on);
      $$('button', bar).forEach(b => b.setAttribute('aria-pressed', state[b.dataset.k] === b.value));
      out.textContent = n ? t(`${n} of ${total} machines`, `${n} / ${total} 款`) : t('No standard machine. Ask for a custom one.', '没有对应标准机，可以非标定制');
    };
    pickers.forEach(([k, label, opts]) => {
      const g = document.createElement('div');
      g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
      g.innerHTML = `<span>${label}</span>` + opts.map(([v, l]) => `<button type="button" data-k="${k}" value="${v}">${l}</button>`).join('');
      bar.append(g);
    });
    bar.append(out);
    bar.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      state[b.dataset.k] = b.value; draw();
      if (bar.getBoundingClientRect().top <= 72 && groups.getBoundingClientRect().top < 0) groups.scrollIntoView();
    });
    bar.hidden = false; draw();
  }

  // Sizes typed on the home page continue in the matcher.
  const size = new URLSearchParams(location.search);
  if ($('#tw-l') && size.get('l')) {
    ['l', 'w', 'h'].forEach(k => { const n = parseFloat(size.get(k)); if (n > 0) $('#tw-' + k).value = n; });
    if (['cold', 'hot'].includes(size.get('glue'))) $('#tw-glue').value = size.get('glue');
    ($('#tw-match') || $('#tw-find') || $('.tw-pane.active .btn'))?.click();
    $('#tw-results')?.scrollIntoView({ block: 'start' });
  }
})();
