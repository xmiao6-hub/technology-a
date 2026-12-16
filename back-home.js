/* Floating "back to index" button, shared by every project page. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '#back-home{position:fixed;right:14px;top:14px;z-index:2147483000;display:flex;align-items:center;gap:8px;' +
    'height:34px;padding:0 14px 0 10px;font:500 11px/1 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.14em;' +
    'color:#111316;text-decoration:none;background:rgba(245,246,247,.78);border:1px solid rgba(17,19,22,.4);' +
    'clip-path:polygon(0 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%);' +
    'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:background .2s,color .2s;}' +
    '#back-home:hover,#back-home:focus-visible{background:#111316;color:#f5f6f7;outline:none;}' +
    '#back-home svg{width:14px;height:14px;flex:none}' +
    '@media (prefers-reduced-motion:reduce){#back-home{transition:none}}';
  document.head.appendChild(css);
  var a = document.createElement('a');
  a.id = 'back-home';
  a.href = '../index.html';
  a.title = 'Back to index · 返回首页';
  a.setAttribute('aria-label', 'Back to index');
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>INDEX';
  if (/project3/.test(location.pathname)) { a.style.top = 'auto'; a.style.right = 'auto'; a.style.left = '14px'; a.style.bottom = '14px'; }
  var add = function () { document.body.appendChild(a); };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
