/* ═══════════════════════════════════════════
 * common.js —— 全站公共工具（降耦合）
 * 提供：esc / escapeHtml（HTML转义，兼容双命名）
 *      toast（轻提示）  track（统计埋点）
 * 用法：各页面 <head> 引入本文件即可，无需重复定义
 * 幂等：重复引入不报错
 * ═══════════════════════════════════════════ */
(function (root) {
  'use strict';
  if (root.__commonLoaded) return;
  root.__commonLoaded = true;

  // ── HTML 转义（兼容 esc / escapeHtml 两个历史命名）──
  var ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) {
    return (s === null || s === undefined) ? '' : String(s).replace(/[&<>"']/g, function (c) { return ENT[c]; });
  }
  root.esc = esc;
  root.escapeHtml = esc;

  // ── 图标基建：emoji → 自绘 SVG 映射 + 渲染 ──
  // 头像/表情/情绪/状态统一在此映射；数据层仍存 emoji（协议不变），仅显示层换图
  var ICON_MAP = {
    // 头像 20 款
    '🦊':'avatar-fox', '🐱':'avatar-cat', '🐼':'avatar-panda', '🦉':'avatar-owl',
    '🐸':'avatar-frog', '🐯':'avatar-tiger', '🐰':'avatar-rabbit', '🐧':'avatar-penguin',
    '🐲':'avatar-dragon', '🦄':'avatar-unicorn', '🐨':'avatar-koala', '🦁':'avatar-lion',
    '🐶':'avatar-dog', '🐵':'avatar-monkey', '🦋':'avatar-butterfly', '🐙':'avatar-octopus',
    '🐢':'avatar-turtle', '🦜':'avatar-parrot', '🐬':'avatar-dolphin', '🦖':'avatar-trex',
    // 表情反应
    '🤔':'face-think', '😂':'face-laugh', '🤣':'face-rofl', '😱':'face-shock',
    '😅':'face-sweat', '👏':'face-clap', '😭':'face-cry', '❤':'face-heart', '❤️':'face-heart',
    '👍':'face-thumbsup', '💡':'face-bulb', '🔥':'face-fire', '🎉':'party',
    // AI 情绪
    '✨':'sparkle', '😵':'mood-stuck',
    // 状态（toast 等纯文本场景自动换图）
    '✅':'check', '❌':'cross', '⭐':'star', '💾':'save', '⚡':'bolt',
    '⚠️':'warn-triangle', '⚠':'warn-triangle'
  };
  var ICON_RE = new RegExp(Object.keys(ICON_MAP).join('|'), 'g');
  // 生成单个图标 <img>；cls: ico(20) / ico-sm(16) / ico-lg(36) / ico-em(1em 随字号)
  function icoTag(name, cls) {
    return '<img src="icons/' + name + '.svg" class="' + (cls || 'ico-sm') + '" alt="">';
  }
  // 把字符串里的已知 emoji 换成对应 SVG（仅用于受控内容，勿用于用户自由输入转义前）
  function renderIcons(str) {
    return String(str === null || str === undefined ? '' : str).replace(ICON_RE, function (e) {
      var n = ICON_MAP[e];
      return n ? icoTag(n) : e;
    });
  }
  root.ICON_MAP = ICON_MAP;
  root.icoTag = icoTag;
  root.renderIcons = renderIcons;

  // ── 轻提示 toast（自动内嵌图标）──
  function toast(msg) {
    var el = root.__toastEl;
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
      // 样式在 theme.css；尚未引入 theme.css 的页面沿用旧内联样式，全站迁移后可删
      if (getComputedStyle(el).position !== 'fixed') {
        el.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.85);color:#fff;padding:12px 20px;border-radius:12px;font-size:13px;z-index:9999;pointer-events:none;transition:opacity .3s;max-width:80vw;text-align:center;line-height:1.5';
      }
      root.__toastEl = el;
    }
    el.innerHTML = renderIcons(msg);
    el.style.opacity = '1';
    clearTimeout(root.__toastTimer);
    root.__toastTimer = setTimeout(function () { el.style.opacity = '0'; }, 1800);
  }
  root.toast = toast;

  // ── 统计埋点（幂等，重复加载只生效一次）──
  var trackStarted = false;
  function track(event) {
    try {
      if (event === 'page') {
        fetch('/api/track?page=' + encodeURIComponent((location.pathname || '/').replace(/\//g, '_') || 'index'), { method: 'GET' }).catch(function(){});
      } else {
        fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: event }) }).catch(function(){});
      }
    } catch (e) {}
  }
  root.track = track;
  // ── 玩家身份：uid 持久化 + 心跳上报（玩家注册表）──
  function playerUid() {
    var uid = null;
    try { uid = localStorage.getItem('turtle_uid'); } catch (e) {}
    if (!uid) {
      uid = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      try { localStorage.setItem('turtle_uid', uid); } catch (e) {}
    }
    return uid;
  }
  root.playerUid = playerUid;
  function heartbeat() {
    var name = '', avatar = '';
    try {
      var p = JSON.parse(localStorage.getItem('turtle_profile') || '{}');
      name = p.name || ''; avatar = p.avatar || '';
    } catch (e) {}
    try {
      fetch('/api/player/heartbeat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: playerUid(), name: name, avatar: avatar })
      }).catch(function () {});
    } catch (e) {}
  }
  function startTrack() {
    if (trackStarted) return;
    trackStarted = true;
    if (document.readyState === 'complete') { track('page'); heartbeat(); }
    else window.addEventListener('load', function () { setTimeout(function () { track('page'); heartbeat(); }, 800); });
  }
  root.startTrack = startTrack;
  // 默认自动上报页面访问（各页行为一致）
  if (document.readyState !== 'loading') startTrack();
  else document.addEventListener('DOMContentLoaded', startTrack);
})(typeof window !== 'undefined' ? window : globalThis);
