(() => {
  const root = document.querySelector('[data-film]');
  const video = root.querySelector('video');
  const marks = [...root.querySelectorAll('[data-sec]')];
  const report = (event, extra = {}) => {
    if (typeof window.gtag === 'function') {
      window.gtag('event',event,{film_id:root.dataset.film, ...extra});
    }
  };
  function seek(second, play) {
    if (Number.isFinite(second) && second >= 0 && second < video.duration) {
      video.currentTime = second;
      if (play) video.play().catch(() => {});
    }
  }
  const initial = new URLSearchParams(location.search).get('t');
  if (initial && /^\d+$/.test(initial)) {
    if (video.readyState >= 1) seek(Number(initial), false);
    else video.addEventListener('loadedmetadata', () => seek(Number(initial), false),{once:true});
  }
  marks.forEach(mark => mark.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || video.readyState < 1) return;
    e.preventDefault();
    const second = Number(mark.dataset.sec);
    seek(second, true);
    history.replaceState(null,'',mark.href);
    report('factory_video_seek',{second});
    if (video.getBoundingClientRect().top < 65) video.scrollIntoView({block:'center'});
  }));
  function highlight() {
    const active = marks.filter(el => Number(el.dataset.sec) <= video.currentTime).pop();
    marks.forEach(el => el === active ? el.setAttribute('aria-current','time') : el.removeAttribute('aria-current'));
  }
  video.addEventListener('timeupdate',highlight);
  video.addEventListener('play',()=>report('factory_video_start'),{once:true});
  video.addEventListener('ended',()=>report('factory_video_finish'),{once:true});
  document.querySelectorAll('a[href$="/#quote"]').forEach(a =>
    a.addEventListener('click',()=>report('factory_video_quote_click',{placement:a.classList[0]}))
  );
})();
