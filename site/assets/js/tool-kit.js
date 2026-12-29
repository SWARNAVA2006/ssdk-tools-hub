var $=function(i){return document.getElementById(i)};
function msg(t,bad){var e=$('msg');e.textContent=t||'';e.className=bad?'bad':''}
function size(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB'}
function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function stats(box,pairs){box.textContent='';var g=el('div',undefined,'stats');pairs.forEach(function(p){var d=el('div');d.append(el('b',String(p[1])),el('span',p[0]));g.appendChild(d)});box.appendChild(g)}
var urls=[];
function clearOut(){urls.forEach(URL.revokeObjectURL);urls=[];$('out').textContent='';msg('')}
function download(blob,name,label){var u=URL.createObjectURL(blob);urls.push(u);var a=el('a',(label||'Download')+' ('+size(blob.size)+')','btn');a.href=u;a.download=name;$('out').appendChild(a);return u}
function copyBtn(id){var b=$(id+'Copy');if(b)b.onclick=function(){var t=$(id),v=t.value;function fallback(){t.select();msg(document.execCommand('copy')?'Copied.':'Select the text and copy it.')}
if(!v)return msg('Nothing to copy.',true);navigator.clipboard?navigator.clipboard.writeText(v).then(function(){msg('Copied.')},fallback):fallback()}}
function loadImage(file){return new Promise(function(ok,no){var u=URL.createObjectURL(file),i=new Image();i.onload=function(){URL.revokeObjectURL(u);ok(i)};i.onerror=function(){URL.revokeObjectURL(u);no(new Error('Could not open "'+file.name+'". Use a JPG, PNG or WebP image.'))};i.src=u})}
function canvasBlob(img,w,h,type,q){return new Promise(function(ok,no){if(w*h>40e6)return no(new Error('That size is too large for the browser. Use a smaller size.'));var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,w,h)}x.imageSmoothingQuality='high';x.drawImage(img,0,0,w,h);c.toBlob(function(b){b&&b.type===type?ok(b):no(new Error('Your browser could not create this file.'))},type,q)})}
var EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
function stem(n){return n.replace(/\.[^.]+$/,'')}
function run(btn,fn){$(btn).onclick=function(){var b=this;clearOut();b.disabled=true;Promise.resolve().then(fn).catch(function(e){msg(e.message||'Something went wrong.',true)}).then(function(){b.disabled=false})}}
