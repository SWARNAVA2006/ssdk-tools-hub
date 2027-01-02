/* Pancreas enzyme and autoimmune tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-amylase-history','ssdk-lipase-history','ssdk-ana-history','ssdk-rf-history','ssdk-ccp-history','ssdk-autoimmune-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
function card(kind,label,value,title,ref){return{kind:kind,label:label,value:value,title:title,ref:ref}}
function rng(v,lo,hi){return v<lo?['warn','Below the published range']:v>hi?['warn','Above the published range']:['good','Within the published range']}
var ANAT={neg:'Negative','40':'1:40','80':'1:80','160':'1:160','320':'1:320','640':'1:640',high:'Higher than 1:640',pos:'Positive (titer not stated)'};
function anaCard(k){
 if(k==='neg')return card('good','ANA','Negative','Negative as reported','A lack of ANA makes lupus (SLE) much less likely');
 var hi=(k==='160'||k==='320'||k==='640'||k==='high'),lo=(k==='40'||k==='80');
 return card(hi?'warn':'info','ANA',ANAT[k],hi?'At or above 1:160, which some labs call positive':lo?'Below 1:160 (low titer)':'Reported as positive','Some, but not all, labs report a titer of 1:160 or higher as positive. Your lab report decides.');
}
function anaNotes(k,n){
 if(k==='neg'){n.push('A negative ANA makes lupus (SLE) much less likely, but it does not rule out every condition.');return}
 n.push('A positive ANA is not enough to make a diagnosis. For lupus (SLE), a doctor also needs clinical features and certain specific ANA antibodies.');
 n.push('A positive ANA strongly suggests systemic sclerosis, primary Sjögren syndrome or drug-induced lupus. It can also be found with mixed connective tissue disease, polymyositis or dermatomyositis, autoimmune hepatitis, rheumatoid arthritis, hepatitis C, HIV, Epstein-Barr virus, lymphomas, thyroid disease and parvovirus.');
 n.push('ANA can be positive in relatives of people with lupus who do not have lupus themselves, and there is a very low chance of developing lupus later if the only finding is a low titer.');
}
function rfCard(pos){return pos?card('warn','RF','Positive','Above the published limit','Published limits: below 15 IU/mL, or below a titer of 1:80'):card('good','RF','Negative','Below the published limit','Published limits: below 15 IU/mL, or below a titer of 1:80')}
function combo(ccp,rf,n){
 if(ccp&&rf){
  if(ccp==='pos'&&rf==='pos')n.push('MedlinePlus says a positive anti-CCP with a positive RF means you probably have rheumatoid arthritis. Only a doctor can confirm it.');
  else if(ccp==='pos')n.push('A positive anti-CCP with a negative RF could mean early rheumatoid arthritis, or that it will develop later.');
  else if(rf==='neg')n.push('A negative anti-CCP with a negative RF means rheumatoid arthritis is less likely. Your doctor may order more tests to find the cause of your symptoms.');
  else n.push('The sources used here do not describe a negative anti-CCP with a positive RF. A positive RF is also seen in many people who do not have rheumatoid arthritis, so a doctor reads it with your symptoms.');
 }else if(ccp==='pos')n.push('A positive anti-CCP is more specific for rheumatoid arthritis than RF. The result is read together with an RF test, a physical exam and your symptoms. CCP antibodies can also appear with Sjögren disease, lupus, active tuberculosis and chronic lung disease.');
 else if(ccp==='neg')n.push('A negative anti-CCP makes rheumatoid arthritis less likely, and your doctor may order other tests such as RF, X-rays, ESR, CRP or ANA.');
}
function calc(){
 var a=val('age'),cards=[],n=[];
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 if(TOOL==='amylase-analyzer'||TOOL==='lipase-analyzer'){
  var am=TOOL==='amylase-analyzer',nm=am?'Amylase':'Lipase',v=val('val'),k=$('unit').value==='µkat/L';
  if(v===null)throw 'Enter your '+nm.toLowerCase()+' result.';
  if(!(v>=0&&v<=(k?100:6000)))throw 'Check the '+nm.toLowerCase()+' number.';
  var r=am?(k?[0.67,2.34]:[40,140]):(k?[0,2.67]:[0,160]),u=k?'µkat/L':'U/L',b=rng(v,r[0],r[1]);
  cards.push(card(b[0],nm,v+' '+u,b[1],'Published range: '+r[0]+' to '+r[1]+' '+u));
  if(b[1].indexOf('Above')===0){
   if(am){n.push('A high amylase can come from acute pancreatitis, pancreatic, ovarian or lung cancer, gallbladder inflammation, a salivary gland infection (such as mumps) or blocked salivary duct, an intestinal blockage, macroamylasemia, a pancreatic or bile duct blockage, a perforated ulcer, a tubal pregnancy that may have ruptured, or viral hepatitis.');n.push('Aspirin, birth control pills, opiates and thiazide diuretics can raise the result. The test is mostly used to diagnose or follow acute pancreatitis, so a high result alone does not show a specific cause.')}
   else n.push('A high lipase can come from a bowel obstruction, celiac disease, pancreatic cancer, pancreatitis, a pancreatic or bile duct blockage, a pancreatic pseudocyst, a perforated ulcer, kidney failure or salivary gland inflammation.');
  }
  if(b[1].indexOf('Below')===0&&am)n.push('A low amylase can come from a bone fracture, congestive heart failure, pancreatic damage with scarring, gastrointestinal cancer or pregnancy.');
  if(!am)n.push('The source does not describe a low lipase level. Birth control pills, cholinergic medicines, indomethacin, opiates and thiazide diuretics can affect the result, and you should not eat for 8 hours before the test.');
  else n.push('Avoid alcohol before the test.');
  n.push('Get urgent medical help for severe or constant belly pain, especially with vomiting or fever.');
 }else if(TOOL==='ana-analyzer'){
  var res=$('res').value;if(!res)throw 'Select your ANA result.';
  cards.push(anaCard(res));
  var p=$('pat').value;if(p)cards.push(card('info','Pattern',p==='other'?'Other or not sure':p.charAt(0).toUpperCase()+p.slice(1),'','The pattern is read by your doctor with the titer and your symptoms.'));
  anaNotes(res,n);
 }else if(TOOL==='rf-analyzer'){
  var iu=val('val'),ti=val('tit');
  if(iu===null&&ti===null)throw 'Enter your RF in IU/mL, or the titer number.';
  if(iu!==null&&ti!==null)throw 'Enter either the IU/mL value or the titer, not both.';
  var pos;
  if(iu!==null){if(!(iu>=0&&iu<=100000))throw 'Check the RF number.';pos=iu>=15;
   cards.push(card(pos?'warn':'good','RF',iu+' IU/mL',pos?'At or above 15 IU/mL (positive)':'Below 15 IU/mL (normal)','Published limit: below 15 IU/mL'))}
  else{if(!(ti>=1&&ti<=100000))throw 'Check the titer number. Enter the number after 1:.';pos=ti>=80;
   cards.push(card(pos?'warn':'good','RF','1:'+ti,pos?'At or above 1:80 (positive)':'Below 1:80 (normal)','Published limit: below a titer of 1:80'))}
  if(pos){
   n.push('A positive RF is mostly used to help diagnose rheumatoid arthritis or Sjögren syndrome. The higher the level, the more likely one of these is present, but many people with a high RF have neither. An anti-CCP test is usually the next step.');
   n.push('A high RF can also occur with hepatitis C, lupus, dermatomyositis, polymyositis, sarcoidosis, mixed cryoglobulinemia, mixed connective tissue disease, infections, some kidney diseases, leukemia, multiple myeloma, and chronic lung or liver disease. RF cannot diagnose these.');
   n.push('Some healthy people with no other medical problems have a higher than normal RF.');
  }else n.push('A low or negative RF usually means rheumatoid arthritis or Sjögren syndrome is less likely, but some people who have them still have a negative or low RF.');
 }else if(TOOL==='anti-ccp-analyzer'){
  var c=$('ccp').value,rf=$('rf').value;if(!c)throw 'Select your anti-CCP result.';
  cards.push(card(c==='pos'?'warn':'good','Anti-CCP',c==='pos'?'Positive':'Negative',c==='pos'?'CCP antibodies found':'No CCP antibodies found',''));
  if(rf)cards.push(rfCard(rf==='pos'));
  combo(c,rf,n);
 }else{
  var an=$('ana').value,r2=$('rf').value,c2=$('ccp').value;
  if(!an&&!r2&&!c2)throw 'Enter at least one result.';
  if(an)cards.push(anaCard(an));
  if(r2)cards.push(rfCard(r2==='pos'));
  if(c2)cards.push(card(c2==='pos'?'warn':'good','Anti-CCP',c2==='pos'?'Positive':'Negative',c2==='pos'?'CCP antibodies found':'No CCP antibodies found',''));
  if(c2)combo(c2,r2,n);else if(r2==='pos')n.push('A positive RF is seen in rheumatoid arthritis and Sjögren syndrome, but also in many people with neither. An anti-CCP test is usually the next step.');
  else if(r2==='neg')n.push('A negative RF makes rheumatoid arthritis less likely, but some people who have it still have a negative RF.');
  if(an)anaNotes(an,n);
 }
 if(cards.some(function(c){return c.kind==='warn'}))n.push('Contact a doctor about a result outside the range.');
 if($('treated').checked)n.push('Pregnancy, regular medicines and long-term conditions can change these results. Follow the advice your doctor gave you.');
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
