(function () {
  var el = document.currentScript;
  var campaign = el && el.getAttribute('data-campaign');
  if (!campaign || window.sled) return;
  var api = new URL(el.src).origin;
  var memory = {};

  function get(key) {
    try { return localStorage.getItem(key) || memory[key]; } catch (e) { return memory[key]; }
  }
  function set(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    return Array.from(b, function (x, i) {
      return ([4, 6, 8, 10].indexOf(i) > -1 ? '-' : '') + (x + 256).toString(16).slice(1);
    }).join('');
  }
  // text/plain keeps this a "simple" request, so the browser skips the CORS preflight
  function send(path, ref) {
    return fetch(api + path, {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ campaign: campaign, ref: ref, visitor: visitor })
    }).then(function (r) { return r.ok ? r.json() : { ok: false }; })
      .catch(function () { return { ok: false }; });
  }

  var refKey = 'sled_ref_' + campaign;
  var visitor = get('sled_visitor') || uuid();
  var ref = new URLSearchParams(location.search).get('ref');
  var ready = Promise.resolve();

  if (ref) {
    ready = send('/api/visit', ref).then(function (res) {
      // Only keep a ref the server knows. Other sites add their own ?ref= values.
      if (res.ok) { set('sled_visitor', visitor); set(refKey, ref); }
    });
  }

  window.sled = {
    signup: function () {
      return ready.then(function () {
        var saved = get(refKey);
        return saved ? send('/api/signup', saved) : { ok: false };
      });
    }
  };
})();
