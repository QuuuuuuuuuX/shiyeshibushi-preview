/* 依赖 common.js（playerUid）与 theme.css */
(function () {
  'use strict';
  if (window.__extLoaded) return;
  window.__extLoaded = true;

  var KEY = 'turtle_god', KEY_UID = 'turtle_god_uid';
  var DIGEST = 'b93435ec8cab2af52251115bab25d0a8f7dd0efc0b7e8d245a3dc4387c4e7157'; // 校验值
  var LINK = 'a[href*="beian.miit.gov.cn"]';
  var TAPS = 7, GAP = 600, SPAN = 3500;

  function active() {
    try { return localStorage.getItem(KEY) === '1' && localStorage.getItem(KEY_UID) === playerUid(); }
    catch (e) { return false; }
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (tag === 'button') n.type = 'button';
    if (text) n.textContent = text;
    return n;
  }

  function digest(text) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      return Array.from(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }

  /* ── 页面按钮 ── */
  var peek = null; // { node, off }

  function unmount() {
    if (!peek) return;
    peek.off();
    peek.node.remove();
    peek = null;
  }

  function mount() {
    var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
    var anchor = document.getElementById('revealBtn'), card = document.getElementById('truthCard');
    if (peek || !anchor || !card || (page !== 'game' && page !== 'play')) return;

    var btn = el('button', 'btn btn-block', '看汤底');
    btn.style.cssText = 'margin-top:var(--space-1);color:var(--muted);font-size:var(--text-xs);font-weight:400';
    var off = function () {};

    if (page === 'game') {
      // 只切换卡片显隐，不触碰对局状态
      var shown = function () { return card.style.display !== 'none'; };
      var label = function () { btn.textContent = shown() ? '收起汤底' : '看汤底'; };
      var watcher = new MutationObserver(label);
      watcher.observe(card, { attributes: true, attributeFilter: ['style'] });
      btn.onclick = function () { card.style.display = shown() ? 'none' : 'block'; };
      off = function () {
        watcher.disconnect();
        if (!revealed) card.style.display = 'none';
      };
      label();
    } else {
      btn.style.marginTop = '0';
      btn.onclick = function () { if (typeof window.revealTruth === 'function') window.revealTruth(); };
    }
    anchor.parentNode.insertAdjacentElement('afterend', btn);
    peek = { node: btn, off: off };
  }

  function sync() { if (active()) mount(); else unmount(); }

  /* ── 弹窗 ── */
  var overlay = null, lastFocus = null;

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  function actions(a, b) {
    var row = el('div');
    row.style.cssText = 'display:flex;gap:var(--space-2);margin-top:var(--space-4)';
    a.style.flex = b.style.flex = '1';
    row.append(a, b);
    return row;
  }

  function render(box) {
    box.textContent = '';
    if (active()) {
      var text = el('p', '', '超级管理员模式已开启');
      text.style.cssText = 'margin:0;text-align:center;font-size:var(--text-base);color:var(--gold-light)';
      var quit = el('button', 'btn btn-danger', '退出作弊模式'), shut = el('button', 'btn btn-ghost', '关闭');
      quit.style.cssText = shut.style.cssText = 'padding-inline:var(--space-2);font-size:var(--text-sm);white-space:nowrap';
      quit.onclick = function () {
        try { localStorage.removeItem(KEY); localStorage.removeItem(KEY_UID); } catch (e) {}
        sync();
        close();
      };
      shut.onclick = close;
      box.append(text, actions(shut, quit));
      shut.focus();
      return;
    }

    var form = el('form'), input = el('input', 'input'), err = el('div');
    // 用文本框加遮罩，避免浏览器弹出「保存密码」
    input.type = 'text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('aria-label', '口令');
    input.placeholder = '口令';
    input.style.setProperty('-webkit-text-security', 'disc');
    err.setAttribute('role', 'alert');
    err.style.cssText = 'min-height:1.5em;margin-top:var(--space-2);font-size:var(--text-sm);line-height:1.5;color:var(--danger)';
    var ok = el('button', 'btn btn-primary', '确认'), cancel = el('button', 'btn btn-ghost', '取消');
    ok.type = 'submit';
    cancel.onclick = close;
    input.oninput = function () { err.textContent = ''; };

    form.onsubmit = function (e) {
      e.preventDefault();
      if (ok.disabled) return;
      if (!window.crypto || !crypto.subtle) { err.textContent = '当前环境不支持'; return; }
      ok.disabled = true;
      digest('hy-god-' + input.value).then(function (hex) {
        if (!overlay || !box.isConnected) return;
        ok.disabled = false;
        if (hex !== DIGEST) { err.textContent = '口令不对'; input.select(); return; }
        localStorage.setItem(KEY, '1');
        localStorage.setItem(KEY_UID, playerUid());
        sync();
        render(box);
      }).catch(function () { ok.disabled = false; err.textContent = '操作失败，请重试'; });
    };
    form.append(input, err, actions(cancel, ok));
    box.append(form);
    input.focus();
  }

  function open() {
    if (overlay) return;
    lastFocus = document.activeElement;
    overlay = el('div', 'modal-overlay show');
    var box = el('div', 'modal-box');
    box.style.maxWidth = '320px';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '验证');
    overlay.append(box);
    overlay.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Escape') close(); };
    document.body.append(overlay);
    render(box);
  }

  /* ── 连击识别 ──
     链接是新标签打开的，首击立即跳转就无法继续点，所以跳转推迟到确认没有后续点击 */
  var taps = [], timer = 0;

  function go(href) {
    var w = window.open(href, '_blank');
    if (w) w.opener = null;
    else location.href = href;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest(LINK);
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    clearTimeout(timer);
    var now = Date.now();
    if (taps.length && now - taps[taps.length - 1] >= GAP) taps = [];
    taps.push(now);
    taps = taps.filter(function (t) { return now - t <= SPAN; });
    if (taps.length >= TAPS) { taps = []; open(); return; }
    timer = setTimeout(function () { taps = []; go(a.href); }, GAP);
  }, true);

  function init() {
    // 关掉双击缩放，否则手机上连点会被识别成缩放
    document.querySelectorAll(LINK).forEach(function (a) { a.style.touchAction = 'manipulation'; });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('pageshow', function (e) { if (e.persisted) sync(); });
})();
