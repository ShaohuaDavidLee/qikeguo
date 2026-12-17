/* 两套风格的切换：文艺复兴版（默认）/ 草诀歌版。
   选择记在 localStorage；地址栏 ?style=sketch 可直接打开草诀歌版。 */
(() => {
  'use strict';

  const root = document.documentElement;
  const KEY = 'qkg-style';
  const buttons = [...document.querySelectorAll('[data-style]')];
  const meta = document.querySelector('meta[name="theme-color"]');
  const paper = { sketch: '#e5e5e5', renaissance: '#f7f7f4' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const current = () => (root.dataset.theme === 'renaissance' ? 'renaissance' : 'sketch');

  function sync() {
    const style = current();
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === style)));
    if (meta) meta.content = paper[style];
  }

  function apply(style) {
    if (style === 'renaissance') root.dataset.theme = style;
    else delete root.dataset.theme;
    sync();
  }

  function remember(style) {
    try { localStorage.setItem(KEY, style); } catch (e) { /* 隐私模式下不记也无妨 */ }
    const url = new URL(location.href);
    if (style === 'sketch') url.searchParams.set('style', style);
    else url.searchParams.delete('style');
    history.replaceState(history.state, '', url);
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const style = button.dataset.style;
      if (style === current()) return;
      remember(style);
      if (document.startViewTransition && !calm.matches) {
        document.startViewTransition(() => apply(style));
      } else {
        apply(style);
      }
    });
  });

  sync();
})();
