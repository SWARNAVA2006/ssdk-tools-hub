/* QR and barcode scanner. Everything happens in this page. Nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
var det=null,stream=null,timer=null,busy=false,seen={},count=0,MAXR=50;
function msg(t,bad){$('msg').textContent=t||'';$('msg').className=bad?'bad':''}
function supported(){return typeof window.BarcodeDetector==='function'}
function mk(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
async function detector(){
 if(det)return det;
 var f=[];try{f=await window.BarcodeDetector.getSupportedFormats()}catch(e){}
 det=f&&f.length?new window.BarcodeDetector({formats:f}):new window.BarcodeDetector();return det;
}
function wifi(s){
 var body=s.replace(/^WIFI:/i,''),f={},k='',v='',inv=false,esc=false;
 for(var i=0;i<body.length;i++){var c=body[i];
  if(esc){(inv?(v+=c):(k+=c));esc=false;continue}
  if(c==='\\'){esc=true;continue}
  if(!inv&&c===':'){inv=true;continue}
  if(c===';'){if(k)f[k.toUpperCase()]=v;k='';v='';inv=false;continue}
  inv?(v+=c):(k+=c);
 }
 if(k)f[k.toUpperCase()]=v;return f;
}
function kindOf(raw){
 if(/^https?:\/\//i.test(raw)){try{var u=new URL(raw);return{kind:'Web link',url:u}}catch(e){}}
 if(/^WIFI:/i.test(raw))return{kind:'Wi-Fi network',wifi:wifi(raw)};
 if(/^mailto:/i.test(raw))return{kind:'Email address'};
 if(/^tel:/i.test(raw))return{kind:'Phone number'};
 if(/^(sms|smsto):/i.test(raw))return{kind:'Text message'};
 if(/^geo:/i.test(raw))return{kind:'Location'};
 if(/^BEGIN:VCARD/i.test(raw))return{kind:'Contact card'};
 if(/^[A-Za-z][A-Za-z0-9+.-]*:/.test(raw))return{kind:'Other link type'};
 return{kind:'Text'};
}
function copyText(t,done){
 function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();done(ok)}
 navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(function(){done(true)},fb):fb();
}
function add(raw,format){
 var key=format+'|'+raw;if(seen[key])return false;
 if(count>=MAXR)return false;
 seen[key]=1;count++;
 var n=$('none');if(n)n.remove();
 var k=kindOf(raw),card=mk('div',undefined,'res');
 card.append(mk('p',k.kind+(format?' ('+format.replace(/_/g,' ')+')':''),'hint'));
 var shown=raw.length>2000?raw.slice(0,2000)+'…':raw;
 card.append(mk('p',shown,'scanval'));
 if(k.wifi){var w=k.wifi;
  if(w.S!==undefined)card.append(mk('p','Network name: '+w.S));
  if(w.T!==undefined)card.append(mk('p','Security: '+(w.T||'none')));
  if(w.P)card.append(mk('p','Password: '+w.P));
  if(String(w.H).toLowerCase()==='true')card.append(mk('p','Hidden network'));
 }
 var r=mk('div',undefined,'row');
 var cb=mk('button','Copy','btn alt');cb.type='button';cb.onclick=function(){copyText(raw,function(ok){msg(ok?'Copied.':'Copy did not work. Select the text and copy it.',!ok)})};r.append(cb);
 if(k.url){
  card.append(mk('p','Address: '+k.url.host+'. Check that this is the site you expect before you open it.','hint'));
  var a=mk('a','Open link','btn alt');a.href=k.url.href;a.target='_blank';a.rel='noopener noreferrer';r.append(a);
 }
 card.append(r);
 $('res').prepend(card);return true;
}
async function readFrom(src){
 var d=await detector(),list=await d.detect(src),got=0;
 list.forEach(function(c){if(c&&typeof c.rawValue==='string'&&c.rawValue!==''){if(add(c.rawValue,c.format||''))got++}});
 return{found:list.filter(function(c){return c&&c.rawValue}).length,fresh:got};
}
function stopCam(){
 if(timer){clearInterval(timer);timer=null}
 if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}
 var v=$('cam');try{v.pause()}catch(e){}v.srcObject=null;
 $('camwrap').hidden=true;$('stop').hidden=true;$('start').hidden=false;busy=false;
}
async function startCam(){
 if(stream)return;
 if(!supported()){msg('This browser cannot read codes.',true);return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.isSecureContext){msg('The camera needs a secure (https) page and a browser that allows it.',true);return}
 msg('Asking for camera access...');
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
 }catch(e){
  stream=null;var n=e&&e.name;
  msg(n==='NotAllowedError'||n==='SecurityError'?'Camera access was not allowed. Allow the camera in your browser settings, or choose a picture instead.':n==='NotFoundError'||n==='OverconstrainedError'?'No camera was found on this device. Choose a picture instead.':n==='NotReadableError'?'The camera is being used by another app. Close it and try again.':'Could not start the camera.',true);return;
 }
 var v=$('cam');v.srcObject=stream;
 try{await v.play()}catch(e){stopCam();msg('Could not start the camera picture.',true);return}
 $('camwrap').hidden=false;$('stop').hidden=false;$('start').hidden=true;msg('Point the camera at a code.');
 timer=setInterval(async function(){
  if(busy||!stream||v.readyState<2)return;busy=true;
  try{var r=await readFrom(v);if(r.found&&$('once').checked){stopCam();msg('Code found.');return}if(r.fresh)msg('Code found.')}
  catch(e){}finally{busy=false}
 },300);
}
async function fromFile(f){
 msg('');if(!f)return;
 if(!/^image\//.test(f.type)){msg('Choose an image file.',true);return}
 if(f.size>25*1024*1024){msg('This picture is too large. Choose one under 25 MB.',true);return}
 var bmp;try{bmp=await createImageBitmap(f)}catch(e){msg('Could not read this picture.',true);return}
 try{
  var r=await readFrom(bmp);
  msg(r.found?(r.fresh?'Code found.':'This code is already in the results.'):'No code found. Try a sharper picture with the whole code in view.',!r.found);
 }catch(e){msg('Could not scan this picture.',true)}
 finally{try{bmp.close()}catch(e){}}
}
$('start').onclick=startCam;
$('stop').onclick=function(){stopCam();msg('')};
$('file').onchange=function(){var f=this.files[0];this.value='';fromFile(f)};
$('clear').onclick=function(){$('res').textContent='';var p=mk('p','No code read yet.','hint');p.id='none';$('res').append(p);seen={};count=0;msg('')};
window.addEventListener('pagehide',stopCam);
document.addEventListener('visibilitychange',function(){if(document.hidden&&stream){stopCam();msg('The camera was stopped because the page was hidden.')}});
if(!supported()){$('nosupport').hidden=false;$('start').disabled=true;$('file').disabled=true}
})();
