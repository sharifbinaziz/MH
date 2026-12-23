// Mobile menu toggle
const mobileMenuBtn = document.querySelector('.mobile-menu');
if (mobileMenuBtn) {
  const navList = document.querySelector('nav ul');
  const setMenu = function (open) {
    navList.classList.toggle('show', open);
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  mobileMenuBtn.addEventListener('click', function () { setMenu(!navList.classList.contains('show')); });
  navList.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('header')) setMenu(false);
  });
}

// Login (checked on the server)
async function handleLogin(event, role) {
  event.preventDefault();
  const form = event.target;
  const btn = form.querySelector('button');
  btn.disabled = true;
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, email: form.email.value.trim(), password: form.password.value })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      window.location.href = data.redirect;
    } else {
      alert((window.mhT || String)(data.error || 'Login failed.'));
    }
  } catch (e) {
    alert((window.mhT || String)('Network error. Please try again.'));
  } finally {
    btn.disabled = false;
  }
}

// Dashboard check (the server also blocks these pages without a valid session)
async function checkAuth(requiredRole) {
  try {
    const res = await fetch('/api/me');
    const me = res.ok ? await res.json() : null;
    if (!me || me.role !== requiredRole) throw new Error('denied');
  } catch (e) {
    window.location.href = 'login.html';
  }
}

// Logout
async function logout() {
  try { await fetch('/api/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); } catch (e) {}
  window.location.href = 'index.html';
}


// ---- Install the website as a phone app (shown on every page) ----
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});

  // The admin page has its own install button in its header
  if (document.getElementById('install-btn')) return;
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return;
  try { if (localStorage.getItem('mh_install_dismissed') === '1') return; } catch (e) {}

  var deferredPrompt = null;
  var bar = document.createElement('div');
  bar.id = 'mh-install';
  bar.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9999;display:flex;align-items:center;gap:4px;background:#ffca28;border-radius:50px;box-shadow:0 8px 24px rgba(0,0,0,.3);font-family:Poppins,Arial,sans-serif;';
  var btn = document.createElement('button');
  btn.textContent = 'Install app';
  btn.style.cssText = 'background:none;border:none;color:#0d47a1;font-weight:700;font-size:.95rem;padding:12px 8px 12px 18px;cursor:pointer;';
  var close = document.createElement('button');
  close.textContent = '×';
  close.setAttribute('aria-label', 'Dismiss');
  close.style.cssText = 'background:none;border:none;color:#0d47a1;font-size:1.3rem;line-height:1;padding:8px 14px 8px 4px;cursor:pointer;';
  bar.appendChild(btn); bar.appendChild(close);
  document.body.appendChild(bar);

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; });
  window.addEventListener('appinstalled', function () { bar.remove(); });
  close.onclick = function () {
    bar.remove();
    try { localStorage.setItem('mh_install_dismissed', '1'); } catch (e) {}
  };
  btn.onclick = async function () {
    if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; return; }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var bn = document.documentElement.lang === 'bn';
    alert(bn
      ? (ios ? 'ইনস্টল করতে: Safari-র Share বাটনে চাপুন, তারপর "Add to Home Screen"।'
             : 'ইনস্টল করতে: ব্রাউজারের মেনু (তিন ডট) খুলে "Install app" বা "Add to Home screen" চাপুন।')
      : ios
      ? 'To install: tap the Share button in Safari, then "Add to Home Screen".'
      : 'To install: open your browser menu (three-dot menu) and tap "Install app" or "Add to Home screen".');
  };
})();
