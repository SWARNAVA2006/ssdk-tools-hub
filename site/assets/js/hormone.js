/* Hormone tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-estradiol-history','ssdk-prolactin-history','ssdk-testosterone-history','ssdk-cortisol-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
function card(kind,label,value,title,ref){return{kind:kind,label:label,value:value,title:title,ref:ref}}
/* Published ranges: [low, high] in each unit. */
var EST={m:{u1:[10,50],u2:[36.7,183.6],t:'men'},fpre:{u1:[30,400],u2:[110,1468.4],t:'women before menopause'},fpost:{u1:[0,30],u2:[0,110],t:'women after menopause'}};
var TES={'m1':{u1:[249,836],u2:[8.6,29.0],t:'men 17 to 50'},'m2':{u1:[193,740],u2:[6.7,25.7],t:'men over 50'},'f1':{u1:[8.4,48.1],u2:[0.3,1.7],t:'women 17 to 50'},'f2':{u1:[2.9,40.1],u2:[0.1,1.4],t:'women over 50'}};
var COR={u1:[5,25],u2:[138,690]};
function band(v,r,unit,who,src){
 var k=v<r[0]?['warn','Below the published range']:v>r[1]?['warn','Above the published range']:['good','Within the published range'];
 return{k:k,ref:'Published range for '+who+': '+r[0]+' to '+r[1]+' '+unit};
}
function calc(){
 var a=val('age'),cards=[],n=[];
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 var v=val('val');
 if(TOOL==='estradiol-analyzer'){
  var g=$('grp').value;if(!g)throw 'Select the group.';
  if(v===null)throw 'Enter your estradiol result.';
  var u2=$('unit').value==='pmol/L';
  if(!(v>=0&&v<=(u2?40000:10000)))throw 'Check the estradiol number.';
  var R=EST[g],b=band(v,R[u2?'u2':'u1'],u2?'pmol/L':'pg/mL',R.t);
  cards.push(card(b.k[0],'Estradiol',v+' '+(u2?'pmol/L':'pg/mL'),b.k[1],b.ref));
  if(g==='fpre')n.push('Levels in women change with the time of the month, so a result inside this wide range does not tell you which part of the cycle you are in.');
  if(b.k[0]==='warn')n.push('Conditions linked to an abnormal estradiol level include early puberty in girls, enlarged breasts in men (gynecomastia), absent periods (amenorrhea), reduced ovarian function, genetic conditions such as Klinefelter or Turner syndrome, and rapid weight loss or low body fat. The source does not say which of these goes with a high or a low result.');
 }else if(TOOL==='prolactin-analyzer'){
  var g2=$('grp').value;if(!g2)throw 'Select the group.';
  if(v===null)throw 'Enter your prolactin result.';
  if(!(v>=0&&v<=10000))throw 'Check the prolactin number.';
  var lim=g2==='m'?20:g2==='f'?25:500,who=g2==='m'?'men':g2==='f'?'women who are not pregnant':'pregnant women';
  var hi=v>=lim;
  cards.push(card(hi?'warn':'good','Prolactin',v+' ng/mL',hi?'At or above the published upper limit':'Below the published upper limit','Published limit for '+who+': below '+lim+' ng/mL (same as '+lim+' µg/L)'));
  if(hi){
   n.push('A high prolactin can come from a pituitary tumor that makes prolactin (prolactinoma) or other pituitary problems, a hypothalamus disorder, an underactive thyroid, kidney disease, chest wall injury or irritation, nipple rings, and macroprolactin. Some medicines (antidepressants, estrogens, metoclopramide, opioids, risperidone) and marijuana can also raise it.');
   n.push('Stress, a high-protein meal, breast stimulation or exams, and recent exercise can raise it for a short time. If a result is high, the test may be repeated in the early morning after an 8-hour fast.');
  }
  n.push('The sources do not say what a low prolactin level means.');
 }else if(TOOL==='testosterone-analyzer'){
  var s=$('sex').value;if(!s)throw 'Select your sex.';
  if(v===null)throw 'Enter your testosterone result.';
  var t2=$('unit').value==='nmol/L';
  if(!(v>=0&&v<=(t2?200:5000)))throw 'Check the testosterone number.';
  var key=s+(a<=50?'1':'2'),R2=TES[key],b2=band(v,R2[t2?'u2':'u1'],t2?'nmol/L':'ng/dL',R2.t);
  cards.push(card(b2.k[0],'Total testosterone',v+' '+(t2?'nmol/L':'ng/dL'),b2.k[1],b2.ref));
  if(b2.k[1].indexOf('Below')===0)n.push('Low testosterone can affect sex drive, mood and muscle mass in men. Possible causes include chronic illness, pituitary or hypothalamus problems, an underactive thyroid, delayed puberty, testicular disease, a pituitary tumor that makes prolactin, obesity, obstructive sleep apnea and overtraining. It also falls naturally with age.');
  if(b2.k[1].indexOf('Above')===0)n.push('Possible causes of a high level include androgen resistance, an ovarian tumor, testicular cancer, congenital adrenal hyperplasia, and some medicines or supplements. In women a high level is often checked when there is acne, extra facial or body hair, irregular periods or male-pattern hair thinning.');
  n.push('This checks total testosterone. Levels change through the day, so labs often ask for a morning sample.');
 }else{
  var tm=$('timing').value;if(!tm)throw 'Select when the blood was drawn.';
  if(v===null)throw 'Enter your cortisol result.';
  var c2=$('unit').value==='nmol/L';
  if(!(v>=0&&v<=(c2?5000:200)))throw 'Check the cortisol number.';
  var un=c2?'nmol/L':'mcg/dL';
  if(tm==='pm'){
   cards.push(card('info','Cortisol',v+' '+un,'Number only','The sources give no afternoon or evening range. Use the range printed on your report.'));
   n.push('Cortisol is highest in the morning and falls through the day, so a later sample cannot be read against the 8 a.m. range.');
  }else{
   var b3=band(v,COR[c2?'u2':'u1'],un,'a sample at 8 a.m.');
   cards.push(card(b3.k[0],'Cortisol (8 a.m.)',v+' '+un,b3.k[1],b3.ref));
   if(b3.k[1].indexOf('Above')===0)n.push('Higher than normal cortisol may be linked to Cushing syndrome (from a pituitary growth or a tumor outside the pituitary that makes ACTH), an adrenal tumor that makes too much cortisol, or stress and acute illness.');
   if(b3.k[1].indexOf('Below')===0)n.push('Lower than normal cortisol may be linked to Addison disease, hypopituitarism, or steroid medicines (pills, skin creams, eye drops, inhalers, joint injections) and chemotherapy that suppress the adrenal or pituitary glands.');
  }
 }
 if(cards[0].kind==='warn')n.push('Contact a doctor about a result outside the range.');
 if($('treated').checked)n.push('Hormone medicines, birth control, steroids, pregnancy and long-term conditions can change these results. Follow the advice your doctor gave you.');
 n.push('Ranges differ between labs. Do not start, stop or change a medicine without your doctor.');
 return{cards:cards,notes:n};
}
function clear(){$('out').textContent='';$('msg').textContent='';$('msg').className='';$('actions').hidden=true}
$('med').addEventListener('input',clear);
$('med').addEventListener('change',clear);
$('med').addEventListener('reset',function(){setTimeout(clear)});
$('med').addEventListener('submit',function(e){
 e.preventDefault();clear();var r;
 try{r=calc()}catch(x){if(typeof x!=='string')throw x;$('msg').textContent=x;$('msg').className='bad';return}
 r.cards.forEach(function(d){
  var c=el('div',undefined,'med-card '+d.kind);c.append(el('span',d.label,'med-label'),el('b',d.value));if(d.title)c.append(el('strong',d.title));if(d.ref)c.append(el('span',d.ref,'med-label'));$('out').append(c)});
 var ul=el('ul',undefined,'med-notes');r.notes.forEach(function(t){ul.appendChild(el('li',t))});
 $('out').append(ul,el('p',DISC,'med-small'));$('actions').hidden=false;$('out').scrollIntoView({block:'nearest'});
});
$('copy').onclick=function(){var t=document.querySelector('h1').textContent+'\n'+$('out').innerText;
 function done(ok){$('msg').className='';$('msg').textContent=ok?'Copied.':'Copy did not work. Select the text and copy it.'}
 function fb(){var a=el('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();done(ok)}
 navigator.clipboard?navigator.clipboard.writeText(t).then(function(){done(true)},fb):fb()};
$('print').onclick=function(){window.print()};
})();
