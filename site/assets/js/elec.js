/* Electrolyte tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-sodium-history','ssdk-potassium-history','ssdk-chloride-history','ssdk-calcium-history','ssdk-magnesium-history','ssdk-phosphorus-history','ssdk-corrcalcium-history','ssdk-electrolyte-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
var NAME={na:'Sodium',k:'Potassium',cl:'Chloride',hco3:'Bicarbonate',ca:'Calcium',mg:'Magnesium',ph:'Phosphorus',cca:'Corrected calcium'};
// typical adult ranges printed by MedlinePlus, per unit
var R={na:{'mEq/L':[135,145]},k:{'mEq/L':[3.7,5.2]},cl:{'mEq/L':[98,107]},hco3:{'mEq/L':[23,29]},
 ca:{'mg/dL':[8.8,10.3],'mmol/L':[2.2,2.58]},mg:{'mg/dL':[1.7,2.2],'mmol/L':[0.7,0.91]},ph:{'mg/dL':[2.8,4.5]},cca:{'mg/dL':[8.8,10.3]}};
var MAX={na:250,k:15,cl:200,hco3:80,ph:30,ca:{'mg/dL':30,'mmol/L':7.5},mg:{'mg/dL':20,'mmol/L':8}};
var SAME={na:1,k:1,cl:1,hco3:1};
function unitOf(k){if(k==='ca'||k==='mg')return $('unit')?$('unit').value:'mg/dL';if(k==='ph'||k==='cca')return 'mg/dL';return 'mEq/L'}
function disp(k){return SAME[k]?'mEq/L (same as mmol/L)':unitOf(k)}
function get(k,id){
 var v=val(id||k);if(v===null)throw 'Enter '+NAME[k].toLowerCase()+'.';
 var u=unitOf(k),mx=typeof MAX[k]==='object'?MAX[k][u]:MAX[k];
 if(!(v>0&&v<=mx))throw 'Check the '+NAME[k].toLowerCase()+' number.';
 return v;
}
function mk(k,v,own){
 var u=unitOf(k),r=own||R[k][u],pos=v<r[0]?-1:v>r[1]?1:0;
 return{key:k,v:v,u:u,r:r,own:!!own,pos:pos};
}
var WORD={'-1':'Below this reference range','0':'Within this reference range','1':'Above this reference range'};
function card(x,suffix){return{kind:x.pos?'warn':'good',label:NAME[x.key]+(suffix||''),value:x.v+' '+(SAME[x.key]?'mEq/L':x.u),title:WORD[x.pos],ref:(x.own?'Your lab’s range: ':'Reference range used: ')+x.r[0]+' to '+x.r[1]+' '+disp(x.key),bad:!!x.pos}}
var NOTES={
na:{'-1':'Low sodium can be linked to heart failure, some kidney or liver conditions, an underactive thyroid, vomiting or diarrhea, high blood sugar, and medicines such as diuretics and some antidepressants.','1':'High sodium can be linked to not drinking enough or losing fluid (sweating, diarrhea, burns), some adrenal conditions, diabetes insipidus, and some medicines.'},
k:{'-1':'Low potassium can be linked to vomiting or diarrhea, some diuretics, too little potassium in the diet, and some adrenal conditions.','1':'High potassium can be linked to kidney problems (the most common cause), some blood pressure medicines, tissue injury, and too much potassium in the diet.'},
cl:{'-1':'Low chloride can be linked to dehydration, vomiting, burns, heart failure and some hormone conditions.','1':'High chloride can be linked to diarrhea, kidney disease and some conditions that make the blood too acidic.'},
hco3:{'-1':'Low bicarbonate can be linked to diarrhea, kidney disease, ketoacidosis and other causes of too much acid in the blood.','1':'High bicarbonate can be linked to vomiting, dehydration, heart failure and some hormone conditions.'},
ca:{'-1':'Low calcium can be linked to low albumin, vitamin D deficiency, parathyroid or kidney problems, liver disease, low magnesium and pancreatitis.','1':'High calcium can be linked to an overactive parathyroid gland, too much calcium or vitamin D, some cancers, and some medicines.'},
mg:{'-1':'Low magnesium can be linked to alcohol use disorder, long-term diarrhea, uncontrolled diabetes, kidney disease and some medicines, such as diuretics and acid reflux medicines.','1':'High magnesium can be linked to kidney problems, dehydration, adrenal insufficiency and lithium.'},
ph:{'-1':'Low phosphorus can be linked to heavy alcohol use, too little vitamin D, poor nutrition and high calcium from the parathyroid.','1':'High phosphorus can be linked to kidney problems, low parathyroid hormone, too much vitamin D, and phosphate laxatives.'}};
function lab(k){
 var lo=val('lo'),hi=val('hi');if(lo===null&&hi===null)return null;
 if(!(lo!==null&&hi!==null&&lo>=0&&hi>lo))throw 'Enter both lab limits, with the upper limit larger than the lower one, or leave both empty.';
 if(hi>1000)throw 'Check the lab limits.';return [lo,hi];
}
function calc(){
 var a=val('age'),cards=[],n=[],bad=false,k=({'sodium-analyzer':'na','potassium-analyzer':'k','chloride-analyzer':'cl','calcium-analyzer':'ca','magnesium-analyzer':'mg','phosphorus-analyzer':'ph'})[TOOL];
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 if(k){var v=get(k),x=mk(k,v,lab(k));cards.push(card(x));bad=!!x.pos;if(x.pos)n.push(NOTES[k][x.pos]);}
 else if(TOOL==='corrected-calcium-calculator'){
  var c=get('ca'),al=val('alb');if(al===null)throw 'Enter albumin.';if(!(al>=0.5&&al<=7))throw 'Check the albumin number (0.5 to 7 g/dL).';
  var cc=c,corrected=al<4;if(corrected)cc=c+0.8*(4-al);cc=Math.round(cc*100)/100;
  var m=mk('ca',c),y=mk('cca',cc);cards.push(card(m,' (measured)'),card(y,corrected?' (estimated)':' (no correction)'));bad=!!y.pos;
  if(corrected)n.push('Corrected = '+c+' + 0.8 × (4.0 − '+al+') = '+cc+' mg/dL.');else n.push('Albumin is 4.0 g/dL or higher, so no correction is made.');
  n.push('This is only an estimate. If the answer matters, ask for an ionized calcium test.');
  if(y.pos)n.push(NOTES.ca[y.pos]);
 }else{ // panel
  var vs={na:get('na'),k:get('k'),cl:get('cl'),hco3:get('hco3')};
  if(vs.cl>=vs.na||vs.hco3>=vs.na||vs.cl+vs.hco3>vs.na*1.5)throw 'Chloride and bicarbonate must each be lower than sodium. Check the numbers.';
  var xs=['na','k','cl','hco3'].map(function(q){return mk(q,vs[q])});
  var out=xs.filter(function(q){return q.pos});
  cards.push({kind:out.length?'warn':'good',label:'Together',value:out.length?out.length+' of 4 results outside the reference range':'All 4 results within the reference range',title:''});
  xs.forEach(function(q){cards.push(card(q));if(q.pos)n.push(NOTES[q.key][q.pos])});
  var g=Math.round((vs.na-vs.cl-vs.hco3)*10)/10;
  cards.push({kind:'info',label:'Anion gap (calculated)',value:g+' mEq/L',title:'Number only',ref:'Sodium − (chloride + bicarbonate). Labs set their own range.'});
  n.push('Ask your lab or doctor for the normal range of the anion gap. A high gap can point to too much acid in the blood.');
  bad=out.length>0;
 }
 if(bad)n.push('Contact a doctor promptly with an out-of-range result. Sodium, potassium, calcium and magnesium can affect the heart and nerves, so go to emergency care for palpitations, fainting, severe weakness, seizures or confusion.');
 if($('treated').checked)n.push('With kidney disease, heart disease, an endocrine condition, or medicines that change blood salts, your target may be different. Follow the target your doctor gave you.');
 n.push('Ranges differ between labs. Do not start, stop or change any medicine, supplement or salt intake without your doctor.');
 return{cards:cards,notes:n};
}
function clear(){$('out').textContent='';$('msg').textContent='';$('msg').className='';$('actions').hidden=true}
$('med').addEventListener('input',clear);
$('med').addEventListener('change',function(e){clear();if(e.target.id==='unit'){['lo','hi'].forEach(function(s){var i=$(s);if(i)i.value=''})}});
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
