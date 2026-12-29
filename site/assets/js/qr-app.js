/* QR studio. Everything runs in the browser: no network calls, no logging, no storage of content. */
(function(){
var $=function(i){return document.getElementById(i)};
var val=function(i){return $(i).value.trim()};
function fail(m){var e=Error(m);e.user=true;throw e}
function bytes(s){return new TextEncoder().encode(s).length}
function phone(i,label){var v=val(i).replace(/[\s().-]/g,'');if(!/^\+?\d{3,15}$/.test(v))fail('Enter a valid '+(label||'phone number')+' (digits, with an optional + at the start).');return v}
function email(v){if(!/^[^\s@<>()",;:?&#%]+@[^\s@<>()",;:?&#%]+\.[^\s@<>()",;:?&#%]{2,}$/.test(v))fail('Enter a valid email address.');return v}
function webUrl(v){if(!v)fail('Enter a web address.');if(/\s/.test(v))fail('A web address cannot contain spaces.');if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(v)){if(/^[a-z][a-z0-9+-]*:(?!\d)/i.test(v))fail('Only http and https links are supported here.');v='https://'+v}
var u;try{u=new URL(v)}catch(e){fail('This web address is not valid.')}if(!/^https?:$/.test(u.protocol))fail('Only http and https links are supported here.');if(u.hostname.indexOf('.')<0&&u.hostname!=='localhost'&&u.hostname[0]!=='[')fail('Enter a full address, such as example.com.');return u.href}
function wEsc(s){return s.replace(/([\\;,:"])/g,'\\$1')}
function vEsc(s){return s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;')}
function utc(d){return d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z')}
var UID=Array.from(crypto.getRandomValues(new Uint8Array(12)),function(x){return x.toString(16).padStart(2,'0')}).join(''),STAMP=utc(new Date());

var BUILD={
url:function(){return webUrl(val('url-v'))},
text:function(){var v=$('text-v').value;if(!v.trim())fail('Enter some text.');return v},
wifi:function(){var s=$('wifi-ssid').value,p=$('wifi-pass').value,t=$('wifi-type').value;if(!s)fail('Enter the network name.');if(bytes(s)>32)fail('A network name can be up to 32 bytes.');
if(t==='WPA'&&!((bytes(p)>=8&&bytes(p)<=63)||/^[0-9a-f]{64}$/i.test(p)))fail('A WPA password needs 8 to 63 characters.');if(t==='WEP'&&!p)fail('Enter the WEP password.');
return 'WIFI:T:'+t+';S:'+wEsc(s)+';'+(t==='nopass'?'':'P:'+wEsc(p)+';')+($('wifi-hidden').checked?'H:true;':'')+';'},
vcard:function(){var f=val('vc-first'),l=val('vc-last');if(!f&&!l)fail('Enter a first or last name.');var L=['BEGIN:VCARD','VERSION:3.0','N:'+vEsc(l)+';'+vEsc(f)+';;;','FN:'+vEsc((f+' '+l).trim())];
if(val('vc-org'))L.push('ORG:'+vEsc(val('vc-org')));if(val('vc-title'))L.push('TITLE:'+vEsc(val('vc-title')));if(val('vc-phone'))L.push('TEL;TYPE=CELL:'+phone('vc-phone'));if(val('vc-email'))L.push('EMAIL:'+email(val('vc-email')));if(val('vc-web'))L.push('URL:'+webUrl(val('vc-web')));if(val('vc-adr'))L.push('ADR:;;'+vEsc(val('vc-adr'))+';;;;');L.push('END:VCARD');return L.join('\r\n')},
email:function(){var a=email(val('em-to')),q=[],crlf=function(s){return encodeURIComponent(s.replace(/\r?\n/g,'\r\n'))};if(val('em-sub'))q.push('subject='+crlf(val('em-sub')));if($('em-body').value.trim())q.push('body='+crlf($('em-body').value));return 'mailto:'+a+(q.length?'?'+q.join('&'):'')},
phone:function(){return 'tel:'+phone('ph-num')},
sms:function(){return 'SMSTO:'+phone('sms-num')+':'+$('sms-msg').value},
whatsapp:function(){var n=val('wa-num').replace(/[\s().+-]/g,'');if(!/^[1-9]\d{7,14}$/.test(n))fail('Enter the number with country code, for example 91 followed by the mobile number.');var m=$('wa-msg').value.trim();return 'https://wa.me/'+n+(m?'?text='+encodeURIComponent(m):'')},
location:function(){var a=val('geo-lat'),b=val('geo-lng'),re=/^-?\d+(\.\d+)?$/;if(!re.test(a)||Math.abs(+a)>90)fail('Latitude must be a number from -90 to 90.');if(!re.test(b)||Math.abs(+b)>180)fail('Longitude must be a number from -180 to 180.');return 'geo:'+a+','+b},
event:function(){var t=val('ev-title'),a=new Date(val('ev-start')),b=new Date(val('ev-end'));if(!t)fail('Enter the event title.');if(isNaN(a)||isNaN(b))fail('Choose the start and end date and time.');if(b<=a)fail('The end must be after the start.');
var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SSDK Tools Hub//QR//EN','BEGIN:VEVENT','UID:'+UID,'DTSTAMP:'+STAMP,'SUMMARY:'+vEsc(t),'DTSTART:'+utc(a),'DTEND:'+utc(b)];if(val('ev-loc'))L.push('LOCATION:'+vEsc(val('ev-loc')));if(val('ev-desc'))L.push('DESCRIPTION:'+vEsc(val('ev-desc')));L.push('END:VEVENT','END:VCALENDAR');return L.join('\r\n')}
};

var PRESETS={
ink:{fg:'#111827',fg2:'#111827',bg:'#ffffff',grad:'none',body:'square',eyef:'square',eyec:'square'},
indigo:{fg:'#1e2a78',fg2:'#5b21b6',bg:'#ffffff',grad:'linear',body:'rounded',eyef:'rounded',eyec:'rounded'},
lagoon:{fg:'#064e5b',fg2:'#1e3a8a',bg:'#f0fdfa',grad:'radial',body:'dots',eyef:'rounded',eyec:'circle'},
ember:{fg:'#7c2d12',fg2:'#9f1239',bg:'#fff7ed',grad:'linear',body:'bars',eyef:'leaf',eyec:'leaf'},
forest:{fg:'#14532d',fg2:'#14532d',bg:'#f7fee7',grad:'none',body:'rounded',eyef:'leaf',eyec:'rounded'},
ocean:{fg:'#0369a1',fg2:'#0d9488',bg:'#f0f9ff',grad:'linear',dir:'horizontal',body:'dots',eyef:'circle',eyec:'circle'},
sunset:{fg:'#c2410c',fg2:'#db2777',bg:'#fff7ed',grad:'linear',dir:'diagonal',body:'diamond',eyef:'diamond',eyec:'diamond'},
royal:{fg:'#581c87',fg2:'#b45309',bg:'#faf5ff',grad:'linear',dir:'vertical',body:'rounded',eyef:'rounded',eyec:'diamond'},
dark:{fg:'#f9fafb',fg2:'#f9fafb',bg:'#111827',grad:'none',body:'rounded',eyef:'rounded',eyec:'circle'}};

var logo=null,current=null,previewUrl=null,timer;
function type(){return document.querySelector('input[name=qtype]:checked').value}
function xml(s){return s.replace(/[\u0000-\u001f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function rr(x,y,w,h,tl,tr,br,bl){function a(r,X,Y){return r?'A'+r+' '+r+' 0 0 1 '+X+' '+Y:'L'+X+' '+Y}return 'M'+(x+tl)+' '+y+'H'+(x+w-tr)+a(tr,x+w,y+tr)+'V'+(y+h-br)+a(br,x+w-br,y+h)+'H'+(x+bl)+a(bl,x,y+h-bl)+'V'+(y+tl)+a(tl,x+tl,y)+'Z'}
function shape(kind,x,y,s,r){if(kind==='square')return rr(x,y,s,s,0,0,0,0);if(kind==='rounded')return rr(x,y,s,s,r,r,r,r);if(kind==='circle'){var h=s/2;return rr(x,y,s,s,h,h,h,h)}if(kind==='diamond'){var c=s/2;return 'M'+(x+c)+' '+y+'L'+(x+s)+' '+(y+c)+'L'+(x+c)+' '+(y+s)+'L'+x+' '+(y+c)+'Z'}if(kind==='plus'){var t=s*.34,a=(s-t)/2;return 'M'+(x+a)+' '+y+'h'+t+'v'+a+'h'+a+'v'+t+'h'+(-a)+'v'+a+'h'+(-t)+'v'+(-a)+'h'+(-a)+'v'+(-t)+'h'+a+'Z'}var b=r*1.4;return rr(x,y,s,s,b,0,b,0)}

function buildSvg(text,o){
var level=logo?'H':o.ecc,M=makeQR(text,level),n=M.length,m=o.margin,W=n+2*m;
var hole=null;if(logo){var side=Math.max(5,Math.floor(n*o.logoSize/100));if(side%2===0)side--;var st=(n-side)/2;hole={s:st,e:st+side,side:side}}
function eye(x,y){return(x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7)}
function on(x,y){return y<n&&M[y][x]&&!eye(x,y)&&!(hole&&x>=hole.s&&x<hole.e&&y>=hole.s&&y<hole.e)}
var d='',seen={};
for(var x=0;x<n;x++){for(var y=0;y<n;y++){if(!on(x,y)||seen[x+','+y])continue;var X=x+m,Y=y+m;
if(o.body==='square')d+='M'+X+' '+Y+'h1.02v1.02h-1.02z';else if(o.body==='rounded')d+=rr(X+.02,Y+.02,.96,.96,.3,.3,.3,.3);else if(o.body==='dots')d+=rr(X+.06,Y+.06,.88,.88,.44,.44,.44,.44);
else if(o.body==='diamond')d+=shape('diamond',X+.03,Y+.03,.94,0);else if(o.body==='plus')d+=shape('plus',X+.02,Y+.02,.96,0);else if(o.body==='small')d+=rr(X+.18,Y+.18,.64,.64,.08,.08,.08,.08);
else if(o.body==='hbars'){var len2=1;while(on(x+len2,y))len2++;for(var q=0;q<len2;q++)seen[(x+q)+','+y]=1;d+=rr(X+.02,Y+.08,len2-.04,.84,.4,.4,.4,.4)}
else{var len=1;while(on(x,y+len))len++;d+=rr(X+.08,Y+.02,.84,len-.04,.4,.4,.4,.4);y+=len-1}}}
var ef='',ec='';[[0,0],[n-7,0],[0,n-7]].forEach(function(p){var X=p[0]+m,Y=p[1]+m;ef+=shape(o.eyef,X,Y,7,1.8)+shape(o.eyef,X+1,Y+1,5,1.1);ec+=shape(o.eyec,X+2,Y+2,3,.8)});
var paint=o.grad==='none'?o.fg:'url(#g)',defs='';
if(o.grad==='linear'){var gx=o.dir==='vertical'?m:m+n,gy=o.dir==='horizontal'?m:m+n;defs='<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="'+m+'" y1="'+m+'" x2="'+gx+'" y2="'+gy+'"><stop offset="0" stop-color="'+o.fg+'"/><stop offset="1" stop-color="'+o.fg2+'"/></linearGradient>'}
if(o.grad==='radial')defs='<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="'+W/2+'" cy="'+W/2+'" r="'+n*.7+'"><stop offset="0" stop-color="'+o.fg+'"/><stop offset="1" stop-color="'+o.fg2+'"/></radialGradient>';
var inner=(defs?'<defs>'+defs+'</defs>':'')+(o.transparent?'':'<rect width="'+W+'" height="'+W+'" fill="'+o.bg+'"/>')+'<path fill="'+paint+'" d="'+d+'"/><path fill="'+paint+'" fill-rule="evenodd" d="'+ef+'"/><path fill="'+paint+'" d="'+ec+'"/>';
if(hole){var lx=m+hole.s+.5,ly=m+hole.s+.5,ls=hole.side-1,lr=o.logoShape==='circle'?ls/2:o.logoShape==='rounded'?ls*.18:0;
if(o.logoPad)inner+='<rect x="'+(lx-.35)+'" y="'+(ly-.35)+'" width="'+(ls+.7)+'" height="'+(ls+.7)+'" rx="'+(lr+.35)+'" fill="#ffffff"/>';
inner+='<defs><clipPath id="logo-clip"><rect x="'+lx+'" y="'+ly+'" width="'+ls+'" height="'+ls+'" rx="'+lr+'"/></clipPath></defs><image x="'+lx+'" y="'+ly+'" width="'+ls+'" height="'+ls+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#logo-clip)" href="'+logo+'"/>';
if(o.logoBorder)inner+='<rect x="'+lx+'" y="'+ly+'" width="'+ls+'" height="'+ls+'" rx="'+lr+'" fill="none" stroke="'+o.fg+'" stroke-width=".18"/>'}
var H=W,label=o.frameText.trim(),body=inner;
if(o.frame==='border'){var pad=Math.max(1.2,W*.045),BW=W+2*pad,band2=label?W*.15:0;H=BW+band2;
body=(o.transparent?'':'<rect width="'+BW+'" height="'+H+'" fill="'+o.bg+'"/>')+'<rect x="'+pad*.45+'" y="'+pad*.45+'" width="'+(BW-pad*.9)+'" height="'+(BW-pad*.9)+'" rx="'+(W*.06)+'" fill="none" stroke="'+o.fg+'" stroke-width="'+(W*.022)+'"/><g transform="translate('+pad+' '+pad+')">'+inner+'</g>';
if(label){var fs2=Math.min(band2*.55,BW*.9/(Array.from(label).length*.68));body+='<text x="'+BW/2+'" y="'+(BW+band2/2)+'" fill="'+o.fg+'" font-family="Arial, sans-serif" font-weight="700" font-size="'+fs2.toFixed(2)+'" text-anchor="middle" dominant-baseline="central">'+xml(label)+'</text>'}
return{w:BW,h:H,level:level,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+BW+' '+H+'" width="1000" height="'+Math.round(1000*H/BW)+'">'+body+'</svg>'}}
if(o.frame==='badge'&&label){var bb=W*.17,fs3=Math.min(bb*.5,W*.82/(Array.from(label).length*.68)),tw=Math.min(W*.94,Array.from(label).length*fs3*.68+bb*.9);H=W+bb;
body=inner+'<rect x="'+((W-tw)/2)+'" y="'+(W+bb*.12)+'" width="'+tw+'" height="'+(bb*.76)+'" rx="'+(bb*.38)+'" fill="'+o.fg+'"/><text x="'+W/2+'" y="'+(W+bb/2)+'" fill="'+(o.transparent?'#ffffff':o.bg)+'" font-family="Arial, sans-serif" font-weight="700" font-size="'+fs3.toFixed(2)+'" text-anchor="middle" dominant-baseline="central">'+xml(label)+'</text>';
return{w:W,h:H,level:level,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="1000" height="'+Math.round(1000*H/W)+'">'+body+'</svg>'}}
if(o.frame!=='none'&&label){var band=W*.16,fs=Math.min(band*.55,W*.9/(Array.from(label).length*.68));H=W+band;var top=o.frame==='top';
body='<rect width="'+W+'" height="'+H+'" fill="'+o.fg+'"/><g transform="translate(0 '+(top?band:0)+')">'+inner+'</g><text x="'+W/2+'" y="'+((top?0:W)+band/2)+'" fill="'+o.bg+'" font-family="Arial, sans-serif" font-weight="700" font-size="'+fs.toFixed(2)+'" text-anchor="middle" dominant-baseline="central">'+xml(label)+'</text>'}
return{w:W,h:H,level:level,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="1000" height="'+Math.round(1000*H/W)+'">'+body+'</svg>'}}

function opts(){return{fg:$('fg').value,fg2:$('fg2').value,bg:$('bg').value,grad:$('grad').value,body:$('body-shape').value,eyef:$('eyef').value,eyec:$('eyec').value,margin:Math.min(10,Math.max(0,Math.round(+$('margin').value||0))),ecc:$('ecc').value,logoSize:+$('logo-size').value,frame:$('frame').value,frameText:$('frame-text').value,dir:$('grad-dir').value,transparent:$('bg-transparent').checked,logoShape:$('logo-shape').value,logoPad:$('logo-pad').checked,logoBorder:$('logo-border').checked}}
function lum(h){var c=[1,3,5].map(function(i){var v=parseInt(h.substr(i,2),16)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function ratio(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function warnings(o,r){var w=[],cols=o.grad==='none'?[o.fg]:[o.fg,o.fg2];
if(cols.some(function(c){return ratio(c,o.bg)<4}))w.push('Low contrast. Use a much darker code color or a lighter background.');
if(cols.some(function(c){return lum(c)>lum(o.bg)}))w.push('Light code on a dark background: many scanners may fail. Use dark on light.');
if(o.margin<4)w.push('The margin is smaller than 4 modules, the recommended quiet zone.');if(o.transparent)w.push('Transparent background: place the code on a light, plain surface or scanners may fail.');
if(logo&&o.logoSize>18)w.push('This is a large logo. Test it carefully or make it smaller.');
if(o.body!=='square'||o.eyef!=='square'||o.eyec!=='square')w.push('Custom shapes may be harder for some scanners. Test before printing.');
if(r&&r.w-2*o.margin>=57)w.push('This code is dense. Print it larger or shorten the content.');return w}

function update(){
var o=opts(),content,r;$('fg2-box').hidden=o.grad==='none';$('wifi-pass-box').hidden=$('wifi-type').value==='nopass';$('ecc').disabled=!!logo;$('logo-tools').hidden=!logo;
try{content=BUILD[type()]();r=buildSvg(content,o)}catch(e){current=null;$('preview').hidden=true;$('empty').hidden=false;$('mini').hidden=true;$('status').textContent=e.message||'Could not create the code.';$('warn').textContent='';$('dl-png').disabled=$('dl-svg').disabled=$('dl-jpg').disabled=$('dl-webp').disabled=$('copy-img').disabled=true;$('encoded').textContent='';return}
current=r;var old=previewUrl;previewUrl=URL.createObjectURL(new Blob([r.svg],{type:'image/svg+xml'}));$('preview').src=previewUrl;$('mini-img').src=previewUrl;if(old)URL.revokeObjectURL(old);
$('preview').hidden=false;$('empty').hidden=true;$('mini').hidden=false;$('encoded').textContent=content;$('status').textContent='Ready. Error correction: '+r.level+(logo?' (raised because of the logo)':'')+'.';
var list=$('warn');list.textContent='';warnings(o,r).forEach(function(t){var li=document.createElement('li');li.textContent=t;list.appendChild(li)});$('dl-png').disabled=$('dl-svg').disabled=$('dl-jpg').disabled=$('dl-webp').disabled=$('copy-img').disabled=false}
function soon(){clearTimeout(timer);timer=setTimeout(flush,200)}
function flush(){if(!timer)return;clearTimeout(timer);timer=null;update()}

function save(blob,name){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
$('dl-svg').onclick=function(){flush();if(current)save(new Blob([current.svg],{type:'image/svg+xml'}),'qr-code.svg')};
function raster(svg,w,h,size,type,quality,whiteBg){
return new Promise(function(res,rej){var img=new Image(),u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
img.onload=function(){setTimeout(function(){try{var c=document.createElement('canvas');c.width=size;c.height=Math.round(size*h/w);var ctx=c.getContext('2d');if(whiteBg){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height)}ctx.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej(Error('Could not create the image.'))},type,quality)}catch(e){URL.revokeObjectURL(u);rej(e)}},30)};
img.onerror=function(){URL.revokeObjectURL(u);rej(Error('Could not create the image.'))};img.src=u})}
function dlRaster(type,name,quality,whiteBg){flush();var c0=current;if(!c0)return;var s=Math.round(+$('size').value);if(!(s>=256&&s<=2000)){$('status').textContent='Image width must be from 256 to 2000 px.';return}
if(s/c0.w<3)$('status').textContent='This image has very few pixels per module. Choose a larger size.';
raster(c0.svg,c0.w,c0.h,s,type,quality,whiteBg).then(function(b){save(b,name)},function(e){$('status').textContent=e.message})}
$('dl-png').onclick=function(){dlRaster('image/png','qr-code.png')};
$('dl-jpg').onclick=function(){dlRaster('image/jpeg','qr-code.jpg',.92,true)};
$('dl-webp').onclick=function(){dlRaster('image/webp','qr-code.webp',.92,false)};
$('copy-img').onclick=function(){flush();var c0=current;if(!c0)return;var s=Math.round(+$('size').value);if(!(s>=256&&s<=2000))s=1000;
if(!navigator.clipboard||typeof ClipboardItem==='undefined'){$('status').textContent='Copy image is not supported in this browser. Download the PNG instead.';return}
raster(c0.svg,c0.w,c0.h,s,'image/png').then(function(b){return navigator.clipboard.write([new ClipboardItem({'image/png':b})])}).then(function(){$('status').textContent='QR image copied. Paste it anywhere.'},function(){$('status').textContent='Copy did not work here. Download the PNG instead.'})};
$('bulk-go').onclick=function(){var lines=$('bulk-text').value.split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean);
if(!lines.length){$('bulk-msg').textContent='Type one text or link per line first.';return}
if(lines.length>50){$('bulk-msg').textContent='Please keep it to 50 codes at a time. You have '+lines.length+' lines.';return}
if(typeof JSZip==='undefined'){$('bulk-msg').textContent='The ZIP maker could not load. Reload the page and try again.';return}
var o=opts(),s=Math.round(+$('size').value);if(!(s>=256&&s<=2000))s=1000;
$('bulk-go').disabled=true;$('bulk-msg').textContent='Making '+lines.length+' QR codes...';
var zip=new JSZip(),chain=Promise.resolve(),made=0,failed=[];
lines.forEach(function(line,i){chain=chain.then(function(){var r;try{r=buildSvg(line,o)}catch(e){failed.push(i+1);return}
return raster(r.svg,r.w,r.h,s,'image/png').then(function(b){zip.file('qr-'+(i+1)+'.png',b);made++},function(){failed.push(i+1)})})});
chain.then(function(){if(!made)throw Error('No codes could be made. Check the lines and try again.');return zip.generateAsync({type:'blob'})})
.then(function(b){save(b,'qr-codes.zip');$('bulk-msg').textContent='Done: '+made+' QR code'+(made===1?'':'s')+' in qr-codes.zip.'+(failed.length?' Skipped line'+(failed.length===1?'':'s')+' '+failed.join(', ')+' (too long or invalid).':'')})
.catch(function(e){$('bulk-msg').textContent=e.message||'Could not make the ZIP.'})
.then(function(){$('bulk-go').disabled=false})};

function logoError(m){logo=null;$('logo').value='';$('logo-msg').textContent=m;update()}
$('logo').onchange=function(){var f=this.files[0];$('logo-msg').textContent='';if(!f)return;
if(!/^image\/(png|jpeg|svg\+xml)$/.test(f.type))return logoError('Choose a PNG, JPG or SVG file.');if(f.size>2*1048576)return logoError('The logo must be 2 MB or smaller.');
var u=URL.createObjectURL(f),img=new Image();
/* The file is only drawn as an image, then re-saved as PNG pixels. SVG markup and scripts never reach the page or the export. */
img.onload=function(){setTimeout(function(){try{var w=img.naturalWidth||512,h=img.naturalHeight||512,k=512/Math.max(w,h),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);logo=c.toDataURL('image/png');$('logo-msg').textContent='Logo added.';update()}catch(e){logoError('This logo could not be processed safely. Try a PNG.')}finally{URL.revokeObjectURL(u)}},60)};
img.onerror=function(){URL.revokeObjectURL(u);logoError('This image could not be opened.')};img.src=u};
$('logo-remove').onclick=function(){logo=null;$('logo').value='';$('logo-msg').textContent='';update()};

document.querySelectorAll('[data-preset]').forEach(function(b){b.onclick=function(){var p=PRESETS[b.dataset.preset];['fg','fg2','bg','grad','eyef','eyec'].forEach(function(k){$(k).value=p[k]});$('body-shape').value=p.body;$('grad-dir').value=p.dir||'diagonal';$('bg-transparent').checked=false;document.querySelectorAll('[data-preset]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});update()}});
document.querySelectorAll('input[name=qtype]').forEach(function(r){r.onchange=function(){document.querySelectorAll('[data-form]').forEach(function(f){f.hidden=f.dataset.form!==type()});update()}});
var app=$('qr-app');app.addEventListener('input',function(e){if(e.target.id!=='logo'&&e.target.id!=='size')soon()});
app.addEventListener('submit',function(e){e.preventDefault()});
$('mini').onclick=function(){$('preview-card').scrollIntoView({block:'center'})};
if(window.IntersectionObserver)new IntersectionObserver(function(es){$('mini').classList.toggle('away',es[0].isIntersecting)}).observe($('preview-card'));
update();
})();
