// "Get notices" band: students subscribe to browser notifications.
(function () {
  var home = document.querySelector('footer'), dash = document.querySelector('.dashboard');
  if (!home && !dash) return;
  var box = document.createElement('section');
  box.className = 'subscribe';
  box.innerHTML = '<div class="container"><div><h3>Notices from Mentors Hub</h3><p>Subscribe to get class, exam and admission notices on this device.</p><p class="sub-msg" role="status"></p></div><button type="button">Subscribe</button></div>';
  if (dash) dash.appendChild(box); else home.parentNode.insertBefore(box, home);
  var btn = box.querySelector('button'), msg = box.querySelector('.sub-msg'), on = false;
  var show = function () { btn.textContent = on ? 'Unsubscribe' : 'Subscribe'; };
  var post = function (url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error); }); });
  };
  if (!('serviceWorker' in navigator) || !window.PushManager || !window.Notification) {
    btn.disabled = true;
    msg.textContent = 'On iPhone, add this site to your Home Screen first, then subscribe.';
    return;
  }
  var saved = function () { try { return localStorage.getItem('mh_notice') === '1'; } catch (e) { return false; } };
  var save = function (v) { try { localStorage.setItem('mh_notice', v ? '1' : '0'); } catch (e) {} };
  navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); })
    .then(function (s) { on = !!s && saved(); show(); });

  btn.onclick = async function () {
    btn.disabled = true; msg.textContent = '';
    try {
      var reg = await navigator.serviceWorker.ready;
      if (on) {
        // Only remove from the notice list; admin alerts may share this browser's subscription
        var cur = await reg.pushManager.getSubscription();
        if (cur) await post('/api/notice/unsubscribe', { endpoint: cur.endpoint });
        on = false; msg.textContent = 'You will not get notices on this device.';
      } else {
        if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications were not allowed.');
        var res = await fetch('/api/notice/key'), d = await res.json();
        if (!res.ok) throw new Error(d.error);
        var raw = atob(d.key.replace(/-/g, '+').replace(/_/g, '/'));
        var sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, function (c) { return c.charCodeAt(0); }) });
        await post('/api/notice/subscribe', { endpoint: sub.endpoint });
        on = true; msg.textContent = 'Subscribed. You will get our notices here.';
      }
      save(on);
    } catch (e) { msg.textContent = e.message || 'Could not subscribe. Please try again.'; }
    btn.disabled = false; show();
  };
})();
