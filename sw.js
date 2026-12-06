/**
 * Popa Mountain Park Database System — GitHub Pages & PWA Service Worker (v3.1.0)
 *
 * 1. SW-1: App Shell Precacher (HTML pages, manifest, offline fallback, icons)
 * 2. SW-2: Static Assets & Fonts Cache Worker (Stale-While-Revalidate for fonts/CSS/CDN)
 * 3. SW-3: Dynamic HTML & Navigation Worker (Network-First with Offline Fallback)
 * 4. SW-4: AD_Db_Sync Background Sync Queue Worker (IndexedDB offline POST replay)
 * 5. SW-5: Periodic Version & Auto-Update Worker (Cache invalidation & client notification)
 * 6. SW-6: Deadline Alert & Push Notification Worker (Scheduled reminders & deep-link open)
 */

const SW_VERSION = 'popa-gh-pwa-v3.1.0';
const SHELL_CACHE = `${SW_VERSION}-shell`;
const STATIC_CACHE = `${SW_VERSION}-static`;
const RUNTIME_CACHE = `${SW_VERSION}-runtime`;

const APP_SHELL_URLS = [
  './',
  './index.html',
  './01_Main_2.html',
  './02_Admin_2.html',
  './03_Operations_2.html',
  './04_Finance_2.html',
  './offline.html',
  './manifest.webmanifest',
  './pwa-register.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg'
];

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
 * SW-1: Install & App Shell Precaching
 * ------------------------------------------------------------------------- */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(async (cache) => {
      for (const url of APP_SHELL_URLS) {
        try {
          await cache.add(url);
        } catch (_) {
          // Skip files not yet uploaded to GitHub Pages
        }
      }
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
 * SW-2, SW-3 & SW-4: Fetch Interception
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

  // SW-3: HTML Navigation -> Network-First with Offline Fallback
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith((async () => {
      try {
        const networkResp = await fetch(req);
        if (networkResp && networkResp.ok) {
          const cache = await caches.open(SHELL_CACHE);
          cache.put(req, networkResp.clone());
        }
        return networkResp;
      } catch (_) {
        const cached = await caches.match(req, { ignoreSearch: true });
        return cached || caches.match('./index.html') || caches.match('./offline.html');
      }
    })());
    return;
  }

  // SW-2: Google Fonts, Tailwind CDN & Static Assets -> Stale-While-Revalidate
  const isStaticAsset =
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('cdn.tailwindcss.com') ||
    /\.(css|js|png|jpg|jpeg|svg|webp|woff2?)$/i.test(url.pathname);

  if (isStaticAsset) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(req);
      const fetchPromise = fetch(req).then((resp) => {
        if (resp && (resp.ok || resp.type === 'opaque')) {
          cache.put(req, resp.clone());
        }
        return resp;
      }).catch(() => cached);
      return cached || fetchPromise;
    })());
    return;
  }

  // Runtime fallback
  event.respondWith((async () => {
    try {
      const resp = await fetch(req);
      if (resp && resp.ok) {
        const cache = await caches.open(RUNTIME_CACHE);
        cache.put(req, resp.clone());
      }
      return resp;
    } catch (_) {
      return caches.match(req);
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
    url: './01_Main_2.html'
  };
  try {
    if (event.data) payload = { ...payload, ...event.data.json() };
  } catch (_) {}

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag: 'popa-park-deadline',
      renotify: true,
      data: { url: payload.url }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './01_Main_2.html';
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
