// Mobile menu toggle
const mobileMenuBtn = document.querySelector('.mobile-menu');
if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener('click', function() {
    document.querySelector('nav ul').classList.toggle('show');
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
      alert(data.error || 'Login failed.');
    }
  } catch (e) {
    alert('Network error. Please try again.');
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
