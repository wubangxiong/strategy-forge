/* 页面内自动重演：在线/下载版打开也能自动播放「方块重建」动画，重建完成后再弹作者二维码。
 * 用法：在入口页 </body> 前加一行
 *   <script src="assets/replay.js" data-click="#btnA@0,#btnB@6000" data-wait="8000"></script>
 * 说明：带 ?auto= 时跳过（本机一键演示驱动会自己触发）；已填过 API Key 的真实用户不打扰；每会话只播一次。 */
(function () {
  'use strict';
  var self = document.currentScript;
  var PLAYED = 'swarm_demo_played';
  var KEYS = ['dquant_ds_key', 'quant_bricks_ds_key', 'ds_api_key', 'tr_ai_v1', 't1k_advcfg'];
  var clicks = ((self && self.getAttribute('data-click')) || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var waitMs = parseInt((self && self.getAttribute('data-wait')) || '1500', 10);

  function param(n) { try { return new URLSearchParams(location.search).get(n); } catch (e) { return null; } }
  function hasKey() {
    try { for (var i = 0; i < KEYS.length; i++) { if (localStorage.getItem(KEYS[i])) return true; } } catch (e) {}
    return false;
  }
  function shouldPlay() {
    if (param('rebuild') === '1') return true;      /* 手动强制播放 */
    if (param('auto') !== null) return false;       /* 本机驱动接管，避免重复 */
    if (hasKey()) return false;                     /* 已填 Key 的真实用户不打扰 */
    try { if (sessionStorage.getItem(PLAYED) === '1') return false; } catch (e) {}
    return true;
  }
  function gateBlocking() {
    var g = document.getElementById('dqGate');
    return !!(g && g.classList.contains('show'));
  }
  function hideQr() {
    try {
      var c = document.getElementById('contactModal'); if (c) c.classList.remove('show');
      var d = document.getElementById('dqContact'); if (d) d.classList.remove('show');
      var m = document.getElementById('modal'); if (m) m.classList.remove('show');
      var q = document.getElementById('qqMask'); if (q) { q.classList.remove('on'); q.setAttribute('aria-hidden', 'true'); q.style.display = 'none'; }
    } catch (e) {}
  }
  function showQr() {
    try {
      if (typeof window.showContact === 'function') { window.showContact(true); return; }
      if (typeof window.openContact === 'function') { window.openContact(); return; }
      var m = document.getElementById('modal');
      if (m) { m.classList.add('show'); return; }
      var c = document.getElementById('contactModal'); if (c) { c.classList.add('show'); return; }
      var q = document.getElementById('qqMask'); if (q) { q.style.display = ''; q.classList.add('on'); q.setAttribute('aria-hidden', 'false'); }
    } catch (e) {}
  }
  function fireClicks() {
    clicks.forEach(function (spec) {
      var parts = spec.split('@');
      var sel = parts[0];
      var delay = parseInt(parts[1] || '0', 10);
      setTimeout(function () {
        try {
          var el = null;
          if (sel.indexOf('text:') === 0) {
            var t = sel.slice(5);
            el = Array.prototype.filter.call(document.querySelectorAll('button,a'), function (b) {
              return (b.textContent || '').replace(/\s+/g, '') === t;
            })[0];
          } else {
            el = document.querySelector(sel);
          }
          if (el) el.click();
        } catch (e) {}
      }, delay);
    });
  }
  function shot() {
    try {
      var w = innerWidth, h = innerHeight;
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d');
      var bg = getComputedStyle(document.body).backgroundColor;
      if (!bg || bg === 'rgba(0, 0, 0, 0)') bg = '#05070d';
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      document.querySelectorAll('canvas').forEach(function (cv) {
        try {
          var r = cv.getBoundingClientRect();
          if (r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < h) g.drawImage(cv, r.left, r.top, r.width, r.height);
        } catch (e) {}
      });
      return c.toDataURL('image/png');
    } catch (e) { return null; }
  }
  var done = false;
  function waitDone(n) {
    if (done || n > 1200) return;
    var host = document.querySelector('swarm-rebuild');
    var txt = '';
    try { txt = host && host.shadowRoot ? host.shadowRoot.textContent : ''; } catch (e) {}
    if (/Rebuilt by/i.test(txt)) {
      done = true;
      setTimeout(function () {
        try {
          var live = host.shadowRoot && host.shadowRoot.querySelector('[data-a="live"]');
          if (live && !live.hidden) live.click();
        } catch (e) {}
        setTimeout(showQr, 700);
      }, 1600);
      return;
    }
    setTimeout(function () { waitDone(n + 1); }, 500);
  }
  function play() {
    if (window.__swarmRebuild) return;
    hideQr();
    try { sessionStorage.setItem(PLAYED, '1'); } catch (e) {}
    var s0 = shot();
    if (s0) window.__swarmShot = s0;
    var s = document.createElement('script');
    s.src = 'assets/swarm.js';
    s.onerror = function () { console.warn('[swarm] 重演脚本加载失败'); };
    document.head.appendChild(s);
    waitDone(0);
  }
  var started = false;
  function tick(n) {
    if (started || !shouldPlay()) return;
    if (gateBlocking()) { if (n < 120) setTimeout(function () { tick(n + 1); }, 700); return; }
    var body = document.body;
    var ok = body && body.innerText.length > 260 && (document.querySelector('canvas') || document.querySelector('svg'));
    if (!ok) { if (n < 120) setTimeout(function () { tick(n + 1); }, 700); return; }
    started = true;
    setTimeout(play, waitMs);
  }
  function boot() {
    if (!shouldPlay()) return;
    fireClicks();
    setTimeout(function () { tick(0); }, 1800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
