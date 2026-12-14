(() => {
  'use strict';
  const zh = document.documentElement.lang.startsWith('zh');
  const form = document.getElementById('quote-form');
  const area = document.getElementById('quote');
  if (area && 'IntersectionObserver' in window) {
    new IntersectionObserver(([item]) => {
      document.body.classList.toggle('proj-quoting', item.isIntersecting);
    }).observe(area);
  }
  const step = document.getElementById('proj-operation');
  if (step) {
    const key = new URLSearchParams(location.search).get('part');
    if (key === 'ZS-FB-001' || key === 'ZS-FB-002')
      step.value = key === 'ZS-FB-001' ? (zh ? '酒盒装板' : 'Wine box panel insertion') : (zh ? '折内托' : 'Insert folding');
  }
  // Never collect the entered values, a telephone number, or a URL query string.
  function record(name, channel) {
    if (typeof window.gtag !== 'function') return;
    try {
      window.gtag('event', name, {
        inquiry_type: form?.dataset.kind || 'general',
        contact_method: channel,
        source_path: location.pathname,
        page_location: location.origin + location.pathname
      });
    } catch (_) { /* Analytics must not block an inquiry. */ }
  }
  form?.addEventListener('zs:accepted', () => record('generate_lead', 'form'), {once:true});
  form?.addEventListener('zs:failed', () => record('inquiry_error', 'form'));
  let timer;
  async function copyNumber(button) {
    const number = button.dataset.wechat;
    let status = document.getElementById('proj-notice');
    if (!status) {
      status = document.createElement('div');
      status.id = 'proj-notice';
      status.setAttribute('role','status');
      document.body.appendChild(status);
    }
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(number);
      status.textContent = (zh ? '已复制，请在微信里搜索 ' : 'Copied. Search WeChat for ') + number;
      record('contact_click','wechat_copy');
    } catch (_) {
      status.textContent = (zh ? '长按或选中号码复制到微信：' : 'Select and copy for WeChat: ') + number;
      record('contact_click','wechat_show');
    }
    status.hidden = false;
    timer = setTimeout(() => { status.hidden = true; }, 7500);
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-wechat]');
    if (btn) { e.preventDefault(); copyNumber(btn); return; }
    const a = e.target.closest('a');
    if (!a) return;
    const op = document.getElementById('proj-operation');
    if (a.dataset.step && op) {
      op.value = a.dataset.step;
      requestAnimationFrame(() => op.focus({preventScroll:true}));
    }
    if (a.protocol === 'tel:') record('contact_click','phone');
    else if (a.protocol === 'mailto:') record('contact_click','email');
    else if (a.hostname === 'wa.me') record('contact_click','whatsapp');
  });
})();
