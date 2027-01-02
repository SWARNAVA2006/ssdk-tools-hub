/* Diabetes & Blood Sugar tools. Values stay in the page: nothing is stored or sent. [en, bn, hi] */
(function(){
var S={
unit:['Unit'],
fasting:['Fasting blood sugar (no food for at least 8 hours)'],
pp:['Blood sugar 2 hours after'],
ppkind:['The 2-hour reading was taken after'],
meal:['A normal meal (PP test)'],
ogtt:['75 g glucose drink in a lab (OGTT)'],
random:['Random blood sugar (any time of day)'],
a1c:['HbA1c (%)','HbA1c (%)','HbA1c (%)'],
avg:['Average blood sugar over about 3 months'],
eagin:['Estimated average glucose (eAG)'],
mode:['What do you want to do?'],
fromA1c:['I have an HbA1c result'],
fromAvg:['Estimate HbA1c from average sugar'],
a2e:['HbA1c to eAG'],
e2a:['eAG to HbA1c'],
known:['I already have diabetes'],
preg:['I am pregnant'],
symp:['I have symptoms such as strong thirst, passing urine very often or unexplained weight loss'],
check:['Check result'],
calc:['Calculate'],
reset:['Reset'],
copy:['Copy'],
print:['Print'],
copied:['Copied.'],
nocopy:['Copy did not work. Select the text and copy it.'],
need:['Enter a value.'],
needone:['Enter at least one result.'],
badMg:['In mg/dL, enter a value from 20 to 1000. Please check the number and the unit.'],
badMm:['In mmol/L, enter a value from 1.1 to 55.5. Please check the number and the unit.'],
badA1c:['Enter an HbA1c from 3 to 20 %.'],
badEst:['This average gives an HbA1c outside 3 to 20 %. Please check the number and the unit.'],
vlow:['Very low blood sugar'],
low:['Low blood sugar'],
normal:['Normal range'],
pre:['Prediabetes range'],
dm:['Diabetes range'],
mealOk:['Below 140 mg/dL (7.8 mmol/L)'],
mealHi:['Higher than usual after a meal'],
rndOk:['Below the diabetes cut-off'],
rndHi:['High random blood sugar'],
tIn:['Within the usual target'],
tHi:['Above the usual target'],
tUnder:['Below the usual target'],
rndKnown:['No fixed target for a random reading'],
nRndKnown:['Compare it with the plan your doctor gave you. A before-meal or after-meal reading is easier to compare with a target.'],
pregR:['Pregnancy uses different limits'],
estR:['Estimate only, not a lab result'],
nFast:['Normal: 70–99 mg/dL (3.9–5.5 mmol/L). Prediabetes: 100–125 (5.6–6.9). Diabetes: 126 (7.0) or more.'],
nOgtt:['2-hour OGTT. Normal: below 140 mg/dL (7.8 mmol/L). Prediabetes: 140–199 (7.8–11.0). Diabetes: 200 (11.1) or more.'],
nMeal:['A reading after a normal meal depends on what and how much you ate. It cannot diagnose diabetes or prediabetes.'],
nMealHi:['Ask a doctor about a fasting sugar, HbA1c or OGTT test.'],
nRndOk:['A random test below 200 mg/dL (11.1 mmol/L) cannot rule out diabetes, and it cannot show prediabetes. If you are worried, ask for a fasting sugar or HbA1c test.'],
nRndSym:['200 mg/dL (11.1 mmol/L) or more together with classic symptoms meets a diagnostic rule for diabetes. See a doctor soon.'],
nRndNo:['Without classic symptoms, one random reading is not enough for a diagnosis. See a doctor for a fasting sugar or HbA1c test.'],
nA1c:['Normal: below 5.7 %. Prediabetes: 5.7–6.4 %. Diabetes: 6.5 % or more.'],
nA1cLim:['HbA1c can be wrong with anaemia or very low iron, thalassaemia or other haemoglobin variants, G6PD deficiency, recent blood loss or transfusion, kidney or liver disease, pregnancy, HIV and some treatments.'],
nConfirm:['One result in the diabetes range usually does not confirm diabetes. Unless sugar is clearly high with symptoms, a doctor confirms it with a second abnormal result.'],
nPre:['Prediabetes means higher risk of diabetes. Talk to a doctor about activity, food, weight and when to test again.'],
nNorm:['A normal result does not rule out every problem. Follow your doctor’s advice about when to test again.'],
nMix:['The tests disagree. A doctor will usually repeat the test that is above the limit.'],
nTwo:['More than one result is in the diabetes range. Please see a doctor soon to confirm and plan care.'],
nTfast:['Usual before-meal target for many non-pregnant adults with diabetes: 80–130 mg/dL (4.4–7.2 mmol/L). Your own target may be different.'],
nTpp:['Usual after-meal target (peak, 1–2 hours after starting a meal) for many non-pregnant adults with diabetes: below 180 mg/dL (10.0 mmol/L). Your own target may be different.'],
nTa1c:['If you already have diabetes, HbA1c is used to follow control, not to diagnose. A common adult goal is below 7 %, but your doctor sets your own goal.'],
nPreg:['These limits are not for pregnancy. Please show your report to your pregnancy doctor.'],
nEst:['This is a mathematical estimate for an average over about 3 months. Do not enter a single reading. It cannot diagnose diabetes; only a lab HbA1c test can be used for that.'],
nAdag:['eAG uses the ADAG study formula: eAG (mg/dL) = 28.7 × HbA1c − 46.7. A person’s real average can be different.'],
uLow:['Low sugar needs action now. If the person is awake and can swallow: take 15 g of fast sugar (for example glucose powder or tablets, or fruit juice), check again after 15 minutes, and repeat if still low. If the person is confused, fainting, fitting or cannot swallow: do not put food or drink in the mouth; call emergency help (112 in India) and use glucagon if prescribed and you know how.'],
uHigh:['Very high sugar. Contact a doctor today. Go to emergency (112 in India) now if there is vomiting, fruity-smelling breath, trouble breathing, confusion or drowsiness, if ketones are high, or if sugar stays at 300 mg/dL (16.7 mmol/L) or more.'],
disc:['For information only. It is not a diagnosis or treatment advice. The limits are for adults who are not pregnant. Diagnosis uses lab blood tests, not a home glucose meter. Do not change medicine because of this result. Ask your doctor.'],
privacy:['Your values stay on this page. They are not saved or sent anywhere.'],
src:['Sources (checked November 2026)'],
rFast:['Fasting'],rPP:['2-hour'],rA1c:['HbA1c','HbA1c','HbA1c'],rRnd:['Random'],
eHb:['Estimated HbA1c'],eEag:['Estimated average glucose'],
method:['Which score?'],
idrs:['Indian Diabetes Risk Score (MDRF-IDRS)'],
ada:['ADA Risk Test (BMI version)'],
age:['Age in years (20 or older)'],
sex:['Sex'],female:['Woman'],male:['Man'],
waist:['Waist size (cm)'],
act:['Physical activity'],
act0:['Regular vigorous exercise, or heavy physical work'],
act1:['Moderate exercise or activity'],
act2:['Light exercise or activity'],
act3:['No exercise, and mostly sitting'],
par:['Parents with diabetes'],par0:['Neither'],par1:['One parent'],par2:['Both parents'],
famAda:['A parent, brother or sister has diabetes'],
gdm:['I had diabetes during a pregnancy (women)'],
bp:['A doctor has said I have high blood pressure'],
active:['I am physically active'],
asian:['I am of South Asian or other Asian origin (uses a lower weight limit)'],
height:['Height (cm)'],weight:['Weight (kg)'],
badAge:['Enter an age from 20 to 110.'],
badWaist:['Enter a waist size from 40 to 200 cm (not inches).'],
badHW:['Enter height from 100 to 250 cm and weight from 25 to 300 kg.'],
rlow:['Low risk score'],rmed:['Medium risk score'],rhigh:['High risk score'],
aInc:['Increased risk (5 or more)'],aBel:['Below the ADA cut-off of 5'],
score:['Score'],
nIdrs:['IDRS: below 30 low, 30–50 medium, 60 or more high. A score estimates risk. It does not show whether you have diabetes.'],
nAda:['A score of 5 or more means increased risk. The official ADA test uses a height–weight chart; this page uses matching BMI limits (25, 30 and 40; the first becomes 23 for Asian origin), so it is an approximation. A low score does not rule out diabetes.'],
nRiskNext:['Ask a doctor about a blood sugar or HbA1c test, especially with a medium or high score or any symptoms.'],
riskDisc:['For adults who do not already have diabetes and are not pregnant. It is a screening score, not a diagnosis.']
};
var LI={en:0},L=0,last=null,$=function(i){return document.getElementById(i)};
function T(k){var v=S[k];return v?v[L]:k}
function paint(){document.querySelectorAll('[data-t]').forEach(function(e){e.textContent=T(e.getAttribute('data-t'))});if(last)render()}
function setLang(l){L=LI[l]||0;paint()}
addEventListener('ssdk-lang-change',function(e){setLang(e.detail)});
var F=18.016;
/* limits in each unit follow the published pairs, so a value is never re-rounded across a boundary */
var LIM={mg:{vlow:54,low:70,fp:100,fd:126,pp:140,pd:200,tfl:80,tfh:130,tpp:180,high:300,min:20,max:1000},mm:{vlow:3.0,low:3.9,fp:5.6,fd:7.0,pp:7.8,pd:11.1,tfl:4.4,tfh:7.2,tpp:10.0,high:16.7,min:1.1,max:55.5}};
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
function on(id){var e=$(id);return !!(e&&e.checked)}
function glu(id){var v=val(id),u=$('unit').value;if(v===null)return null;var l=LIM[u];if(!(v>=l.min&&v<=l.max))throw u==='mg'?'badMg':'badMm';return{v:v,l:l,u:u,text:v+' '+(u==='mg'?'mg/dL':'mmol/L')}}
function a1cv(id){var v=val(id);if(v===null)return null;if(!(v>=3&&v<=20))throw 'badA1c';return v}
function lowOf(g){return g.v<g.l.vlow?'vlow':g.v<g.l.low?'low':null}
var SEV={vlow:4,low:3,dm:3,mealHi:2,rndHi:3,tHi:2,tUnder:1,pre:2,normal:0,mealOk:0,rndOk:0,tIn:0};
var CLS={vlow:'bad',low:'bad',dm:'bad',rndHi:'bad',pre:'warn',mealHi:'warn',tHi:'warn',tUnder:'warn',pregR:'warn',rndKnown:'info',estR:'info',normal:'good',mealOk:'good',tIn:'good',rndOk:'info',rlow:'good',rmed:'warn',rhigh:'bad',aInc:'bad',aBel:'good'};
/* classify one reading: kind = fast | ogtt | meal | random */
function cat(kind,g){
 var lo=lowOf(g);if(lo)return{k:lo,notes:[],urgent:'uLow'};
 var l=g.l,r;
 if(on('preg'))r={k:'pregR',notes:['nPreg']};
 else if(on('known')){
  if(kind==='fast')r={k:g.v<l.tfl?'tUnder':g.v<=l.tfh?'tIn':'tHi',notes:['nTfast']};
  else if(kind==='random')r={k:'rndKnown',notes:['nRndKnown']};
  else r={k:g.v<l.tpp?'tIn':'tHi',notes:['nTpp']};
 }else if(kind==='fast'){r={k:g.v<l.fp?'normal':g.v<l.fd?'pre':'dm',notes:['nFast']}}
 else if(kind==='ogtt'){r={k:g.v<l.pp?'normal':g.v<l.pd?'pre':'dm',notes:['nOgtt']}}
 else if(kind==='meal'){r={k:g.v<l.pp?'mealOk':'mealHi',notes:g.v<l.pp?['nMeal']:['nMeal','nMealHi']}}
 else{r=g.v<l.pd?{k:'rndOk',notes:['nRndOk']}:{k:'rndHi',notes:[on('symp')?'nRndSym':'nRndNo']}}
 if(g.v>=l.high)r.urgent='uHigh';
 return r}
function a1cCat(a){if(on('preg'))return{k:'pregR',notes:['nPreg','nA1cLim']};if(on('known'))return{k:a<7?'tIn':'tHi',notes:['nTa1c','nA1cLim']};return{k:a<5.7?'normal':a<6.5?'pre':'dm',notes:['nA1c','nA1cLim']}}
function eag(a){var m=28.7*a-46.7;return{mg:m,mm:m/F}}
function ifcc(a){return 10.929*(a-2.15)}
function eagLine(a){var e=eag(a);return[Math.round(e.mg+1e-9)+' mg/dL',(e.mm).toFixed(1)+' mmol/L']}
function followUp(items){var out=[];if(on('known')||on('preg'))return out;var keys=items.map(function(i){return i.k});var d=keys.filter(function(k){return k==='dm'}).length;
 if(d>1)out.push('nTwo');else if(d===1)out.push('nConfirm');
 if(d&&keys.some(function(k){return k==='normal'||k==='pre'}))out.push('nMix');
 if(!d&&keys.indexOf('pre')>-1)out.push('nPre');else if(keys.length&&keys.every(function(k){return k==='normal'}))out.push('nNorm');return out}
var CALC={
 'fasting-sugar-analyzer':function(){var g=glu('v');if(!g)throw 'need';var r=cat('fast',g);return{items:[{label:'rFast',value:g.text,k:r.k}],notes:r.notes.concat(followUp([r])),urgent:r.urgent}},
 'pp-sugar-analyzer':function(){var g=glu('v');if(!g)throw 'need';var r=cat($('ppkind').value,g);return{items:[{label:'rPP',value:g.text,k:r.k}],notes:r.notes.concat(followUp([r])),urgent:r.urgent}},
 'random-sugar-analyzer':function(){var g=glu('v');if(!g)throw 'need';var r=cat('random',g);return{items:[{label:'rRnd',value:g.text,k:r.k}],notes:r.notes,urgent:r.urgent}},
 'blood-sugar-report-analyzer':function(){var items=[],notes=[],urg=[],rs=[];function add(label,text,r){items.push({label:label,value:text,k:r.k});rs.push(r);r.notes.forEach(function(n){if(notes.indexOf(n)<0)notes.push(n)});if(r.urgent&&urg.indexOf(r.urgent)<0)urg.push(r.urgent)}
  var f=glu('v'),p=glu('v2'),a=a1cv('a1c');if(f)add('rFast',f.text,cat('fast',f));if(p)add('rPP',p.text,cat($('ppkind').value,p));if(a!==null)add('rA1c',a+' %',a1cCat(a));if(!items.length)throw 'needone';return{items:items,notes:followUp(rs).concat(notes),urgent:urg.sort(function(x,y){return x==='uLow'?-1:y==='uLow'?1:0}).join(',')}},
 'hba1c-calculator':function(){if($('mode').value==='avg'){var g=glu('v');if(!g)throw 'need';var mg=g.u==='mg'?g.v:g.v*F,a=(mg+46.7)/28.7;if(!(a>=3&&a<=20))throw 'badEst';var lo=lowOf(g);return{items:[{label:'eHb',value:a.toFixed(1)+' %  ('+Math.round(ifcc(a))+' mmol/mol)',k:'estR'}],notes:['nEst','nAdag','nA1cLim'],urgent:g.v>=g.l.high?'uHigh':lo?'uLow':''}}
  var x=a1cv('a1c');if(x===null)throw 'need';var r=a1cCat(x);return{items:[{label:'rA1c',value:x+' %  ('+Math.round(ifcc(x))+' mmol/mol)',k:r.k},{label:'eEag',value:eagLine(x).join('  =  ')}],notes:r.notes.concat(followUp([r]),['nAdag'])}},
 'hba1c-eag-calculator':function(){var x=a1cv('a1c');if(x===null)throw 'need';var r=a1cCat(x),e=eagLine(x);return{items:[{label:'eEag',value:e[0]},{label:'eEag',value:e[1]},{label:'rA1c',value:x+' %  ('+Math.round(ifcc(x))+' mmol/mol)',k:r.k}],notes:r.notes.concat(followUp([r]),['nAdag'])}},
 'eag-calculator':function(){if($('mode').value==='a2e'){var x=a1cv('a1c');if(x===null)throw 'need';var e=eagLine(x);return{items:[{label:'eEag',value:e[0]},{label:'eEag',value:e[1]},{label:'rA1c',value:x+' %  ('+Math.round(ifcc(x))+' mmol/mol)'}],notes:['nAdag','nA1cLim']}}
  var g=glu('v');if(!g)throw 'need';var mg=g.u==='mg'?g.v:g.v*F,a=(mg+46.7)/28.7;if(!(a>=3&&a<=20))throw 'badEst';return{items:[{label:'eHb',value:a.toFixed(1)+' %  ('+Math.round(ifcc(a))+' mmol/mol)',k:'estR'}],notes:['nEst','nAdag']}},
 'diabetes-risk-estimator':function(){var age=val('age');if(!(age>=20&&age<=110))throw 'badAge';var male=$('sex').value==='m';
  if($('method').value==='idrs'){var w=val('waist');if(!(w>=40&&w<=200))throw 'badWaist';var s=(age<35?0:age<50?20:30)+(w<(male?90:80)?0:w<(male?100:90)?10:20)+[0,10,20,30][+$('act').value]+[0,10,20][+$('par').value];return{items:[{label:'score',value:s+' / 100',k:s<30?'rlow':s<60?'rmed':'rhigh'}],notes:['nIdrs','nRiskNext']}}
  var h=val('height'),kg=val('weight');if(!(h>=100&&h<=250&&kg>=25&&kg<=300))throw 'badHW';var bmi=kg/Math.pow(h/100,2),first=on('asian')?23:25;
  var n=(age<40?0:age<50?1:age<60?2:3)+(male?1:0)+(!male&&on('gdm')?1:0)+(on('famAda')?1:0)+(on('bp')?1:0)+(on('active')?0:1)+(bmi>=40?3:bmi>=30?2:bmi>=first?1:0);
  return{items:[{label:'score',value:String(n),k:n>=5?'aInc':'aBel'},{label:'BMI',value:bmi.toFixed(1)}],notes:['nAda','nRiskNext']}}
};
var SLUG=document.querySelector('[data-med]').getAttribute('data-med');
function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function render(){var o=$('out');o.textContent='';var m=$('msg');m.textContent='';m.className='';var r;
 try{r=CALC[SLUG]()}catch(e){if(typeof e!=='string')throw e;m.textContent=T(e);m.className='bad';$('actions').hidden=true;return}
 String(r.urgent||'').split(',').filter(Boolean).forEach(function(u){var d=el('p',T(u),'med-urgent');d.setAttribute('role','alert');o.appendChild(d)});
 r.items.forEach(function(i){var c=el('div',undefined,'med-card '+(CLS[i.k]||'info'));c.appendChild(el('span',T(i.label),'med-label'));c.appendChild(el('b',i.value));if(i.k)c.appendChild(el('strong',T(i.k)));o.appendChild(c)});
 var ul=el('ul',undefined,'med-notes');r.notes.forEach(function(n){ul.appendChild(el('li',T(n)))});o.appendChild(ul);
 o.appendChild(el('p',T('disc'),'med-small'));$('actions').hidden=false}
function sync(){var u=$('unit'),m=$('mode'),meth=$('method');
 if(m){var g=m.value==='avg'||m.value==='e2a';document.querySelectorAll('[data-if]').forEach(function(e){e.hidden=e.getAttribute('data-if')!==(g?'glu':'a1c')})}
 if(meth){document.querySelectorAll('[data-if]').forEach(function(e){e.hidden=e.getAttribute('data-if')!==meth.value});var g2=$('gdm');if(g2)g2.closest('label').hidden=meth.value!=='ada'||$('sex').value==='m'}
 if(u){var mm=u.value==='mm';document.querySelectorAll('input[data-ph]').forEach(function(i){i.placeholder=i.getAttribute('data-ph').split('|')[mm?1:0]})}}
function stale(){last=null;$('out').textContent='';$('msg').textContent='';$('actions').hidden=true}
$('med').addEventListener('input',function(){stale();sync()});
$('med').addEventListener('change',sync);
$('med').addEventListener('submit',function(e){e.preventDefault();last=true;render();if($('out').firstChild)$('out').scrollIntoView({block:'nearest'})});
$('med').addEventListener('reset',function(){setTimeout(function(){stale();sync()})});
$('copy').onclick=function(){var t=document.querySelector('h1').textContent+'\n'+$('out').innerText;function done(ok){$('msg').className='';$('msg').textContent=T(ok?'copied':'nocopy')}
 function fb(){var a=el('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();done(ok)}
 navigator.clipboard?navigator.clipboard.writeText(t).then(function(){done(true)},fb):fb()};
$('print').onclick=function(){window.print()};
var saved=null;try{saved=localStorage.getItem('ssdk-lang')}catch(e){}
sync();setLang(saved||'en');
})();
