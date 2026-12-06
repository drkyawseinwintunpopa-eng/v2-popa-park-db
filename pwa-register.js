/**
 * Popa Mountain Park PWA Registration & Install Prompt Helper
 * Include <script src="./pwa-register.js"></script> before </body> in all HTML pages.
 */
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });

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
      } catch (err) {
        console.warn('ServiceWorker registration failed:', err);
      }
    });
  }

  // Floating "Install App" Banner
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    if (document.getElementById('popa-pwa-install-banner')) return;
    if (window.matchMedia('(display-mode: standalone)').matches) return;

    const banner = document.createElement('div');
    banner.id = 'popa-pwa-install-banner';
    banner.style.cssText = [
      'position:fixed',
      'bottom:16px',
      'right:16px',
      'z-index:99999',
      'background:#064e3b',
      'color:#ffffff',
      'border:1px solid #f59e0b',
      'border-radius:14px',
      'padding:12px 16px',
      'box-shadow:0 10px 25px rgba(0,0,0,0.35)',
      'display:flex',
      'align-items:center',
      'gap:12px',
      'font-family:sans-serif',
      'font-size:13px'
    ].join(';');

    banner.innerHTML = `
      <div>
        <div style="font-weight:700;color:#fde68a;">ပုပ္ပားတောင်ဥယျာဉ် App</div>
        <div style="font-size:11px;opacity:0.9;">ဖုန်း/ကွန်ပျူတာတွင် App အဖြစ် Install လုပ်ရန်</div>
      </div>
      <button id="popa-pwa-install-btn" style="background:#f59e0b;color:#022c22;border:none;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;">Install</button>
      <button id="popa-pwa-close-btn" style="background:transparent;color:#d1fae5;border:none;font-size:16px;cursor:pointer;padding:2px 6px;">✕</button>
    `;

    document.body.appendChild(banner);

    document.getElementById('popa-pwa-install-btn').addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      banner.remove();
    });

    document.getElementById('popa-pwa-close-btn').addEventListener('click', () => {
      banner.remove();
    });
  });
})();
