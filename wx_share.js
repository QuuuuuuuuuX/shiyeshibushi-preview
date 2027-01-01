/* 微信分享 JS-SDK 封装
 * 用法：在页面 <head> 引入本文件，配置 WX_SHARE（title/desc/img/link）
 * 服务端未配置 WX_APPID 时自动跳过（不影响页面）
 */
(function () {
  if (window.__wxShareLoaded) return;
  window.__wxShareLoaded = true;

  var SHARE = {
    title: '是也不是 · AI 推理游戏',
    desc: '来挑战一道海龟汤：对着反常汤面提问，还原完整真相！',
    img: 'https://aihgt.site/icon-512.png',
    link: location.origin + location.pathname,
  };

  window.setWxShare = function (cfg) {
    if (cfg) { for (var k in cfg) if (cfg[k]) SHARE[k] = cfg[k]; }
    initWxShare();
  };

  function initWxShare() {
    if (!window.wx || !window.wx.config) return; // 未加载微信 JSSDK
    var url = encodeURIComponent(location.href.split('#')[0]);
    fetch('/api/wechat/sign?url=' + url).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.enabled) return; // 服务端未配置，跳过
      window.wx.config({
        debug: false,
        appId: d.appId,
        timestamp: d.timestamp,
        nonceStr: d.nonceStr,
        signature: d.signature,
        jsApiList: ['updateAppMessageShareData', 'updateTimelineShareData'],
      });
      window.wx.ready(function () {
        var cfg = {
          title: SHARE.title,
          desc: SHARE.desc,
          link: SHARE.link,
          imgUrl: SHARE.img,
        };
        window.wx.updateAppMessageShareData(cfg);   // 好友/群
        window.wx.updateTimelineShareData(cfg);     // 朋友圈
      });
    }).catch(function () {});
  }

  // 注入微信 JSSDK（国内 CDN）
  function loadSdk() {
    if (window.wx) { initWxShare(); return; }
    var s = document.createElement('script');
    s.src = 'https://res.wx.qq.com/open/js/jweixin-1.6.0.js';
    s.onload = initWxShare;
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') loadSdk();
  else window.addEventListener('load', loadSdk);
})();
