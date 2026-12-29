/* Blood gas, Glasgow Coma Scale and Widal tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-abg-history','ssdk-gcs-history','ssdk-widal-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
function card(kind,label,value,title,ref){return{kind:kind,label:label,value:value,title:title,ref:ref}}
function rng(v,lo,hi){return v<lo?['warn','Below the published range']:v>hi?['warn','Above the published range']:['good','Within the published range']}
function tre(){return $('treated')&&$('treated').checked}
function calc(){
 var a=val('age'),cards=[],n=[];
 if(a===null)throw 'Enter the age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult values.';
 if(TOOL==='abg-analyzer'){
  var k=$('unit').value==='kPa',ph=val('ph'),c=val('pco2'),h=val('hco3'),o=val('po2'),s=val('sao2');
  if(ph===null&&c===null&&h===null&&o===null&&s===null)throw 'Enter at least one value.';
  if(ph!==null&&!(ph>=6.5&&ph<=8))throw 'Check the pH. It should be between 6.5 and 8.';
  if(c!==null&&!(c>0&&c<=(k?27:200)))throw 'Check the PaCO2 number.';
  if(h!==null&&!(h>0&&h<=80))throw 'Check the HCO3 number.';
  if(o!==null&&!(o>0&&o<=(k?93:700)))throw 'Check the PaO2 number.';
  if(s!==null&&!(s>0&&s<=100))throw 'Check the oxygen saturation. It should be above 0 and at most 100.';
  var u=k?'kPa':'mm Hg';
  function one(l,v,lo,hi,unit,ex){if(v===null)return;var b=rng(v,lo,hi);cards.push(card(b[0],l,v+(unit?' '+unit:''),b[1],'Published range: '+lo+' to '+hi+(unit?' '+unit:'')+(ex||'')))}
  one('pH',ph,7.38,7.42,'');
  one('PaCO2',c,k?5.1:38,k?5.6:42,u);
  one('HCO3',h,22,28,'mmol/L');
  if(o!==null){var lo2=k?10:75,hi2=k?13.3:100,b2=rng(o,lo2,hi2);cards.push(card(b2[0],'PaO2',o+' '+u,b2[1],'Published range at sea level: '+lo2+' to '+hi2+' '+u))}
  one('SaO2',s,94,100,'%');
  if($('alt').checked&&o!==null)n.push('PaO2 is lower at altitudes of 3,000 feet (900 meters) and higher, so a lower PaO2 can be expected. Use the range your lab gives for your altitude.');
  n.push('Abnormal results may be due to lung, kidney or metabolic disease, or medicines. Head, neck or other injuries that affect breathing can also change them.');
  n.push('The source does not define acidosis or alkalosis or say which pattern of values points to each, so this tool does not name one. A doctor reads all the values together.');
 }else if(TOOL==='gcs-calculator'){
  var e=$('eye').value,v=$('ver').value,m=$('mot').value;
  if(!e||!v||!m)throw 'Select the eye, verbal and motor responses.';
  var t=(+e)+(+v)+(+m),sev=t>=13?['good','Mild (13 to 15)']:t>=9?['warn','Moderate (9 to 12)']:['warn','Severe (3 to 8)'];
  cards.push(card(sev[0],'GCS total',String(t)+' of 15',sev[1],'E'+e+' V'+v+' M'+m+'. For a head injury: 13 to 15 mild, 9 to 12 moderate, 3 to 8 severe'));
  if(t<=8)n.push('A score of 8 or lower generally means a coma. This is a medical emergency. Call your local emergency number now (India: 112).');
  else if(t<=12)n.push('A score from 9 to 12 means a moderate injury to the brain after a head injury. Get urgent medical care now.');
  else if(t<=14)n.push('A score of 13 to 15 after a head injury is a mild injury (concussion), but any score below 15 needs a medical check the same day.');
  else n.push('A score of 15 is the highest score. After a head injury, a person should still be checked by a doctor if they have a headache, vomiting, confusion or drowsiness.');
  n.push('The score does not capture all details of the exam, and it may not be usable on a ventilator, with a language barrier, or with vision or hearing loss. It is one factor in prognosis, not the only one. It should be scored by a trained person.');
 }else{
  var oo=val('o'),hh=val('h'),cu=val('cut');
  if(oo===null&&hh===null)throw 'Enter the O titer, the H titer, or both.';
  if(cu===null)throw 'Enter the cut-off printed on your report. The source gives no fixed cut-off.';
  [['O',oo],['H',hh]].forEach(function(p){if(p[1]!==null&&!(p[1]>=1&&p[1]<=1e6))throw 'Check the '+p[0]+' titer. Enter the number after 1:.'});
  if(!(cu>=1&&cu<=1e6))throw 'Check the cut-off. Enter the number after 1:.';
  [['O',oo],['H',hh]].forEach(function(p){if(p[1]===null)return;var hi=p[1]>=cu;
   cards.push(card(hi?'warn':'good',p[0]+' titer','1:'+p[1],hi?'At or above your lab’s cut-off':'Below your lab’s cut-off','Your lab’s cut-off: 1:'+cu))});
  n.push('The Widal test is not specific for typhoid fever and can be positive when a person does not have the infection. WHO advises not to rely too much on it, so a result below the cut-off does not settle the question either.');
  n.push('A blood culture is the usual first-line test for typhoid fever, ideally during the first week of fever. Stool, urine or bone marrow cultures may also be used.');
  if(cards.some(function(c){return c.kind==='warn'}))n.push('See a doctor about your fever and this result.');
 }
 if(cards.some(function(c){return c.kind==='warn'})&&TOOL==='abg-analyzer')n.push('Contact a doctor about a result outside the range.');
 if(tre())n.push('Long-term conditions and regular medicines can change these results. Follow the advice your doctor gave you.');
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
