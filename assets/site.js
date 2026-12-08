(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const siteNav = document.getElementById('siteNav');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  const topButton = document.getElementById('backTop');
  const setMenu = open => {
    siteNav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  matchMedia('(max-width: 768px)').addEventListener('change', () => setMenu(false));
  if (!reduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
    }), { threshold: .08 });
    document.documentElement.classList.add('motion-ready');
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  }
  if (!reduced) {
    document.querySelectorAll('.stars-box').forEach(box => {
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < Number(box.dataset.stars || 40); i++) {
        const star = document.createElement('span');
        const size = Math.random() * 2 + .6;
        star.className = 'star' + (Math.random() < .35 ? ' star-blue' : '');
        star.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;top:${Math.random()*100}%;--tw:${3+Math.random()*4}s;--twd:${Math.random()*6}s;`;
        fragment.append(star);
      }
      box.append(fragment);
    });
    if (matchMedia('(pointer: fine)').matches) {
      let last = 0;
      const layer = document.getElementById('dustLayer');
      window.addEventListener('pointermove', event => {
        if (performance.now() - last < 50) return;
        last = performance.now();
        const dust = document.createElement('span');
        dust.className = 'dust';
        const size = Math.random()*4+3;
        dust.style.cssText = `left:${event.clientX}px;top:${event.clientY}px;width:${size}px;height:${size}px;--dx:${Math.random()*40-20}px;--dy:${-20-Math.random()*50}px;`;
        layer.append(dust);
        dust.addEventListener('animationend', () => dust.remove(), { once: true });
      }, { passive: true });
    }
  }
  const type = document.getElementById('typeSpan');
  if (type) {
    const wrap = document.getElementById('typeWrap');
    const text = type.dataset.text;
    const show = () => { type.textContent = text; wrap.classList.add('typed'); };
    if (reduced || !('IntersectionObserver' in window)) show();
    else {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        let position = 0;
        const tick = () => {
          type.textContent = text.slice(0, position++);
          if (position <= text.length) setTimeout(tick, 95); else wrap.classList.add('typed');
        };
        tick();
      }, { threshold: .3 });
      observer.observe(wrap);
    }
  }
  const audio = document.getElementById('siteAudio');
  if (audio) {
    const tracks = [...document.querySelectorAll('.track-play')];
    const title = document.getElementById('trackTitle');
    const status = document.getElementById('playerStatus');
    let current = tracks[0];
    const sync = () => tracks.forEach(button => {
      const playing = button === current && !audio.paused && !audio.ended;
      button.classList.toggle('playing', playing);
      button.closest('.track').classList.toggle('playing', playing);
      button.setAttribute('aria-pressed', String(playing));
      button.setAttribute('aria-label', (playing ? '暂停 ' : '播放 ') + button.dataset.title);
    });
    tracks.forEach(button => button.addEventListener('click', async () => {
      if (button === current && !audio.paused) { audio.pause(); return; }
      if (button !== current) { current = button; audio.src = button.dataset.src; title.textContent = button.dataset.title; }
      try { await audio.play(); }
      catch { status.textContent = '暂时无法播放，请重试或选择其他曲目。'; sync(); }
    }));
    audio.addEventListener('play', () => { status.textContent = '正在播放：' + current.dataset.title; sync(); });
    audio.addEventListener('pause', () => { status.textContent = audio.ended ? '播放结束。' : '已暂停：' + current.dataset.title; sync(); });
    audio.addEventListener('ended', () => { status.textContent = '播放结束，可选择其他曲目。'; sync(); });
    audio.addEventListener('error', () => { status.textContent = '音频加载失败，请检查文件是否完整。'; sync(); });
  }
  let scheduled = false;
  const scroll = () => {
    const y = window.scrollY;
    siteNav.classList.toggle('scrolled', y > 24);
    topButton.classList.toggle('show', y > 600);
    scheduled = false;
  };
  window.addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(scroll); } }, { passive: true });
  scroll();
  topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' }));
  document.getElementById('year').textContent = String(new Date().getFullYear());
})();
