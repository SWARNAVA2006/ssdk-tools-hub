(function(){
var me=document.currentScript, root=me.src.replace(/assets\/js\/ssdk-header\.js.*$/,'');
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
if(!document.querySelector('link[href*="site.css"]')){var l=document.createElement('link');l.rel='stylesheet';l.href=root+'assets/css/site.css';document.head.appendChild(l)}
document.body.insertAdjacentHTML('afterbegin',`<div class="sh-header"><div class="sh-bar">
<a class="sh-logo" href="${root}index.html"><img src="${root}assets/images/logo.png" alt="" width="34" height="34"><span><b>SSDK</b> Tools Hub</span></a>
<nav class="sh-nav"><a href="${root}index.html">Home</a><button type="button" id="shCatBtn" aria-expanded="false">Categories ▾</button><button type="button" id="shPagesBtn" aria-expanded="false">Pages ▾</button><a href="${root}pages/all-tools.html">All Tools</a></nav>
<button class="sh-icon" id="themeBtn" type="button"></button><button class="sh-icon" id="shShareBtn" aria-label="Share this page">🔗</button><button class="sh-icon" id="shSearchBtn" aria-label="Search tools">🔍</button><button class="sh-icon" id="shMenuBtn" aria-label="Open menu" aria-expanded="false">☰</button></div>
<div class="sh-panel" id="shSearch" hidden><input id="shInput" type="search" placeholder="Search tools..." aria-label="Search tools"><div id="shResults"></div></div>
<div class="sh-panel" id="shMenu" hidden><p class="sh-head">Tool Categories</p><div class="sh-cats" id="shCats"></div>
<p class="sh-head">Pages</p><div class="sh-cats">
<a href="${root}index.html">🏠 Home</a><a href="${root}pages/all-tools.html">🧰 All Tools A–Z</a><a href="${root}pages/about.html">ℹ️ About</a><a href="${root}pages/faq.html">❓ FAQ</a><a href="${root}pages/contact.html">✉️ Contact</a><a href="${root}pages/privacy.html">🔒 Privacy Policy</a><a href="${root}pages/terms.html">📜 Terms</a><a href="${root}pages/disclaimer.html">⚠️ Disclaimer</a></div>
<div class="sh-row"><button type="button" class="sh-share" id="shShareBtn2">🔗 Share this page</button><button type="button" class="sh-share" id="shCopyBtn">📋 Copy link</button></div></div>
<div class="sh-panel" id="shPages" hidden><div class="sh-cats">
<a href="${root}pages/all-tools.html">🧰 All Tools A–Z</a><a href="${root}pages/about.html">ℹ️ About</a><a href="${root}pages/faq.html">❓ FAQ</a><a href="${root}pages/contact.html">✉️ Contact</a><a href="${root}pages/privacy.html">🔒 Privacy Policy</a><a href="${root}pages/terms.html">📜 Terms</a><a href="${root}pages/disclaimer.html">⚠️ Disclaimer</a></div></div></div>`);
var $=function(i){return document.getElementById(i)};
function open(id){['shSearch','shMenu','shPages'].forEach(function(p){$(p).hidden=p!==id});$('shMenuBtn').setAttribute('aria-expanded',id==='shMenu')}
$('shMenuBtn').onclick=function(){open($('shMenu').hidden?'shMenu':'')};
var cb=$('shCatBtn');if(cb)cb.onclick=function(){var o=$('shMenu').hidden;open(o?'shMenu':'');cb.setAttribute('aria-expanded',o)};
var pb=$('shPagesBtn');if(pb)pb.onclick=function(){var o=$('shPages').hidden;open(o?'shPages':'');pb.setAttribute('aria-expanded',o)};
function sharePage(){var data={title:document.title,text:'Free online tools - no login needed',url:location.href};
if(navigator.share){navigator.share(data).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){alert('Link copied. You can paste it anywhere to share.')})}}
window.ssdkShare=sharePage;
$('shShareBtn').onclick=sharePage;var s2=$('shShareBtn2');if(s2)s2.onclick=sharePage;
var cp=$('shCopyBtn');if(cp)cp.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){cp.textContent='✅ Link copied'})};
$('shSearchBtn').onclick=function(){var o=$('shSearch').hidden;open(o?'shSearch':'');if(o){$('shInput').focus();run($('shInput').value)}};
document.addEventListener('keydown',function(e){if(e.key==='Escape')open('')});
document.addEventListener('click',function(e){if(!e.target.closest('.sh-header,[data-open-search]'))open('')});
function escH(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function hl(text,q){
  var i=text.toLowerCase().indexOf(q);
  if(i<0)return escH(text);
  return escH(text.slice(0,i))+'<mark>'+escH(text.slice(i,i+q.length))+'</mark>'+escH(text.slice(i+q.length));}
function scoreTool(t,q){
  var name=t[0].toLowerCase(),cat=t[3].toLowerCase(),words=name.split(/[^a-z0-9]+/);
  if(name.indexOf(q)===0)return 100;
  if(words.some(function(w){return w.indexOf(q)===0}))return 80;
  if(cat.indexOf(q)===0)return 60;
  if(name.indexOf(q)>-1)return 40;
  if(cat.indexOf(q)>-1)return 20;
  return 0;}
function results(q,box){var D=window.SITE_DATA;if(!D)return;q=q.trim().toLowerCase();box.textContent='';if(!q)return;
var terms=q.split(/\s+/);
var scored=D.tools.map(function(t){
  var s=terms.reduce(function(sum,term){return sum+scoreTool(t,term)},0);
  return {t:t,s:s};}).filter(function(x){return x.s>0});
scored.sort(function(a,b){return b.s-a.s||a.t[0].localeCompare(b.t[0])});
if(!scored.length){
  function lev(a,b){var m=[];for(var i=0;i<=b.length;i++)m[i]=[i];
    for(var j=0;j<=a.length;j++)m[0][j]=j;
    for(i=1;i<=b.length;i++)for(j=1;j<=a.length;j++)
      m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[j-1]===b[i-1]?0:1));
    return m[b.length][a.length];}
  var fuzzy=D.tools.filter(function(t){
    return t[0].toLowerCase().split(/[^a-z0-9]+/).some(function(w){
      return w.length>3&&lev(w,q)<=2;});}).slice(0,6);
  box.innerHTML='<p>No exact tools for &ldquo;'+escH(q)+'&rdquo;.'+(fuzzy.length?' Did you mean:':' Try: pdf, qr, emi, image, password')+'</p>';
  fuzzy.forEach(function(t){var a=document.createElement('a');a.href=root+t[1];a.className='search-row';a.innerHTML='<span class="search-name">'+escH(t[2])+' '+escH(t[0])+'</span><span class="search-cat">'+escH(t[3])+'</span>';box.appendChild(a)});
  return}
