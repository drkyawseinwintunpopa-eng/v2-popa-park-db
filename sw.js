/**
 * Popa Mountain Park Database System — GitHub Pages & PWA Service Worker (v4.0.0)
 *
 * 1. SW-1: App Shell Precacher (HTML pages, start_url, manifest, icons, offline fallback)
 * 2. SW-2: Static Assets & Fonts Cache Worker (Stale-While-Revalidate with Offline Fallback)
 * 3. SW-3: Dynamic HTML & Navigation Worker (Network-First with Guaranteed HTTP 200 Cache Fallback)
 * 4. SW-4: AD_Db_Sync Background Sync Queue Worker (IndexedDB offline POST replay)
 * 5. SW-5: Periodic Version & Auto-Update Worker (Cache invalidation & client notification)
 * 6. SW-6: Deadline Alert & Push Notification Worker (Scheduled reminders & deep-link open)
 */

const SW_VERSION = 'popa-gh-pwa-v4.0.0';
const SHELL_CACHE = `${SW_VERSION}-shell`;
const STATIC_CACHE = `${SW_VERSION}-static`;
const RUNTIME_CACHE = `${SW_VERSION}-runtime`;

const APP_SHELL_URLS = [
  './',
  './index.html',
  './index.html?source=pwa',
  './01_Main.html',
  './02_Admin.html',
  './03_Operations.html',
  './04_Finance.html',
  './offline.html',
  './manifest.webmanifest',
  './manifest.json',
  './pwa-register.js',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './icon.svg',
  './screenshot-wide.png',
  './screenshot-mobile.png',
  './popa-status-widget.json',
  './popa-status-data.json'
];

const INLINE_OFFLINE_HTML = `<!DOCTYPE html>
<html lang="my">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ပုပ္ပားတောင်ဥယျာဉ် - Offline Mode</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#042f24;color:#ecfdf5;font-family:sans-serif;text-align:center;padding:24px;}
    .box{max-width:420px;background:#064e3b;border:1px solid #f59e0b;border-radius:16px;padding:24px;}
    a{display:inline-block;margin:8px;padding:10px 18px;background:#f59e0b;color:#022c22;font-weight:700;border-radius:8px;text-decoration:none;}
  </style>
</head>
<body>
  <div class="box">
    <h2>ပုပ္ပားတောင်ဥယျာဉ် ဒေတာဘေ့စ်စနစ် (Offline)</h2>
    <p>အင်တာနက် ပြတ်တောက်နေသော်လည်း သိမ်းဆည်းထားသော စနစ်ကို ဆက်လက်အသုံးပြုနိုင်ပါသည်။</p>
    <a href="./index.html">ပင်မစာမျက်နှာ</a>
    <a href="./01_Main.html">AD-Main</a>
  </div>
</body>
</html>`;

/* -------------------------------------------------------------------------
 * SW-4 Helper: IndexedDB Offline Queue for AD_Db_Sync Requests
 * ------------------------------------------------------------------------- */
const SYNC_DB_NAME = 'PopaParkOfflineSyncDB';
const SYNC_STORE_NAME = 'syncQueue';

function openSyncDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(SYNC_DB_NAME, 1);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(SYNC_STORE_NAME)) {
        db.createObjectStore(SYNC_STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function enqueueOfflineSync(url, bodyText) {
  const db = await openSyncDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SYNC_STORE_NAME, 'readwrite');
    tx.objectStore(SYNC_STORE_NAME).add({
      url,
      bodyText,
      queuedAt: Date.now()
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function flushOfflineSyncQueue() {
  const db = await openSyncDB();
  const items = await new Promise((resolve, reject) => {
    const tx = db.transaction(SYNC_STORE_NAME, 'readonly');
    const req = tx.objectStore(SYNC_STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });

  let syncedCount = 0;
  for (const item of items) {
    try {
      const resp = await fetch(item.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: item.bodyText
      });
      if (resp && resp.ok) {
        await new Promise((resolve, reject) => {
          const delTx = db.transaction(SYNC_STORE_NAME, 'readwrite');
          delTx.objectStore(SYNC_STORE_NAME).delete(item.id);
          delTx.oncomplete = () => resolve();
          delTx.onerror = () => reject(delTx.error);
        });
        syncedCount++;
      }
    } catch (_) {
      // Retain in queue until connectivity returns
    }
  }

  if (syncedCount > 0) {
    const clients = await self.clients.matchAll({ type: 'window' });
    for (const client of clients) {
      client.postMessage({ type: 'OFFLINE_SYNC_COMPLETED', count: syncedCount });
    }
  }
}

/* -------------------------------------------------------------------------
 * SW-1: Install & Parallel App Shell Precaching
 * ------------------------------------------------------------------------- */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(async (cache) => {
      await Promise.allSettled(
        APP_SHELL_URLS.map(async (url) => {
          try {
            const resp = await fetch(url, { cache: 'reload' });
            if (resp && resp.ok) {
              await cache.put(url, resp);
            }
          } catch (_) {
            // Skip unavailable optional URLs
          }
        })
      );
    }).then(() => self.skipWaiting())
  );
});

/* -------------------------------------------------------------------------
 * SW-5: Activate & Clean Outdated Cache Versions
 * ------------------------------------------------------------------------- */
self.addEventListener('activate', (event) => {
  const validCaches = new Set([SHELL_CACHE, STATIC_CACHE, RUNTIME_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => !validCaches.has(k)).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* -------------------------------------------------------------------------
 * SW-2, SW-3 & SW-4: Fetch Interception with Guaranteed Offline Responses
 * ------------------------------------------------------------------------- */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // SW-4: Queue Google Apps Script Sync POST requests when offline
  if (req.method === 'POST' && url.hostname.includes('script.google.com')) {
    event.respondWith((async () => {
      const cloned = req.clone();
      try {
        return await fetch(req);
      } catch (_) {
        const bodyText = await cloned.text();
        await enqueueOfflineSync(req.url, bodyText);
        if ('sync' in self.registration) {
          try { await self.registration.sync.register('popa-ad-db-sync'); } catch (__) {}
        }
        return new Response(
          JSON.stringify({ status: 'queued_offline', queuedAt: Date.now() }),
          { status: 202, headers: { 'Content-Type': 'application/json' } }
        );
      }
    })());
    return;
  }

  if (req.method !== 'GET') return;

  // SW-3: HTML Navigation -> Network-First with Guaranteed Cache / HTTP 200 Fallback
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith((async () => {
      try {
        const networkResp = await fetch(req);
        if (networkResp && networkResp.ok) {
          const cache = await caches.open(SHELL_CACHE);
          cache.put(req, networkResp.clone());
        }
        return networkResp;
      } catch (_) {
        const exactMatch = await caches.match(req);
        if (exactMatch) return exactMatch;

        const ignoreSearchMatch = await caches.match(req, { ignoreSearch: true });
        if (ignoreSearchMatch) return ignoreSearchMatch;

        const indexMatch = await caches.match('./index.html');
        if (indexMatch) return indexMatch;

        const rootMatch = await caches.match('./');
        if (rootMatch) return rootMatch;

        const offlinePageMatch = await caches.match('./offline.html');
        if (offlinePageMatch) return offlinePageMatch;

        return new Response(INLINE_OFFLINE_HTML, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      }
    })());
    return;
  }

  // SW-2: Google Fonts, Tailwind CDN & Static Assets -> Stale-While-Revalidate + Safe Offline Fallback
  const isStaticAsset =
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('cdn.tailwindcss.com') ||
    /\.(css|js|png|jpg|jpeg|svg|webp|woff2?|webmanifest|json)$/i.test(url.pathname);

  if (isStaticAsset) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = (await cache.match(req)) || (await caches.match(req, { ignoreSearch: true }));
      const networkFetch = fetch(req).then((resp) => {
        if (resp && (resp.ok || resp.type === 'opaque')) {
          cache.put(req, resp.clone());
        }
        return resp;
      }).catch(() => null);

      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }

      const fresh = await networkFetch;
      if (fresh) return fresh;

      return new Response('', { status: 200, statusText: 'Offline Cached Fallback' });
    })());
    return;
  }

  // Runtime fallback for any other GET request
  event.respondWith((async () => {
    try {
      const resp = await fetch(req);
      if (resp && resp.ok) {
        const cache = await caches.open(RUNTIME_CACHE);
        cache.put(req, resp.clone());
      }
      return resp;
    } catch (_) {
      const cached = await caches.match(req);
      return cached || new Response('', { status: 200, statusText: 'Offline' });
    }
  })());
});

/* -------------------------------------------------------------------------
 * SW-4 & SW-5: Background Sync & Client Messages
 * ------------------------------------------------------------------------- */
self.addEventListener('sync', (event) => {
  if (event.tag === 'popa-ad-db-sync') {
    event.waitUntil(flushOfflineSyncQueue());
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'popa-periodic-check') {
    event.waitUntil(flushOfflineSyncQueue());
  }
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'FLUSH_SYNC_QUEUE') {
    event.waitUntil(flushOfflineSyncQueue());
  }
});

/* -------------------------------------------------------------------------
 * SW-6: Push & Local Deadline Notifications
 * ------------------------------------------------------------------------- */
self.addEventListener('push', (event) => {
  let payload = {
    title: 'ပုပ္ပားတောင်ဥယျာဉ် - ဒေတာဘေ့စ်စနစ်',
    body: 'နေ့စဉ်လုပ်ငန်း သတိပေးချက် အသစ်ရှိပါသည်',
    url: './01_Main.html'
  };
  try {
    if (event.data) payload = { ...payload, ...event.data.json() };
  } catch (_) {}

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      tag: 'popa-park-deadline',
      renotify: true,
      data: { url: payload.url }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './01_Main.html';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
