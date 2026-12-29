/* Urine tools and insulin. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-urine-history','ssdk-urineph-history','ssdk-sg-history','ssdk-urineprotein-history','ssdk-urineglucose-history','ssdk-urineketone-history','ssdk-urinebilirubin-history','ssdk-urobilinogen-history','ssdk-urinenitrite-history','ssdk-urineleukocyte-history','ssdk-insulin-history','ssdk-urine-routine-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
var ROUTINE=TOOL==='urine-routine-analyzer';
// qualitative lines: name, option labels, kind per option, title per option, note
var Q={
 pdip:{n:'Protein (dipstick)',o:['Negative','Trace','1+','2+','3+','4+'],k:['good','info','warn','warn','warn','warn'],t:['Not detected (normal)','Trace amount','Protein detected','Protein detected','Protein detected','Protein detected'],
  note:'Protein is usually low in urine. Larger amounts can be linked to kidney problems (including diabetic kidney disease), heart failure, dehydration, multiple myeloma, urinary tract problems, and pregnancy problems such as preeclampsia.',trace:'A trace result is a borderline reading. Ask your doctor whether to repeat the test.'},
 glu:{n:'Glucose',o:['Negative','Trace','1+','2+','3+','4+'],k:['good','warn','warn','warn','warn','warn'],t:['Not detected (normal)','Glucose detected','Glucose detected','Glucose detected','Glucose detected','Glucose detected'],
  note:'Glucose is normally not detectable in urine. A positive result may point to poorly controlled diabetes. A blood sugar test is the way to check.',trace:'A trace result is a small amount. Ask your doctor whether to repeat the test.'},
 ket:{n:'Ketones',o:['Negative','Trace','Small (1+)','Moderate (2+)','Large (3+)'],k:['good','info','info','warn','warn'],t:['Not detected (normal)','Trace amount','Small amount','Moderate amount','Large amount'],
  note:'Ketones form when the body burns fat for fuel. Small amounts can appear with fasting, a low-carbohydrate or high-protein diet, prolonged vomiting, high fever, serious illness, an overactive thyroid, breastfeeding without enough food and fluids, or SGLT-2 inhibitor medicines. Large amounts can mean ketoacidosis, which can be life-threatening in diabetes.',
  trace:'Small amounts can be seen with fasting or a low-carbohydrate diet. Ask your doctor if you are unsure.',urgent:3},
 bil:{n:'Bilirubin',o:['Negative','Trace / 1+','Moderate / 2+','Large / 3+'],k:['good','warn','warn','warn'],t:['Not detected (normal)','Bilirubin detected','Bilirubin detected','Bilirubin detected'],
  note:'Bilirubin is normally not detectable in urine. A doctor should look for the cause. Liver and bile duct problems are among the possible reasons.'},
 uro:{n:'Urobilinogen',o:['Normal','Increased','Absent or very low'],k:['good','warn','warn'],t:['Normal','Increased','Absent or very low'],
  note:['','High urobilinogen can be linked to hepatitis or cirrhosis, liver damage from medicines, or hemolytic anemia (red cells breaking down faster than they are made).','Low or no urobilinogen can be linked to a blockage of the bile ducts, a blockage of blood flow through the liver, or a liver function problem.']},
 nit:{n:'Nitrite',o:['Negative','Positive'],k:['good','warn'],t:['Not detected (normal)','Nitrite detected'],
  note:'Nitrite is not normally found in urine. A positive result may point to a urinary tract infection (UTI). A lab urine test confirms it.'},
 leu:{n:'Leukocytes (leukocyte esterase)',o:['Negative','Trace','Moderate (2+)','Large (3+)'],k:['good','warn','warn','warn'],t:['Not detected (normal)','Leukocytes detected','Leukocytes detected','Leukocytes detected'],
  note:'A positive result suggests white blood cells in the urine and may point to a urinary tract infection. It is not always a UTI: Trichomonas infection and vaginal secretions can also cause it, and a lot of protein or vitamin C can hide a positive result.'},
 blo:{n:'Blood (hemoglobin)',o:['Negative','Trace','Moderate (2+)','Large (3+)'],k:['good','warn','warn','warn'],t:['Not detected (normal)','Blood detected','Blood detected','Blood detected'],
  note:'Hemoglobin and red blood cells are not normally found in urine. Possible causes include kidney stones and, less often, bladder or kidney cancer. A doctor needs to look into it.'}};
var N={ph:{n:'Urine pH',r:[4.6,8.0],max:14,u:'',ref:'4.6 to 8.0'},sg:{n:'Specific gravity',r:[1.005,1.030],min:1,max:1.06,u:'',ref:'1.005 to 1.030'}};
var NOTES={ph:{'1':'A higher (more alkaline) urine pH can be linked to kidneys that do not clear acid well (renal tubular acidosis), kidney failure, vomiting, stomach suction and urinary tract infection.','-1':'A lower (more acidic) urine pH can be linked to diarrhea, metabolic acidosis such as diabetic ketoacidosis, and starvation.'},
 sg:{'1':'A higher specific gravity (more concentrated urine) can be linked to dehydration or fluid loss, glucose in the urine, heart failure, a high blood sodium, adrenal insufficiency, narrowed kidney arteries, shock and SIADH.','-1':'A lower specific gravity (more dilute urine) can be linked to drinking a lot of fluid, diabetes insipidus, kidney tubule damage, kidney failure, low blood sodium and a severe kidney infection.'}};
function numVal(k){
 var v=val(k);if(v===null)return null;var d=N[k],lo=d.min===undefined?0:d.min;
 if(!(v>lo&&v<=d.max)&&!(v===lo&&false))throw 'Check the '+d.n.toLowerCase()+' number.';
 if(k==='sg'&&v<1)throw 'Check the specific gravity number.';return v;
}
function numCard(k,v){var d=N[k],pos=v<d.r[0]?-1:v>d.r[1]?1:0;
 return{kind:pos?'warn':'good',label:d.n,value:String(v),title:['Below this reference range','Within this reference range','Above this reference range'][pos+1],ref:'Reference range used: '+d.ref,bad:!!pos,pos:pos}}
function sel(k){var e=$(k);if(!e||e.value==='')return null;return +e.value}
function qCard(k,i){var d=Q[k],bad=d.k[i]==='warn';return{kind:d.k[i],label:d.n,value:d.o[i],title:d.t[i],bad:bad,i:i}}
function r2(x){return Math.round(x*100)/100}
function calc(){
 var a=val('age'),cards=[],n=[],bad=false,any=false,urgent=false;
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 function addQ(k){var i=sel(k);if(i===null)return false;var c=qCard(k,i);cards.push(c);any=true;if(c.bad)bad=true;var d=Q[k];
  if(k==='uro'){if(d.note[i]&&n.indexOf(d.note[i])<0)n.push(d.note[i])}
  else if(i>0){var t=d.k[i]==='info'&&d.trace&&i<=(k==='ket'?2:1)?d.trace:d.note;if(n.indexOf(t)<0)n.push(t);if(k==='pdip'&&i===1&&n.indexOf(d.note)<0&&false)n.push(d.note);if(d.urgent&&i>=d.urgent)urgent=true}
  return true}
 function addN(k){var v=numVal(k);if(v===null)return false;var c=numCard(k,v);cards.push(c);any=true;if(c.bad){bad=true;n.push(NOTES[k][c.pos])}return true}
 if(TOOL==='insulin-analyzer'){
  var ins=val('ins');if(ins===null)throw 'Enter insulin.';if(!(ins>0&&ins<=1000))throw 'Check the insulin number.';
  var lo=val('lo'),hi=val('hi');if(lo===null||hi===null)throw 'Enter both lab limits from your report. The sources used here give no fixed insulin range.';
  if(!(lo>=0&&hi>lo&&hi<=1000))throw 'Enter both lab limits, with the upper limit larger than the lower one.';
  var pos=ins<lo?-1:ins>hi?1:0;
  cards.push({kind:pos?'warn':'good',label:'Insulin',value:ins+' µIU/mL',title:['Below your lab’s range','Within your lab’s range','Above your lab’s range'][pos+1],ref:'Your lab’s range: '+lo+' to '+hi+' µIU/mL'});bad=!!pos;
  var g=val('glc');
  if(g!==null){var mm=$('gunit').value==='mmol/L';if(!(g>0&&g<=(mm?60:1000)))throw 'Check the glucose number.';
   var gm=mm?g:g/18;cards.push({kind:'info',label:'HOMA-IR (calculated)',value:String(r2(ins*gm/22.5)),title:'Number only',ref:'Insulin × glucose (mmol/L) ÷ 22.5. No official cut-off is used here.'});
   n.push('HOMA-IR is shown as a number only. Use a fasting sample for both insulin and glucose, and ask your doctor how to read it.')}
  n.push('Insulin is read together with blood glucose. High insulin with normal or slightly high glucose can go with insulin resistance. High or normal insulin with low glucose can mean too much insulin. Low insulin with high glucose can mean the pancreas is not making enough.');
  n.push('Out-of-range insulin does not always mean a medical condition. Doctors often add other tests, such as C-peptide.');
  any=true;
 }else if(TOOL==='urine-protein-analyzer'){
  var d1=addQ('pdip'),r=val('prand'),h=val('p24');
  if(r!==null){if(!(r>=0&&r<=100000))throw 'Check the random protein number.';var p1=r>14;cards.push({kind:p1?'warn':'good',label:'Protein, random sample',value:r+' mg/dL',title:p1?'Above this reference range':'Within this reference range',ref:'Reference range used: 0 to 14 mg/dL',bad:p1});any=true;if(p1){bad=true;n.push(Q.pdip.note)}}
  if(h!==null){if(!(h>=0&&h<=100000))throw 'Check the 24-hour protein number.';var p2=h>150;cards.push({kind:p2?'warn':'good',label:'Protein, 24-hour collection',value:h+' mg/24 h',title:p2?'Above this reference range':'Within this reference range',ref:'Reference range used: up to 150 mg per 24 hours (MedlinePlus lists 30 to 150)',bad:p2});any=true;if(p2){bad=true;if(n.indexOf(Q.pdip.note)<0)n.push(Q.pdip.note)}}
  if(!any)throw 'Enter at least one protein result.';
  if(bad)n.push('Protein in the urine during pregnancy needs prompt medical advice, because it can be a sign of preeclampsia.');
 }else if(ROUTINE){
  addN('ph');addN('sg');['pdip','glu','ket','bil','uro','nit','leu','blo'].forEach(addQ);
  if(!any)throw 'Enter at least one result.';
  var out=cards.filter(function(c){return c.bad}).length;
  cards.unshift({kind:out?'warn':'good',label:'Together',value:out?out+' of '+cards.length+' results need a doctor’s attention':'All '+cards.length+' results are normal',title:''});
  n.push('A dipstick is a screening test. Results should be read with symptoms and, if needed, a lab test.');
 }else if(N[{'urine-ph-analyzer':'ph','specific-gravity-analyzer':'sg'}[TOOL]]){
  var k=TOOL==='urine-ph-analyzer'?'ph':'sg';if(!addN(k))throw 'Enter '+N[k].n.toLowerCase()+'.';
 }else{
  var k2={'urine-glucose-analyzer':'glu','urine-ketone-analyzer':'ket','urine-bilirubin-analyzer':'bil','urine-urobilinogen-analyzer':'uro','urine-nitrite-analyzer':'nit','urine-leukocyte-analyzer':'leu'}[TOOL];
  if(!addQ(k2))throw 'Select your result.';
 }
 if(urgent)n.push('Get medical help right away if you have nausea or vomiting, belly pain, confusion, trouble breathing, extreme tiredness or sleepiness, or fruity-smelling breath. These can be signs of ketoacidosis.');
 if(bad&&!urgent)n.push('Contact a doctor about an abnormal result.');
 if($('treated').checked)n.push('With diabetes, kidney, liver or urinary conditions, pregnancy, or some medicines, your results can mean something different. Follow the advice your doctor gave you.');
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
