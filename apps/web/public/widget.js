/*!
 * autchat chat widget. Add to any site:
 *   <script src="https://YOUR-AUTCHAT-SITE/widget.js" data-key="pk_live_..." async></script>
 * Options (all optional): data-api (API base, default <script origin>/v1/api), data-title, data-color, data-open="true".
 * The widget talks to the autchat widget REST API with the public key. It never holds a secret.
 */
(function () {
  var script = document.currentScript || document.querySelector('script[data-key][src*="widget.js"]');
  if (!script) return;
  var key = script.getAttribute('data-key');
  if (!key) return console.warn('[autchat] data-key is missing');
  var origin = new URL(script.src, location.href).origin;
  var api = (script.getAttribute('data-api') || origin + '/v1/api').replace(/\/$/, '');
  var title = script.getAttribute('data-title') || 'Chat with us';
  var color = script.getAttribute('data-color') || '#1d71ea';
  var STORE = 'autchat_widget_' + key;
  var SVG = function (d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var ICON = {
    chat: SVG('M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z'),
    close: SVG('M6 6l12 12M18 6 6 18'),
    send: SVG('M12 19V5M5 12l7-7 7 7')
  };
  var state = { conv: null, seen: {}, seq: 0, open: false, timer: null };
  try { state.conv = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) {}

  function call(method, path, body, token) {
    var headers = { 'Content-Type': 'application/json', 'x-public-key': key };
    if (token) headers.Authorization = 'Bearer ' + token;
    return fetch(api + path, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) {
        if (!r.ok || !j) throw new Error((j && j.error && j.error.message) || 'Could not reach support.');
        return j; }); });
  }

  var host = document.createElement('div');
  host.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483000';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    '*{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,sans-serif}' +
    '.fab{width:54px;height:54px;border-radius:50%;border:0;background:' + color + ';color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.28)}' +
    '.panel{display:none;position:absolute;right:0;bottom:66px;width:min(360px,calc(100vw - 40px));height:min(520px,calc(100vh - 120px));background:#fff;color:#141415;border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.3);flex-direction:column;overflow:hidden}' +
    '.panel.open{display:flex}' +
    'header{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:#141415;color:#fff;font-weight:700}' +
    'header button{border:0;background:none;color:#fff;cursor:pointer;display:grid;place-items:center;padding:4px}' +
    '.list{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:#f6f5f4}' +
    '.m{margin:0;max-width:84%;padding:9px 13px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-break:break-word}' +
    '.me{align-self:flex-end;background:' + color + ';color:#fff}.bot{align-self:flex-start;background:#fff;border:1px solid #e5e2e0}' +
    '.team{align-self:flex-start;background:#eaf2ff;border:1px solid #c9dcfb}.sys{align-self:center;color:#6b6866;font-size:12.5px;text-align:center}' +
    'form{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e2e0}' +
    'input{flex:1;min-width:0;padding:10px 14px;border:1px solid #d9d6d3;border-radius:999px;font:inherit;font-size:16px;outline:none}input:focus{border-color:' + color + '}' +
    'form button{width:40px;height:40px;border-radius:50%;border:0;background:#141415;color:#fff;display:grid;place-items:center;cursor:pointer}' +
    'form button:disabled{opacity:.4}small{text-align:center;color:#8a8685;font-size:11px;padding:0 0 8px}' +
    '</style>' +
    '<section class="panel" role="dialog" aria-label="' + title + '"><header><span></span><button type="button" aria-label="Close">' + ICON.close + '</button></header>' +
    '<div class="list" aria-live="polite"></div>' +
    '<form><input aria-label="Message" placeholder="Type a message" maxlength="2000"><button aria-label="Send" disabled>' + ICON.send + '</button></form>' +
    '<small>Powered by autchat</small></section>' +
    '<button class="fab" type="button" aria-label="Open chat">' + ICON.chat + '</button>';
  root.querySelector('header span').textContent = title;
  var panel = root.querySelector('.panel'), list = root.querySelector('.list'), input = root.querySelector('input');
  var send = root.querySelector('form button'), fab = root.querySelector('.fab');

  function add(cls, text, id) {
    if (id) { if (state.seen[id]) return; state.seen[id] = 1; }
    var p = document.createElement('p'); p.className = 'm ' + cls; p.textContent = text; list.appendChild(p);
    list.scrollTop = list.scrollHeight;
  }
  add('bot', 'Hi! How can we help?');

  // Loads the conversation from the server. Used on open, every few seconds, and once on page load,
  // so a returning visitor sees the whole earlier chat (their own messages included).
  function poll(force) {
    if (!state.conv || (!state.open && !force)) return;
    call('GET', '/widget/conversations/' + state.conv.id + '/messages?after=' + state.seq, null, state.conv.token).then(function (r) {
      (r.data || []).forEach(function (m) {
        state.seq = Math.max(state.seq, m.seq);
        var cls = m.sender_type === 'visitor' ? 'me' : m.sender_type === 'human' ? 'team' : m.sender_type === 'ai' ? 'bot' : 'sys';
        add(cls, m.text, m.id);
      });
    }).catch(function () {});
  }
  function toggle(open) {
    state.open = open; panel.classList.toggle('open', open);
    fab.innerHTML = open ? ICON.close : ICON.chat; fab.setAttribute('aria-label', open ? 'Close chat' : 'Open chat');
    clearInterval(state.timer);
    if (open) { input.focus(); poll(); state.timer = setInterval(poll, 3000); }
  }
  fab.addEventListener('click', function () { toggle(!state.open); });
  root.querySelector('header button').addEventListener('click', function () { toggle(false); });
  input.addEventListener('input', function () { send.disabled = !input.value.trim(); });
  root.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim(); if (!text) return;
    input.value = ''; send.disabled = true; add('me', text);
    var ensure = state.conv ? Promise.resolve() :
      call('POST', '/widget/conversations', { name: 'Website visitor' }).then(function (c) {
        state.conv = { id: c.id, token: c.visitor_token }; localStorage.setItem(STORE, JSON.stringify(state.conv)); });
    ensure.then(function () {
      return call('POST', '/widget/conversations/' + state.conv.id + '/messages', { text: text, client_msg_id: 'c' + Date.now() }, state.conv.token);
    }).then(function (r) {
      if (r.id) state.seen[r.id] = 1;
      if (r.assistant_reply && r.assistant_reply.text) add('bot', r.assistant_reply.text, r.assistant_reply.id);
      else add('sys', 'Sent. A teammate will reply soon.');
    }).catch(function (err) {
      state.conv = null; localStorage.removeItem(STORE); add('sys', err.message || 'Something went wrong.');
    });
  });
  document.body.appendChild(host);
  if (state.conv) poll(true);
  if (script.getAttribute('data-open') === 'true') toggle(true);
})();
