/* 预览站专用：拦截 /api/* 返回演示数据（真实站点请勿引用） */
(function () {
  if (window.__mockApiLoaded) return;
  window.__mockApiLoaded = true;
  var orig = window.fetch ? window.fetch.bind(window) : null;
  if (!orig) return;
  var MS = Date.now();
  var SOUP = {
    id: 'hiccup', title: '酒吧要水', diff: '入门', type1: '清汤', type2: '本格',
    surface: '一个男人走进酒吧，向酒保要了一杯水。酒保却掏出一把枪指着他。男人说了一声“谢谢”，然后离开。发生了什么？',
    truth: '男人打嗝不止，想喝水压一压；酒保用枪吓他，打嗝被吓停了，所以他说谢谢。',
    clues: ['男人的打嗝停了', '酒保不是抢劫', '枪里没有子弹'],
    chat: [{ q: '男人是被吓到了吗？', a: '是', note: '确实被吓到了' }, { q: '酒保是坏人吗？', a: '不是', note: '' }]
  };
  var POSTS = [
    { id: 'demo1', author: '海钺', author_avatar: '🦊', ts: MS - 3600000, content: '第一次发帖，这道题很经典，大家来试试～', likes: 12, plays: 34, soup: SOUP },
    { id: 'demo2', author: 'Robin', author_avatar: '🐱', ts: MS - 86400000, content: '今天想到一个特别好玩的画面，做成题目了', likes: 5, plays: 7, soup: SOUP },
    { id: 'demo3', author: '朋友', author_avatar: '🐼', ts: MS - 5 * 86400000, content: '', likes: 0, plays: 0, soup: SOUP }
  ];
  var LOBBY = [
    { code: 'A1B2', host_name: '海钺', puzzle_title: '酒吧要水', players: 2, max_players: 8, status: 'waiting' },
    { code: 'C3D4', host_name: 'Robin', puzzle_title: '灯塔', players: 4, max_players: 8, status: 'playing' }
  ];
  var MOCKS = [
    { re: /\/api\/ping$/, fn: function () { return { ok: true, ai: true }; } },
    { re: /\/api\/daily$/, fn: function () { return { date: new Date().toISOString().slice(0, 10), title: '酒吧要水', diff: '入门', type1: '清汤' }; } },
    { re: /\/api\/posts\/[^/]+\/ask$/, fn: function () { return { ans: '是', note: '（演示数据）方向对，再想想', clueIndex: 0 }; } },
    { re: /\/api\/posts\/[^/]+\/guess$/, fn: function () { return { correct: false, feedback: '（演示数据）还没猜中' }; } },
    { re: /\/api\/posts\/[^/]+$/, fn: function () { return POSTS[0]; } },
    { re: /\/api\/posts$/, fn: function (m) { return m === 'POST' ? { ok: true, id: 'demo-' + Date.now() } : POSTS; } },
    { re: /\/api\/posts\/like$/, fn: function () { return { ok: true, likes: 13 }; } },
    { re: /\/api\/host$/, fn: function () { return { ans: '是', note: '（演示数据）这一步推理方向不错', clueIndex: 0, mood: 'insight' }; } },
    { re: /\/api\/rooms\/lobby$/, fn: function () { return LOBBY; } },
    { re: /\/api\/room\/soups$/, fn: function () { return { soups: [{ id: 'hiccup', title: '酒吧要水' }, { id: 'lighthouse', title: '灯塔' }] }; } },
    { re: /\/api\/room\/(create|join)$/, fn: function () { return { ok: true, code: 'A1B2', room: { code: 'A1B2', status: 'waiting', players: [] } }; } },
    { re: /\/api\/stats$/, fn: function () { return { players: 128, soups: 82 }; } },
    { re: /^\/api\//, fn: function () { return { ok: true }; } }
  ];
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
    if (path.indexOf('/api/') !== 0) return orig(input, init);
    var method = (init && init.method) || 'GET';
    for (var i = 0; i < MOCKS.length; i++) {
      if (MOCKS[i].re.test(path)) {
        var body = MOCKS[i].fn(method, path);
        return Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }));
      }
    }
    return orig(input, init);
  };
})();
