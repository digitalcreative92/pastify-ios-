/* dc-lite: motor mínimo para las pantallas .dc.html de Pastify (sin servidor ni red). */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([\w$.]+)\s*\}\}/g;
  var ONE = /^\s*\{\{\s*([\w$.]+)\s*\}\}\s*$/;

  function look(scope, path) {
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function str(scope, s) {
    return s.replace(HOLE, function (_, p) { var v = look(scope, p); return v == null || v === false ? '' : String(v); });
  }

  class DCLogic {
    constructor() { this.state = {}; this.props = {}; this._q = false; }
    setState(p) {
      var next = typeof p === 'function' ? p(this.state) : p;
      this.state = Object.assign({}, this.state, next);
      this.forceUpdate();
    }
    forceUpdate() {
      var self = this;
      if (self._q) return;
      self._q = true;
      Promise.resolve().then(function () { self._q = false; if (self.__render) self.__render(); });
    }
  }
  window.DCLogic = DCLogic;

  function inst(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(str(scope, node.nodeValue))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-for') {
      var list = look(scope, (node.getAttribute('list').match(/[\w$.]+/) || [''])[0]) || [];
      var as = node.getAttribute('as') || 'item';
      for (var i = 0; i < list.length; i++) {
        var sc = Object.create(scope); sc[as] = list[i]; sc.index = i;
        for (var c = node.firstChild; c; c = c.nextSibling) inst(c, sc, out);
      }
      return;
    }
    if (tag === 'sc-if') {
      var m = (node.getAttribute('value') || '').match(/[\w$.]+/);
      if (m && look(scope, m[0])) for (var d = node.firstChild; d; d = d.nextSibling) inst(d, scope, out);
      return;
    }
    var el = node.namespaceURI === 'http://www.w3.org/1999/xhtml' ? document.createElement(tag) : document.createElementNS(node.namespaceURI, tag);
    for (var a = 0; a < node.attributes.length; a++) {
      var at = node.attributes[a], name = at.name;
      if (/^on[a-z]+$/.test(name)) {
        var h = ONE.exec(at.value);
        var fn = h ? look(scope, h[1]) : null;
        if (typeof fn === 'function') { (el.__h = el.__h || {})[name.slice(2)] = fn; }
        continue;
      }
      if (name === 'hint-placeholder-count' || name === 'hint-placeholder-val') continue;
      el.setAttribute(name, str(scope, at.value));
    }
    var kids = [];
    for (var k = node.firstChild; k; k = k.nextSibling) inst(k, scope, kids);
    kids.forEach(function (n) { el.appendChild(n); });
    var vv = el.getAttribute && el.getAttribute('value');
    if (tag === 'textarea' && vv != null) { el.value = vv; }
    if (tag === 'select' && vv != null) {
      for (var oi = 0; oi < el.options.length; oi++) { var op = el.options[oi]; if ((op.getAttribute('value') || op.textContent) === vv) { op.setAttribute('selected', ''); el.value = (op.getAttribute('value') || op.textContent); } }
    }
    out.push(el);
  }

  function boot() {
    var host = document.querySelector('x-dc');
    var scriptEl = document.querySelector('script[data-dc-script]');
    if (!host || !scriptEl) return;
    var helm = host.querySelector('helmet');
    if (helm) { while (helm.firstChild) { var n = helm.firstChild; helm.removeChild(n); if (n.nodeType === 1) document.head.appendChild(n); } helm.remove(); }
    var tpl = document.createDocumentFragment();
    while (host.firstChild) tpl.appendChild(host.firstChild);
    host.style.display = 'block';

    var Cls = new Function('DCLogic', scriptEl.textContent + '\nreturn Component;')(DCLogic);
    var comp = new Cls();
    var first = true;

    function render() {
      var vals;
      try { vals = comp.renderVals(); } catch (e) { console.error(e); return; }
      var out = [];
      for (var c = tpl.firstChild; c; c = c.nextSibling) inst(c, vals, out);
      var next = host.cloneNode(false);
      out.forEach(function (n) { next.appendChild(n); });
      window.morphdom(host, next, {
        childrenOnly: true,
        onBeforeElUpdated: function (from, to) {
          from.__h = to.__h;
          if (from === document.activeElement && 'value' in from && from.type !== 'file') to.value = from.value;
          return true;
        }
      });
      var root = host.firstElementChild;
      if (root) {
        var bg = getComputedStyle(root).backgroundImage;
        document.body.style.backgroundImage = bg; document.body.style.backgroundColor = '#0D1936';
      }
      if (first) { first = false; if (comp.componentDidMount) { try { comp.componentDidMount(); } catch (e) { console.error(e); } } }
    }
    comp.__render = render;

    ['click', 'input', 'change', 'keydown', 'keyup', 'submit', 'focus', 'blur'].forEach(function (t) {
      document.addEventListener(t, function (e) {
        for (var el = e.target; el && el !== document; el = el.parentNode) {
          if (el.__h && el.__h[t]) { el.__h[t](e); if (e.cancelBubble) break; }
        }
      }, t === 'focus' || t === 'blur');
    });
    window.addEventListener('pagehide', function () { if (comp.componentWillUnmount) { try { comp.componentWillUnmount(); } catch (e) {} } });
    render();
  }

  /* Avisos locales (solo en la app nativa; en la web no hay avisos con la app cerrada) */
  window.PastifyNotify = {
    sync: async function (list, ask) {
      var cap = window.Capacitor;
      if (!cap || !cap.isNativePlatform || !cap.isNativePlatform() || !cap.registerPlugin) return;
      try {
        var LN = cap.registerPlugin('LocalNotifications');
        var perm = await LN.checkPermissions();
        if (perm.display !== 'granted') {
          if (!ask) return;
          perm = await LN.requestPermissions();
          if (perm.display !== 'granted') return;
        }
        var pend = await LN.getPending();
        if (pend.notifications && pend.notifications.length) await LN.cancel({ notifications: pend.notifications });
        if (!list || !list.length) return;
        await LN.schedule({ notifications: list.map(function (n, i) { return { id: i + 1, title: n.title, body: n.body, schedule: { at: n.at } }; }) });
      } catch (e) { console.error(e); }
    }
  };

  /* Descargas: archivo + hoja de compartir de iOS (Guardar en Archivos) */
  window.claude = window.claude || {};
  window.claude.use = async function (name) {
    if (name !== 'downloads') throw new Error('capacidad no disponible: ' + name);
    return {
      save: async function (o) {
        var data = typeof o.data === 'string' ? o.data : String(o.data);
        var cap = window.Capacitor;
        if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.registerPlugin) {
          try {
            var FS = cap.registerPlugin('Filesystem'), SH = cap.registerPlugin('Share');
            var r = await FS.writeFile({ path: o.filename, data: data, directory: 'CACHE', encoding: 'utf8' });
            await SH.share({ title: o.filename, url: r.uri });
            return { ok: true };
          } catch (e) {
            if (e && /cancel/i.test(String(e.message || e))) { var er = new Error('declined'); er.code = 'declined'; throw er; }
            throw e;
          }
        }
        var type0 = /\.pdf$/i.test(o.filename) ? 'application/pdf' : /\.json$/i.test(o.filename) ? 'application/json' : 'text/html';
        try {
          var file = new File([data], o.filename, { type: type0 });
          if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: o.filename }); return { ok: true }; }
        } catch (e) {
          if (e && e.name === 'AbortError') { var er2 = new Error('declined'); er2.code = 'declined'; throw er2; }
        }
        var type = /\.pdf$/i.test(o.filename) ? 'application/pdf' : /\.json$/i.test(o.filename) ? 'application/json' : 'text/html';
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([data], { type: type })); a.download = o.filename;
        document.body.appendChild(a); a.click(); a.remove();
        return { ok: true };
      }
    };
  };

  var css = document.createElement('style');
  css.textContent = 'html,body{margin:0;min-height:100%;background:#0D1936;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%;overscroll-behavior:none}' +
    'body{padding-top:env(safe-area-inset-top);box-sizing:border-box;overflow:hidden}' +
    'x-dc>div{height:calc(100vh - env(safe-area-inset-top)) !important;height:calc(100dvh - env(safe-area-inset-top)) !important}' +
    'nav{padding-bottom:calc(8px + env(safe-area-inset-bottom)) !important}' +
    'footer{padding-bottom:calc(12px + env(safe-area-inset-bottom)) !important}' +
    'input,textarea,select{font-size:16px}';
  document.head.appendChild(css);

  try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js'); } catch (e) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
