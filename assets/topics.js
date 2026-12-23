(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const num = id => parseFloat($('#tp-' + id)?.value);
  const box = $('.tp-check');
  let note = '', last = '';
  if (box) {
    const rows = JSON.parse(box.dataset.rows), w = JSON.parse(box.dataset.words), out = $('.tp-out', box);
    const draw = () => {
      const l = num('l'), b = num('w'), h = num('h');
      out.replaceChildren();
      note = '';
      if (!(l > 0 && b > 0 && h > 0)) return;
      const [x, y] = [Math.max(l, b), Math.min(l, b)], fits = [];
      rows.forEach(r => {
        const top = [Math.max(r.b[0], r.b[1]), Math.min(r.b[0], r.b[1])];
        const state = x > top[0] || y > top[1] || h > r.b[2] ? 'big' : !r.a ? 'ask' : y < Math.min(r.a[0], r.a[1]) || h < r.a[2] ? 'small' : 'ok';
        const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small'), v = document.createElement('b');
        li.className = state; a.href = r.u; a.textContent = r.n ? `${r.n} · ${r.j}` : r.j;
        s.textContent = (r.a ? r.a.join(' × ') + ' – ' : '≤ ') + r.b.join(' × ') + ' mm'; v.textContent = w[state];
        li.append(a, s, v); out.append(li);
        if (state === 'ok') fits.push(r.n || r.j);
      });
      note = `${w.msg}${l} × ${b} × ${h}\n${w.fit}${fits.join(', ') || w.none}`;
    };
    box.addEventListener('input', draw); draw();
  }
  const hours = $('.tp-hours');
  if (hours) {
    const w = JSON.parse(hours.dataset.words), f = n => n < 10 ? n.toFixed(1) : String(Math.round(n));
    const draw = () => {
      const n = num('n') * num('k'), a = n / 700, b = n / 600;
      $('.tp-sum').textContent = n > 0 ? w.out.replace('{a}', f(a)).replace('{b}', f(b)) + (b > 8 ? w.days.replace('{d}', String(Math.ceil(b / 8))) : '') : '';
    };
    hours.addEventListener('input', draw); draw();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ask]');
    if (!b) return;
    const area = $('#f-msg');
    const add = b.dataset.ask || note, own = area.value.replace(last, '').trim();
    last = add;
    area.value = own ? `${own}\n${add}` : add;
    $('#quote').scrollIntoView();
    $('#f-name').focus({ preventScroll: true });
  });
})();
