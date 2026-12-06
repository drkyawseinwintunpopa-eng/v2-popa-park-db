/**
 * Popa Mountain Park PWA Registration & Install Prompt Helper
 */
(function () {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then((reg) => {
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });

        window.addEventListener('online', () => {
          if (reg.active) {
            reg.active.postMessage({ type: 'FLUSH_SYNC_QUEUE' });
          }
        });
      })
      .catch((err) => {
        console.warn('ServiceWorker registration failed:', err);
      });
  }
})();
