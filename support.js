(function(global,factory){typeof exports==="object"&&typeof module!=="undefined"?module.exports=factory():typeof define==="function"&&define.amd?define(factory):(global=global||self,global.morphdom=factory())})(this,function(){"use strict";var DOCUMENT_FRAGMENT_NODE=11;function morphAttrs(fromNode,toNode){var toNodeAttrs=toNode.attributes;var attr;var attrName;var attrNamespaceURI;var attrValue;var fromValue;if(toNode.nodeType===DOCUMENT_FRAGMENT_NODE||fromNode.nodeType===DOCUMENT_FRAGMENT_NODE){return}for(var i=toNodeAttrs.length-1;i>=0;i--){attr=toNodeAttrs[i];attrName=attr.name;attrNamespaceURI=attr.namespaceURI;attrValue=attr.value;if(attrNamespaceURI){attrName=attr.localName||attrName;fromValue=fromNode.getAttributeNS(attrNamespaceURI,attrName);if(fromValue!==attrValue){if(attr.prefix==="xmlns"){attrName=attr.name}fromNode.setAttributeNS(attrNamespaceURI,attrName,attrValue)}}else{fromValue=fromNode.getAttribute(attrName);if(fromValue!==attrValue){fromNode.setAttribute(attrName,attrValue)}}}var fromNodeAttrs=fromNode.attributes;for(var d=fromNodeAttrs.length-1;d>=0;d--){attr=fromNodeAttrs[d];attrName=attr.name;attrNamespaceURI=attr.namespaceURI;if(attrNamespaceURI){attrName=attr.localName||attrName;if(!toNode.hasAttributeNS(attrNamespaceURI,attrName)){fromNode.removeAttributeNS(attrNamespaceURI,attrName)}}else{if(!toNode.hasAttribute(attrName)){fromNode.removeAttribute(attrName)}}}}var range;var NS_XHTML="http://www.w3.org/1999/xhtml";var doc=typeof document==="undefined"?undefined:document;var HAS_TEMPLATE_SUPPORT=!!doc&&"content"in doc.createElement("template");var HAS_RANGE_SUPPORT=!!doc&&doc.createRange&&"createContextualFragment"in doc.createRange();function createFragmentFromTemplate(str){var template=doc.createElement("template");template.innerHTML=str;return template.content.childNodes[0]}function createFragmentFromRange(str){if(!range){range=doc.createRange();range.selectNode(doc.body)}var fragment=range.createContextualFragment(str);return fragment.childNodes[0]}function createFragmentFromWrap(str){var fragment=doc.createElement("body");fragment.innerHTML=str;return fragment.childNodes[0]}function toElement(str){str=str.trim();if(HAS_TEMPLATE_SUPPORT){return createFragmentFromTemplate(str)}else if(HAS_RANGE_SUPPORT){return createFragmentFromRange(str)}return createFragmentFromWrap(str)}function compareNodeNames(fromEl,toEl){var fromNodeName=fromEl.nodeName;var toNodeName=toEl.nodeName;var fromCodeStart,toCodeStart;if(fromNodeName===toNodeName){return true}fromCodeStart=fromNodeName.charCodeAt(0);toCodeStart=toNodeName.charCodeAt(0);if(fromCodeStart<=90&&toCodeStart>=97){return fromNodeName===toNodeName.toUpperCase()}else if(toCodeStart<=90&&fromCodeStart>=97){return toNodeName===fromNodeName.toUpperCase()}else{return false}}function createElementNS(name,namespaceURI){return!namespaceURI||namespaceURI===NS_XHTML?doc.createElement(name):doc.createElementNS(namespaceURI,name)}function moveChildren(fromEl,toEl){var curChild=fromEl.firstChild;while(curChild){var nextChild=curChild.nextSibling;toEl.appendChild(curChild);curChild=nextChild}return toEl}function syncBooleanAttrProp(fromEl,toEl,name){if(fromEl[name]!==toEl[name]){fromEl[name]=toEl[name];if(fromEl[name]){fromEl.setAttribute(name,"")}else{fromEl.removeAttribute(name)}}}var specialElHandlers={OPTION:function(fromEl,toEl){var parentNode=fromEl.parentNode;if(parentNode){var parentName=parentNode.nodeName.toUpperCase();if(parentName==="OPTGROUP"){parentNode=parentNode.parentNode;parentName=parentNode&&parentNode.nodeName.toUpperCase()}if(parentName==="SELECT"&&!parentNode.hasAttribute("multiple")){if(fromEl.hasAttribute("selected")&&!toEl.selected){fromEl.setAttribute("selected","selected");fromEl.removeAttribute("selected")}parentNode.selectedIndex=-1}}syncBooleanAttrProp(fromEl,toEl,"selected")},INPUT:function(fromEl,toEl){syncBooleanAttrProp(fromEl,toEl,"checked");syncBooleanAttrProp(fromEl,toEl,"disabled");if(fromEl.value!==toEl.value){fromEl.value=toEl.value}if(!toEl.hasAttribute("value")){fromEl.removeAttribute("value")}},TEXTAREA:function(fromEl,toEl){var newValue=toEl.value;if(fromEl.value!==newValue){fromEl.value=newValue}var firstChild=fromEl.firstChild;if(firstChild){var oldValue=firstChild.nodeValue;if(oldValue==newValue||!newValue&&oldValue==fromEl.placeholder){return}firstChild.nodeValue=newValue}},SELECT:function(fromEl,toEl){if(!toEl.hasAttribute("multiple")){var selectedIndex=-1;var i=0;var curChild=fromEl.firstChild;var optgroup;var nodeName;while(curChild){nodeName=curChild.nodeName&&curChild.nodeName.toUpperCase();if(nodeName==="OPTGROUP"){optgroup=curChild;curChild=optgroup.firstChild;if(!curChild){curChild=optgroup.nextSibling;optgroup=null}}else{if(nodeName==="OPTION"){if(curChild.hasAttribute("selected")){selectedIndex=i;break}i++}curChild=curChild.nextSibling;if(!curChild&&optgroup){curChild=optgroup.nextSibling;optgroup=null}}}fromEl.selectedIndex=selectedIndex}}};var ELEMENT_NODE=1;var DOCUMENT_FRAGMENT_NODE$1=11;var TEXT_NODE=3;var COMMENT_NODE=8;function noop(){}function defaultGetNodeKey(node){if(node){return node.getAttribute&&node.getAttribute("id")||node.id}}function morphdomFactory(morphAttrs){return function morphdom(fromNode,toNode,options){if(!options){options={}}if(typeof toNode==="string"){if(fromNode.nodeName==="#document"||fromNode.nodeName==="HTML"){var toNodeHtml=toNode;toNode=doc.createElement("html");toNode.innerHTML=toNodeHtml}else if(fromNode.nodeName==="BODY"){var toNodeBody=toNode;toNode=doc.createElement("html");toNode.innerHTML=toNodeBody;var bodyElement=toNode.querySelector("body");if(bodyElement){toNode=bodyElement}}else{toNode=toElement(toNode)}}else if(toNode.nodeType===DOCUMENT_FRAGMENT_NODE$1){toNode=toNode.firstElementChild}var getNodeKey=options.getNodeKey||defaultGetNodeKey;var onBeforeNodeAdded=options.onBeforeNodeAdded||noop;var onNodeAdded=options.onNodeAdded||noop;var onBeforeElUpdated=options.onBeforeElUpdated||noop;var onElUpdated=options.onElUpdated||noop;var onBeforeNodeDiscarded=options.onBeforeNodeDiscarded||noop;var onNodeDiscarded=options.onNodeDiscarded||noop;var onBeforeElChildrenUpdated=options.onBeforeElChildrenUpdated||noop;var skipFromChildren=options.skipFromChildren||noop;var addChild=options.addChild||function(parent,child){return parent.appendChild(child)};var childrenOnly=options.childrenOnly===true;var fromNodesLookup=Object.create(null);var keyedRemovalList=[];function addKeyedRemoval(key){keyedRemovalList.push(key)}function walkDiscardedChildNodes(node,skipKeyedNodes){if(node.nodeType===ELEMENT_NODE){var curChild=node.firstChild;while(curChild){var key=undefined;if(skipKeyedNodes&&(key=getNodeKey(curChild))){addKeyedRemoval(key)}else{onNodeDiscarded(curChild);if(curChild.firstChild){walkDiscardedChildNodes(curChild,skipKeyedNodes)}}curChild=curChild.nextSibling}}}function removeNode(node,parentNode,skipKeyedNodes){if(onBeforeNodeDiscarded(node)===false){return}if(parentNode){parentNode.removeChild(node)}onNodeDiscarded(node);walkDiscardedChildNodes(node,skipKeyedNodes)}function indexTree(node){if(node.nodeType===ELEMENT_NODE||node.nodeType===DOCUMENT_FRAGMENT_NODE$1){var curChild=node.firstChild;while(curChild){var key=getNodeKey(curChild);if(key){fromNodesLookup[key]=curChild}indexTree(curChild);curChild=curChild.nextSibling}}}indexTree(fromNode);function handleNodeAdded(el){onNodeAdded(el);var curChild=el.firstChild;while(curChild){var nextSibling=curChild.nextSibling;var key=getNodeKey(curChild);if(key){var unmatchedFromEl=fromNodesLookup[key];if(unmatchedFromEl&&compareNodeNames(curChild,unmatchedFromEl)){curChild.parentNode.replaceChild(unmatchedFromEl,curChild);morphEl(unmatchedFromEl,curChild)}else{handleNodeAdded(curChild)}}else{handleNodeAdded(curChild)}curChild=nextSibling}}function cleanupFromEl(fromEl,curFromNodeChild,curFromNodeKey){while(curFromNodeChild){var fromNextSibling=curFromNodeChild.nextSibling;if(curFromNodeKey=getNodeKey(curFromNodeChild)){addKeyedRemoval(curFromNodeKey)}else{removeNode(curFromNodeChild,fromEl,true)}curFromNodeChild=fromNextSibling}}function morphEl(fromEl,toEl,childrenOnly){var toElKey=getNodeKey(toEl);if(toElKey){delete fromNodesLookup[toElKey]}if(!childrenOnly){var beforeUpdateResult=onBeforeElUpdated(fromEl,toEl);if(beforeUpdateResult===false){return}else if(beforeUpdateResult instanceof HTMLElement){fromEl=beforeUpdateResult;indexTree(fromEl)}morphAttrs(fromEl,toEl);onElUpdated(fromEl);if(onBeforeElChildrenUpdated(fromEl,toEl)===false){return}}if(fromEl.nodeName!=="TEXTAREA"){morphChildren(fromEl,toEl)}else{specialElHandlers.TEXTAREA(fromEl,toEl)}}function morphChildren(fromEl,toEl){var skipFrom=skipFromChildren(fromEl,toEl);var curToNodeChild=toEl.firstChild;var curFromNodeChild=fromEl.firstChild;var curToNodeKey;var curFromNodeKey;var fromNextSibling;var toNextSibling;var matchingFromEl;outer:while(curToNodeChild){toNextSibling=curToNodeChild.nextSibling;curToNodeKey=getNodeKey(curToNodeChild);while(!skipFrom&&curFromNodeChild){fromNextSibling=curFromNodeChild.nextSibling;if(curToNodeChild.isSameNode&&curToNodeChild.isSameNode(curFromNodeChild)){curToNodeChild=toNextSibling;curFromNodeChild=fromNextSibling;continue outer}curFromNodeKey=getNodeKey(curFromNodeChild);var curFromNodeType=curFromNodeChild.nodeType;var isCompatible=undefined;if(curFromNodeType===curToNodeChild.nodeType){if(curFromNodeType===ELEMENT_NODE){if(curToNodeKey){if(curToNodeKey!==curFromNodeKey){if(matchingFromEl=fromNodesLookup[curToNodeKey]){if(fromNextSibling===matchingFromEl){isCompatible=false}else{fromEl.insertBefore(matchingFromEl,curFromNodeChild);if(curFromNodeKey){addKeyedRemoval(curFromNodeKey)}else{removeNode(curFromNodeChild,fromEl,true)}curFromNodeChild=matchingFromEl;curFromNodeKey=getNodeKey(curFromNodeChild)}}else{isCompatible=false}}}else if(curFromNodeKey){isCompatible=false}isCompatible=isCompatible!==false&&compareNodeNames(curFromNodeChild,curToNodeChild);if(isCompatible){morphEl(curFromNodeChild,curToNodeChild)}}else if(curFromNodeType===TEXT_NODE||curFromNodeType==COMMENT_NODE){isCompatible=true;if(curFromNodeChild.nodeValue!==curToNodeChild.nodeValue){curFromNodeChild.nodeValue=curToNodeChild.nodeValue}}}if(isCompatible){curToNodeChild=toNextSibling;curFromNodeChild=fromNextSibling;continue outer}if(curFromNodeKey){addKeyedRemoval(curFromNodeKey)}else{removeNode(curFromNodeChild,fromEl,true)}curFromNodeChild=fromNextSibling}if(curToNodeKey&&(matchingFromEl=fromNodesLookup[curToNodeKey])&&compareNodeNames(matchingFromEl,curToNodeChild)){if(!skipFrom){addChild(fromEl,matchingFromEl)}morphEl(matchingFromEl,curToNodeChild)}else{var onBeforeNodeAddedResult=onBeforeNodeAdded(curToNodeChild);if(onBeforeNodeAddedResult!==false){if(onBeforeNodeAddedResult){curToNodeChild=onBeforeNodeAddedResult}if(curToNodeChild.actualize){curToNodeChild=curToNodeChild.actualize(fromEl.ownerDocument||doc)}addChild(fromEl,curToNodeChild);handleNodeAdded(curToNodeChild)}}curToNodeChild=toNextSibling;curFromNodeChild=fromNextSibling}cleanupFromEl(fromEl,curFromNodeChild,curFromNodeKey);var specialElHandler=specialElHandlers[fromEl.nodeName];if(specialElHandler){specialElHandler(fromEl,toEl)}}var morphedNode=fromNode;var morphedNodeType=morphedNode.nodeType;var toNodeType=toNode.nodeType;if(!childrenOnly){if(morphedNodeType===ELEMENT_NODE){if(toNodeType===ELEMENT_NODE){if(!compareNodeNames(fromNode,toNode)){onNodeDiscarded(fromNode);morphedNode=moveChildren(fromNode,createElementNS(toNode.nodeName,toNode.namespaceURI))}}else{morphedNode=toNode}}else if(morphedNodeType===TEXT_NODE||morphedNodeType===COMMENT_NODE){if(toNodeType===morphedNodeType){if(morphedNode.nodeValue!==toNode.nodeValue){morphedNode.nodeValue=toNode.nodeValue}return morphedNode}else{morphedNode=toNode}}}if(morphedNode===toNode){onNodeDiscarded(fromNode)}else{if(toNode.isSameNode&&toNode.isSameNode(morphedNode)){return}morphEl(morphedNode,toNode,childrenOnly);if(keyedRemovalList){for(var i=0,len=keyedRemovalList.length;i<len;i++){var elToRemove=fromNodesLookup[keyedRemovalList[i]];if(elToRemove){removeNode(elToRemove,elToRemove.parentNode,false)}}}}if(!childrenOnly&&morphedNode!==fromNode&&fromNode.parentNode){if(morphedNode.actualize){morphedNode=morphedNode.actualize(fromNode.ownerDocument||doc)}fromNode.parentNode.replaceChild(morphedNode,fromNode)}return morphedNode}}var morphdom=morphdomFactory(morphAttrs);return morphdom});
;window.morphdom=window.morphdom||morphdom;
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
