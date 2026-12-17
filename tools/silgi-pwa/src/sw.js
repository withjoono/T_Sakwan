/* 사관 실기 — 오프라인 캐시. 버전을 올리면 새 화면이 받아진다. */
const VERSION = '__VERSION__';
const CACHE = 'sakwan-silgi-' + VERSION;
const FONTS = 'sakwan-silgi-fonts';
const START = '__START__'; // 앱 첫 화면 주소 (이 파일 기준 상대 경로)
const SHELL = [START, './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-64.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== FONTS).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 화면: 인터넷 되면 새로, 안 되면 저장본
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 4000);
        const res = await fetch(req, { signal: ctl.signal });
        clearTimeout(t);
        if (res.ok && !res.redirected) (await caches.open(CACHE)).put(START, res.clone());
        return res;
      } catch (err) {
        return (await caches.match(START)) || Response.error();
      }
    })());
    return;
  }

  // 글꼴: 저장본 먼저, 뒤에서 갱신
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && !res.redirected) caches.open(CACHE).then((c) => c.put(req, res.clone()));
      return res;
    })));
  }
});
