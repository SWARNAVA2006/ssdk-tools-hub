/* Cardiac marker and inflammation tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-troponin-history','ssdk-ckmb-history','ssdk-bnp-history','ssdk-ntprobnp-history','ssdk-ddimer-history','ssdk-pct-history','ssdk-procalcitonin-history','ssdk-crp-history','ssdk-esr-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
var NAME={'troponin-analyzer':'Troponin','ck-mb-analyzer':'CK-MB','nt-probnp-analyzer':'NT-proBNP','d-dimer-analyzer':'D-dimer','procalcitonin-analyzer':'Procalcitonin'};
var CHEST='Call your local emergency number now (India: 112) for chest pain, heaviness or discomfort, pain in the arm, back, shoulder, neck or jaw, trouble breathing, nausea, unusual tiredness, dizziness, heavy sweating or a fast or irregular heartbeat. Symptoms can come and go, so do not wait for them to pass.';
var NOTES={'troponin-analyzer':{ok:['Troponin often does not rise until 2 to 3 hours after symptoms start, so the test is usually repeated within 12 hours. A normal result 12 hours after symptoms began makes a heart attack unlikely.'],
  hi:['A higher than normal troponin usually means some damage to the heart muscle. A very high result most often means a heart attack. Heart failure, myocarditis, a clot in the lung, sepsis and chronic kidney disease can also raise it, so a doctor reads it with your symptoms and other tests. Levels can keep rising for about 24 hours, so repeat tests are common.'],chest:1},
 'ck-mb-analyzer':{ok:[],hi:['High CK-MB is most likely from heart muscle damage, often a heart attack or myocarditis. Pulmonary embolism, heart surgery, heart failure, an underactive thyroid and kidney failure can also raise it. A heart catheter test, injections into a muscle, recent surgery and hard or prolonged exercise can change the result.','CK-MB rises 3 to 6 hours after a heart attack and peaks at 12 to 24 hours. Troponin is used more often to detect a heart attack.'],chest:1},
 'nt-probnp-analyzer':{ok:['A normal result usually makes heart failure unlikely. Being overweight can make the level lower than it really is.'],hi:['A level that is higher than normal for your age and sex may be a sign of heart failure, and other heart tests usually follow. Kidney failure, heart valve or heart muscle disease, a clot in the lung and pulmonary hypertension can also raise it.','Heart failure symptoms include shortness of breath, swelling and tiredness. Tell a doctor if you have them.']},
 'd-dimer-analyzer':{ok:['A normal D-dimer means you probably do not have a clotting disorder. Blood thinner medicines can cause a false negative result.'],hi:['A higher than normal D-dimer may be a sign of a clotting disorder. It does not show where a clot is or why it formed, so more tests are needed. Pregnancy, heart disease, rheumatoid arthritis, recent surgery, older age and being immobile can also raise it.','Seek immediate medical help for signs of a clot in the lung: trouble breathing, cough, chest pain and a fast heartbeat or breathing. For signs of a clot in the leg (pain, swelling, red or darker warm skin), contact a doctor the same day.']},
 'procalcitonin-analyzer':{ok:['Slightly raised levels suggest sepsis is unlikely. They can still reflect a local bacterial infection, a virus, or a systemic infection that is just starting.'],hi:['A high procalcitonin most likely means sepsis, and the higher the level, the higher the risk of severe sepsis and septic shock. Moderately raised levels can point to an early systemic bacterial infection, and they can also come from trauma, burns, recent surgery or a severe heart attack.','This test does not show which germ is causing an infection. It is mainly used for seriously ill people in hospital.']}};
function r2(x){return Math.round(x*100)/100}
function card(kind,label,value,title,ref){return{kind:kind,label:label,value:value,title:title,ref:ref}}
function calc(){
 var a=val('age'),cards=[],n=[];
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 if(NAME[TOOL]){
  var nm=NAME[TOOL],v=val('val'),l=val('lim');
  if(v===null)throw 'Enter '+nm.toLowerCase()+'.';
  if(!(v>=0&&v<=1e7))throw 'Check the '+nm.toLowerCase()+' number.';
  if(l===null)throw 'Enter the upper limit printed on your report. The sources used here give no fixed '+nm+' number.';
  if(!(l>0&&l<=1e7))throw 'Check the upper limit number.';
  var hi=v>l;
  cards.push(card(hi?'warn':'good',nm,String(v),hi?'Above your lab’s upper limit':'Not above your lab’s upper limit','Your lab’s upper limit: '+l));
  var d=NOTES[TOOL];(hi?d.hi:d.ok).forEach(function(t){n.push(t)});
  if(hi)n.push('Contact a doctor about a raised result, and get emergency help if you have symptoms.');
  if(d.chest)n.push(CHEST);
 }else if(TOOL==='crp-analyzer'){
  var t=$('ctype').value;if(!t)throw 'Select the test type (standard CRP or hs-CRP).';
  var c=val('val');if(c===null)throw 'Enter your CRP result.';if(!(c>=0&&c<=2000))throw 'Check the CRP number.';
  var mgdl=$('unit').value==='mg/dL',mgl=mgdl?c*10:c,u=$('unit').value;
  if(t==='hs'){
   var k=mgl<1?['good','Low risk of cardiovascular disease']:mgl<=3?['info','Average risk of cardiovascular disease']:['warn','High risk of cardiovascular disease'];
   cards.push(card(k[0],'hs-CRP',c+' '+u,k[1],'American Heart Association bands (via MedlinePlus): below 1.0 mg/L low, 1.0 to 3.0 average, above 3.0 high'));
   if(k[0]==='warn')n.push('A high hs-CRP means inflammation is present somewhere. It is one risk marker among many, so a doctor reads it with your cholesterol, blood pressure and other risks.');
  }else{
   var d1=mgl/10,k2=d1<0.3?['good','Within the usual range for healthy adults']:d1<1?['info','Minor rise, significance unclear']:d1<=10?['warn','Moderate increase']:['warn','Marked increase'];
   cards.push(card(k2[0],'CRP',c+' '+u,k2[1],'Bands: below 0.3 mg/dL (about 3 mg/L) usual; 0.3 to below 1 minor; 1 to 10 moderate; above 10 marked'));
   if(k2[0]==='warn')n.push('A high CRP means inflammation is present somewhere in the body, but the test cannot show where or why. Possible causes include infection, heart attack, inflammatory bowel disease, rheumatoid arthritis, lupus, rheumatic fever and cancer.');
   if(k2[0]==='info')n.push('A small rise like this has unclear meaning. Ask your doctor whether to repeat the test.');
  }
  n.push('CRP can be slightly higher with age, in women, and in the last half of pregnancy or with birth control pills. A low CRP does not rule out inflammation, because it can stay normal in some people with rheumatoid arthritis or lupus.');
  if(cards[0].kind==='warn')n.push('Contact a doctor about a raised CRP.');
 }else{ // ESR
  var s=$('sex').value;if(!s)throw 'Select your sex. The ESR limit is different for men and women.';
  var e=val('val');if(e===null)throw 'Enter your ESR.';if(!(e>0&&e<=200))throw 'Check the ESR number.';
  var lim=s==='m'?(a<50?15:20):(a<50?20:30),hi2=e>=lim;
  cards.push(card(hi2?'warn':'good','ESR',e+' mm/hr',hi2?'At or above the limit for your sex and age':'Below the limit for your sex and age','Limit used: below '+lim+' mm/hr (Westergren, '+(s==='m'?'men ':'women ')+(a<50?'under 50':'50 and over')+')'));
  if(hi2)n.push('A high ESR can be linked to anemia, some cancers (lymphoma, multiple myeloma), kidney disease, pregnancy, thyroid disease, autoimmune disorders, some infections and tuberculosis. Very high levels can be seen with conditions such as giant cell arteritis. An abnormal result alone does not confirm a diagnosis.');
  n.push('A low ESR can be linked to heart failure, high blood thickness (hyperviscosity), leukemia, polycythemia, sickle cell anemia, low fibrinogen, and low blood protein from liver or kidney disease.');
  if(hi2)n.push('Contact a doctor about a raised ESR.');
 }
 if($('treated').checked)n.push('Heart, kidney, lung, liver or autoimmune conditions, pregnancy, and some medicines (including blood thinners) can change these results. Follow the advice your doctor gave you.');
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
