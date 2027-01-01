/* 海龟汤 Service Worker — 轻量离线缓存
   策略：
   - 页面导航（HTML）：网络优先，失败回退缓存（保证游戏流程不被旧缓存卡住）
   - 静态资源（图标/字体/JS 题库）：缓存优先，加速二次加载
   - /api/ 请求：永不缓存（游戏数据必须实时）
   更新：每次发新版时改 CACHE 版本号即可强制换新缓存
*/
const CACHE = 'turtle-soup-v13';
const STATIC_ASSETS = [
  './',
  './index.html',
  './game.html',
  './multiplayer.html',
  './community.html',
  './create.html',
  './play.html',
  './profile.html',
  './works.html',
  './theme.css',
  './wx_share.js',
  './vendor/jweixin-1.6.0.js',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png',
  './favicon.ico',
  './manifest.json',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // API 与 WebSocket 不缓存
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/ws/')) return;

  // 页面导航：网络优先
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() =>
          // 回退保护：仅首页离线时回退 index；其他页面不能被 index 内容顶替
          // （否则断网时任意页面都会变成首页，甚至触发首页的强制教学跳转）
          (url.pathname === '/' || url.pathname.endsWith('/index.html'))
            ? caches.match(req).then((hit) => hit || caches.match('./index.html'))
            : caches.match(req).then((hit) => hit || new Response(
                '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:PingFang SC,sans-serif;background:#161009;color:#eabb79;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="text-align:center"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#d0901e" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-bottom:12px"><path d="M5 12.5a10 10 0 0 1 14 0M8.2 15.8a5.4 5.4 0 0 1 7.6 0M12 19.2h.01M4 4l16 16"/></svg><div>网络连接失败，请检查网络后刷新重试</div></div></body>',
                { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }
              ))
        )
    );
    return;
  }

  // 题库/公共数据：网络优先（本地改完题库刷新即生效，不用等版本号）
  if (/\/(soups\.js|soup_examples\.js|badwords\.json|common\.js|cheat\.js|theme\.css|tabbar\.css)$/.test(url.pathname)) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // 其余静态资源：缓存优先
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && url.origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
    )
  );
});
