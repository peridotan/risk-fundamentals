/* Adapted from Business & Security Fundamentals v1.0.2, Copyright (c) 2026 peridotan, MIT. See LICENSE-MIT.txt. */
'use strict';
(() => {
  const KEY = 'rf-progress-v1';
  const valid = n => Number.isInteger(n) && n >= 1 && n <= 6;
  const pages = [...document.querySelectorAll('[data-page]')];
  const shell = document.getElementById('shell');
  const status = document.getElementById('status');
  let saved = new Set(), available = true, statusTimer;
  function read() {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return new Set();
    let list;
    try { list = JSON.parse(raw); } catch { return new Set(); }
    return new Set(Array.isArray(list) ? list.filter(valid) : []);
  }
  try { saved = read(); } catch { available = false; }
  function announce(message) {
    clearTimeout(statusTimer); status.textContent = message;
    statusTimer = setTimeout(() => { status.textContent = ''; }, 3400);
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify([...saved].sort((a,b)=>a-b))); }
    catch { available = false; }
    renderProgress();
  }
  function renderProgress() {
    document.querySelectorAll('[data-storage-warning]').forEach(el => {el.hidden = available;});
    document.querySelectorAll('[data-progress-count]').forEach(el => {el.textContent = saved.size + ' / 6';});
    document.querySelectorAll('[data-progress]').forEach(el => {el.value = saved.size;});
    document.querySelectorAll('[data-completion]').forEach(el => {el.hidden = !saved.has(Number(el.dataset.completion));});
    document.querySelectorAll('[data-mark]').forEach(el => {
      const done = saved.has(Number(el.dataset.mark));
      el.setAttribute('aria-pressed', String(done));
      el.textContent = done ? '✓ 学習済み（クリックで解除）' : 'このテーマを学習済みにする';
    });
    const next = [1,2,3,4,5,6].find(n => !saved.has(n));
    const resume = document.querySelector('[data-resume]');
    resume.href = '#theme-' + (next || 1);
    resume.textContent = saved.size === 6 ? 'もう一度学ぶ →' : saved.size > 0 ? '未学習のテーマへ →' : '最初のテーマから学ぶ →';
    document.querySelector('[data-reset]').disabled = saved.size === 0;
  }
  function pageFromHash() {
    const id = location.hash.slice(1);
    return (id === 'summary' || /^theme-[1-6]$/.test(id)) ? id : 'home';
  }
  function route(focus = true) {
    const id = pageFromHash();
    const home = id === 'home';
    pages.forEach(page => {page.hidden = page.dataset.page !== id;});
    shell.classList.toggle('is-home', home);
    document.querySelectorAll('[data-theme-link]').forEach(el => {
      if (el.getAttribute('href') === '#' + id) el.setAttribute('aria-current','page');
      else el.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-summary-link]').forEach(el => {
      if (id === 'summary') el.setAttribute('aria-current','page');
      else el.removeAttribute('aria-current');
    });
    document.querySelectorAll('.mobile-menu').forEach(el => {el.open=false;});
    document.querySelectorAll('[data-mobile-current]').forEach(el => {el.textContent=home?'':id==='summary'?'（まとめ）':'（テーマ '+id.slice(-1)+' / 6）';});
    const page = document.getElementById(id);
    const heading = page.querySelector('h1');
    document.title = home ? 'Risk Fundamentals' : heading.textContent + ' | RF';
    if (focus) { heading.focus({preventScroll:true}); window.scrollTo(0,0); }
  }
  document.querySelectorAll('[data-js]').forEach(el => {el.hidden=false;});
  document.querySelectorAll('[data-mark]').forEach(el => el.addEventListener('click', () => {
    const n = Number(el.dataset.mark);
    if (!valid(n)) return;
    if (saved.has(n)) {saved.delete(n); persist(); announce('学習済みを解除しました。'+(!available?'（この閲覧中のみ）':''));}
    else {saved.add(n); persist(); announce('テーマ '+n+' を学習済みにしました。'+(!available?'（この閲覧中のみ）':''));}
  }));
  document.querySelector('[data-reset]').addEventListener('click', () => {
    if (!saved.size) return;
    if (!confirm('全テーマの学習進捗をリセットしますか？')) return;
    saved.clear(); persist(); announce('学習進捗をリセットしました。');
    document.querySelector('[data-resume]').focus({preventScroll:true});
  });
  window.addEventListener('hashchange', () => {
    if(location.hash === '#main') return;
    route();
  });
  document.querySelector('.skip-link').addEventListener('click', e => { e.preventDefault(); document.getElementById('main').focus(); });
  window.addEventListener('storage', e => {
    if (e.key === KEY || e.key === null) {
      try {saved=read();available=true;renderProgress();} catch {available=false;renderProgress();}
    }
  });
  // In-page links to the current theme/contents/summary should still close the compact menu.
  document.querySelectorAll('a[href^="#"]').forEach(el=>el.addEventListener('click', () => {
    if(el.getAttribute('href') === location.hash && (el.getAttribute('href') === '#home' || el.getAttribute('href') === '#summary' || /^#theme-[1-6]$/.test(location.hash))) route();
  }));
  renderProgress();route(false);
  if (!available) announce('学習進捗はこの閲覧中のみ記録されます。');
})();
