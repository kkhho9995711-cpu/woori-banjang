/* 우리동네반장 PWA 서비스워커 (2026-12-18 승인 시안)
   - 앱 껍데기(HTML·아이콘·manifest·CSS/JS)를 캐시해 두어, 신호가 약해도 바로 열리게 합니다.
   - 화면(HTML)과 파일 모두 네트워크 우선(최신 내용) — 끊겼을 때만 캐시로 엽니다.
   - 외부 요청(구글 폼 등)은 그대로 통과시킵니다. */
const CACHE = 'wb-app-shell-20261220-223343';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './logo.png',
  './app-shell.css',
  './app-shell.js',
  './fonts/Jua-Regular.ttf',
  './pwa-install.css',
  './pwa-install.js',
  './icons/icon.svg',
  './icons/icon-96.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon-180.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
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
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; // 구글 폼 등 외부는 손대지 않음

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          try { const cp = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', cp)); } catch (err) {}
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  /* 파일도 네트워크 우선 — 온라인이면 새 파일을 바로 받고, 끊기면 캐시로 엽니다. */
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          try { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); } catch (err) {}
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