var head=document.createElement('p');head.className='search-count';
head.textContent=scored.length+' tool'+(scored.length===1?'':'s')+' for \u201c'+q+'\u201d'+(scored.length>15?' \u00b7 showing first 15':'');
box.appendChild(head);
scored.slice(0,15).forEach(function(x){var t=x.t;var a=document.createElement('a');a.href=root+t[1];
a.className='search-row';a.innerHTML='<span class="search-name">'+escH(t[2])+' '+hl(t[0],terms[0])+'</span><span class="search-cat">'+escH(t[3])+'</span>';box.appendChild(a)})}
function run(q){results(q,$('shResults'))}
$('shInput').oninput=function(){run(this.value)};
function ready(){(window.SITE_DATA.cats).forEach(function(c){var a=document.createElement('a');a.href=root+c[1]+'/index.html';a.textContent=c[2]+' '+c[0];$('shCats').appendChild(a)});
var h=$('homeSearch');if(h){h.oninput=function(){results(h.value,$('homeResults'))};if(h.value)h.oninput()}}
if(window.SITE_DATA)ready();else{var s=document.createElement('script');s.src=root+'assets/js/tools-data.js';s.onload=ready;document.head.appendChild(s)}
function themeLabel(){if(window.ssdkCycleTheme){var m=window.ssdkThemeMode();$('themeBtn').textContent=m==='auto'?'🌓':(m==='light'?'☀️':'🌙')}}
themeLabel();
$('themeBtn').onclick=function(){if(window.ssdkCycleTheme)window.ssdkCycleTheme();themeLabel()};
try{localStorage.removeItem('ssdk-lang')}catch(e){}
})();

;(function(){var cv=document.createElement('canvas').getContext('2d'),wait;
function check(){document.querySelectorAll('main select').forEach(function(s){var n=s.nextElementSibling;if(!n||!n.classList.contains('sel-full'))n=null;var cut=false,o=s.options[s.selectedIndex],w=s.getBoundingClientRect().width;
if(o&&w){var c=getComputedStyle(s);cv.font=c.fontWeight+' '+c.fontSize+' '+c.fontFamily;cut=cv.measureText(o.text).width>w-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-22}
if(cut&&!n){n=document.createElement('small');n.className='sel-full';n.setAttribute('aria-hidden','true');s.insertAdjacentElement('afterend',n)}
if(n){if(cut&&n.textContent!==o.text)n.textContent=o.text;if(n.hidden===cut)n.hidden=!cut}})}
function later(){clearTimeout(wait);wait=setTimeout(check,60)}
function start(){later();['change','input','click'].forEach(function(e){document.addEventListener(e,later)});window.addEventListener('resize',later);window.addEventListener('load',later);window.addEventListener('ssdk-lang-change',later);
var m=document.querySelector('main');if(m)new MutationObserver(function(list){if(list.some(function(r){var t=r.target.nodeType===3?r.target.parentNode:r.target;return t&&t.closest&&t.closest('select')}))later()}).observe(m,{subtree:true,childList:true,characterData:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()})();

;(function(){try{
if('serviceWorker' in navigator)navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})}).catch(function(){});
if(window.caches)caches.keys().then(function(k){k.forEach(function(n){caches.delete(n)})}).catch(function(){});
}catch(e){}})();
