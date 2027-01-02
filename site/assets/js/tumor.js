/* Tumor marker tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-afp-history','ssdk-ca125-history','ssdk-cea-history','ssdk-psa-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
function card(kind,label,value,title,ref){return{kind:kind,label:label,value:value,title:title,ref:ref}}
function calc(){
 var a=val('age'),cards=[],n=[];
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 var v=val('val');
 if(TOOL==='afp-analyzer'){
  var g=$('grp').value;if(!g)throw 'Select the group.';
  if(v===null)throw 'Enter your AFP result.';
  if(!(v>=0&&v<=1e6))throw 'Check the AFP number.';
  if(g==='fp'){
   cards.push(card('info','AFP',v+' ng/mL','Number only','The source gives no range for pregnancy. Ask your doctor to read it with your pregnancy screening.'));
   n.push('AFP is made by the developing baby and is used in pregnancy screening. A result in pregnancy is read by your doctor with your dates and other tests.');
  }else{
   var k=v<0.7?['warn','Below the published range']:v>9.3?['warn','Above the published range']:['good','Within the published range'];
   cards.push(card(k[0],'AFP',v+' ng/mL',k[1],'Published range for men and women who are not pregnant: 0.7 to 9.3 ng/mL (same as µg/L)'));
   if(k[1].indexOf('Above')===0)n.push('A raised AFP may be linked to cancer of the liver, testes, ovaries, bile ducts, stomach or pancreas, cirrhosis, recovery from hepatitis, or a malignant teratoma. It cannot diagnose any of these on its own, so more tests are needed.');
  }
 }else if(TOOL==='ca125-analyzer'){
  if(v===null)throw 'Enter your CA-125 result.';
  if(!(v>=0&&v<=1e6))throw 'Check the CA-125 number.';
  var hi=v>35;
  cards.push(card(hi?'warn':'good','CA-125',v+' U/mL',hi?'Above 35 U/mL (called abnormal)':'35 U/mL or below','A level above 35 U/mL is considered abnormal'));
  if(hi){
   n.push('A high CA-125 may point to ovarian cancer, other cancers, or conditions that are not cancer, such as endometriosis. In healthy women a high level usually does not mean ovarian cancer, but an abnormal result still needs more testing.');
   n.push('If you already have ovarian cancer, a rise usually suggests the disease has progressed or come back, and a fall suggests treatment is working.');
  }
 }else if(TOOL==='cea-analyzer'){
  var sm=$('smoke').value;if(!sm)throw 'Select whether you smoke.';
  if(v===null)throw 'Enter your CEA result.';
  if(!(v>=0&&v<=1e6))throw 'Check the CEA number.';
  var lim=sm==='y'?5:2.5,hi2=v>lim;
  cards.push(card(hi2?'warn':'good','CEA',v+' ng/mL',hi2?'Above the published range':'Within the published range','Published range for '+(sm==='y'?'smokers: 0 to 5':'non-smokers: 0 to 2.5')+' ng/mL (same as µg/L)'));
  if(hi2){
   n.push('If you were treated for cancer, a high CEA may mean it has come back. Cancers linked to a higher level include breast, reproductive and urinary tract, colon, lung, pancreatic and thyroid cancer.');
   n.push('Other causes include cirrhosis, gallbladder inflammation, heavy smoking, inflammatory bowel disease, a lung infection, pancreatitis and a stomach ulcer.');
  }
  n.push('A high CEA alone cannot diagnose a new cancer, and CEA is not a screening test. It is mainly used to follow treatment and to check for a return of cancer.');
 }else{
  if(v===null)throw 'Enter your PSA result.';
  if(!(v>=0&&v<=10000))throw 'Check the PSA number.';
  var hi3=v>4,young=a<60;
  var k3=hi3?['warn','Above 4.0 ng/mL']:(young&&v>=2.5)?['info','Within 4.0, but above the level usual for men in their 50s or younger']:['good','Within the published range'];
  cards.push(card(k3[0],'PSA',v+' ng/mL',k3[1],'Published: up to 4.0 ng/mL is normal; below 2.5 ng/mL in most men in their 50s or younger'));
  if(hi3)n.push('A high PSA is linked to a higher chance of prostate cancer, but the test cannot diagnose cancer. Only a prostate biopsy can.');
  if(k3[0]!=='good')n.push('PSA can also be raised by a large prostate, a prostate or urinary tract infection, a recent cystoscopy or prostate biopsy, a recent catheter, recent sex or ejaculation, and a recent colonoscopy. A doctor also looks at your age, ethnicity, medicines, PSA trend and exam findings.');
  n.push('Older men often have slightly higher PSA levels. The source gives no numbers for older age groups.');
 }
 if(cards[0].kind==='warn')n.push('Contact a doctor about a result outside the range.');
 if($('treated').checked)n.push('A past or current cancer, a long-term condition or regular medicines can change how these results are read. Follow the advice your doctor gave you.');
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
