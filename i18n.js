// AffLand RU/EN. The game is written in Russian; in English mode every Russian string that reaches the page
// (DOM text, attributes, canvas text) is looked up in I18N_EN: exact line, then "{}" patterns, then known fragments.
(function(){
  const q=new URLSearchParams(location.search).get('lang');
  let L=q||localStorage.getItem('affland.lang'); if (L!=='ru' && L!=='en') L=/^(ru|uk|be|kk)/i.test(navigator.language||'')?'ru':'en';
  window.LANG=L; document.documentElement.lang=L;
  window.setLang=l=>{ try{ localStorage.setItem('affland.lang',l); }catch(e){} const u=new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); };
  window.tr=s=>s;
  if (L!=='en') return;
  const D=window.I18N_EN||{}, RU=/[А-Яа-яЁё]/, esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'), norm=s=>s.replace(/\s+/g,' ').trim();
  const exact=new Map(); for (const k in D) exact.set(norm(k),D[k]);
  const lower=new Map(); for (const [k,v] of exact) lower.set(k.toLowerCase(),v);
  const pats=[]; for (const [k,v] of exact) if (k.includes('{}')) pats.push([new RegExp('^'+k.split('{}').map(esc).join('([\\s\\S]*?)')+'$'),v]);
  const frags=[...exact.keys()].filter(k=>!k.includes('{}')&&k.length>=3).sort((a,b)=>b.length-a.length);
  const fragRe=frags.length?new RegExp(frags.map(esc).join('|'),'g'):null;
  function one(s){ if (!s || !RU.test(s)) return s;
    let r=exact.get(s); if (r!==undefined) return r;
    for (const [re,v] of pats){ const m=s.match(re); if (m){ let i=1; return v.replace(/\{\}/g,()=>one(norm(m[i++]||''))); } }
    if (s[0]!==s[0].toUpperCase()){ const u=lower.get(s.toLowerCase()); if (u!==undefined) return u[0].toLowerCase()+u.slice(1); }   // the keybar shows labels in lower case
    return fragRe ? s.replace(fragRe,f=>exact.get(f)) : s; }
  const cache=new Map();
  function tr(t){ if (typeof t!=='string' || !RU.test(t)) return t; let c=cache.get(t); if (c!==undefined) return c;
    const lead=t.match(/^\s*/)[0], trail=t.match(/\s*$/)[0], n=norm(t);
    let r=exact.get(n); if (r===undefined && !t.includes('\n')) r=one(n);
    if (r===undefined || (RU.test(r) && t.includes('\n'))) r=t.split('\n').map(x=>{ const y=norm(x); return y?x.match(/^\s*/)[0]+one(y):x; }).join('\n');
    else r=lead+r+trail;
    if (cache.size<6000) cache.set(t,r); return r; }
  window.tr=tr;
  // canvas text: posters, portraits, signs, minimap labels
  const C2=CanvasRenderingContext2D.prototype;
  for (const f of ['fillText','strokeText','measureText']){ const o=C2[f]; C2[f]=function(t,...a){ return o.call(this,tr(String(t)),...a); }; }
  // DOM text and attributes
  const ATT=['title','aria-label','placeholder','alt'];
  function walk(n){ if (n.nodeType===3){ const v=n.data; if (RU.test(v)){ const w=tr(v); if (w!==v) n.data=w; } return; }
    if (n.nodeType!==1 || n.tagName==='SCRIPT' || n.tagName==='STYLE') return;
    for (const a of ATT){ const v=n.getAttribute&&n.getAttribute(a); if (v && RU.test(v)){ const w=tr(v); if (w!==v) n.setAttribute(a,w); } }
    for (let c=n.firstChild;c;c=c.nextSibling) walk(c); }
  const mo=new MutationObserver(ms=>{ for (const m of ms){ if (m.type==='characterData') walk(m.target); else if (m.type==='attributes') walk(m.target); else m.addedNodes.forEach(walk); } });
  const start=()=>{ walk(document.documentElement); mo.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATT}); };
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
  // locale-aware numbers for respect etc.
  const tl=Number.prototype.toLocaleString; Number.prototype.toLocaleString=function(loc,...a){ return tl.call(this,loc==='ru-RU'?'en-US':loc,...a); };
})();
