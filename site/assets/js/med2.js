/* Kidney & renal tools. Values stay in the page: nothing is stored or sent. [en, bn, hi] */
(function(){
var S={
privacy:['Your values stay on this page. They are not saved or sent anywhere.'],
units:['Units on your report'],
uConv:['mg/dL','mg/dL','mg/dL'],
uUmol:['µmol/L','µmol/L','µmol/L'],
uMmol:['mmol/L','mmol/L','mmol/L'],
uSI:['µmol/L and mmol/L (SI)'],
sex:['Sex (used by the reference range or formula)'],
female:['Female'],male:['Male'],
age:['Age in years (18 or older)'],
weight:['Body weight (kg)'],
creat:['Serum creatinine (blood)'],
urea:['Blood urea'],
bun:['BUN (blood urea nitrogen)'],
ureaOrBun:['Urea or BUN value'],
kind:['My report shows'],
kUrea:['Urea'],kBun:['BUN','BUN','BUN'],
dir:['Convert'],
d1:['Urea to BUN'],d2:['BUN to urea'],
uric:['Serum uric acid (blood)'],
sodium:['Sodium (mEq/L or mmol/L)'],
potassium:['Potassium (mEq/L or mmol/L)'],
preg:['I am pregnant'],
check:['Check result'],calc:['Calculate'],reset:['Reset'],copy:['Copy'],print:['Print'],
copied:['Copied.'],
nocopy:['Copy did not work. Select the text and copy it.'],
need:['Enter all the values asked for.'],
needone:['Enter at least one result.'],
badAge:['Enter an age from 18 to 120. These tools are not for children.'],
badWeight:['Enter a weight from 30 to 300 kg.'],
badCreat:['Check the creatinine number and unit.'],
badUrea:['Check the urea or BUN number and unit.'],
badUric:['Check the uric acid number and unit.'],
badNa:['Check the sodium number (allowed here: 90 to 200).'],
badK:['Check the potassium number (allowed here: 1 to 12).'],
below:['Below this reference range'],
within:['Within this reference range'],
above:['Above this reference range'],
ref:['Reference range used'],
rCreat:['Creatinine'],rUrea:['Blood urea'],rBun:['BUN','BUN','BUN'],rUric:['Uric acid'],rNa:['Sodium'],rK:['Potassium'],
rRatio:['BUN : creatinine ratio'],
rEgfr:['eGFR (CKD-EPI 2021), mL/min/1.73 m²','eGFR (CKD-EPI 2021), mL/min/1.73 m²','eGFR (CKD-EPI 2021), mL/min/1.73 m²'],
rCrcl:['Estimated creatinine clearance (Cockcroft-Gault), mL/min'],
G1:['G1: normal or high function'],
G2:['G2: slightly reduced'],
G3a:['G3a: mildly to moderately reduced'],
G3b:['G3b: moderately to severely reduced'],
G4:['G4: severely reduced'],
G5:['G5: in the kidney failure range'],
hi20:['Above 20 : 1'],
mid:['From 10 : 1 to 20 : 1'],
lo10:['Below 10 : 1'],
est:['Calculated estimate'],
nLab:['Reference ranges differ between labs and methods. Use the range printed on your own report first.'],
nAdult:['These ranges are for adults. Children and pregnancy need different limits.'],
nOne:['One number cannot show whether your kidneys are healthy. A doctor reads it with other tests, your history and earlier results.'],
nOut:['A value outside the range does not always mean disease. Please show the report to a doctor.'],
nEmerg:['Get emergency care now (India: 112) for chest pain, trouble breathing, fainting, new confusion, a fit, severe weakness, or if you are passing very little or no urine.'],
uKhi:['High potassium can affect the heart even when you feel well. Contact a doctor today. With chest pain, trouble breathing, a slow or irregular heartbeat, fainting or severe weakness, call emergency services now (India: 112).'],
uKlo:['Low potassium needs medical advice soon. With a fast or irregular heartbeat, fainting, trouble breathing or severe weakness, call emergency services now (India: 112).'],
uNa:['Sodium outside the range needs medical advice soon. With confusion, unusual sleepiness, a fit or fainting, call emergency services now (India: 112).'],
uEgfr:['An eGFR this low needs prompt review by a doctor. If you already have a kidney doctor and a plan, follow it and share this result.'],
nUrea:['This urea range is converted from the BUN range of 6–20 mg/dL (urea = BUN × 2.14). Dehydration, a high-protein diet, bleeding in the gut and some medicines can also change it.'],
nConvert:['Urea counts the whole molecule; BUN counts only its nitrogen. So urea is about 2.14 times BUN. A conversion does not say whether the result is normal.'],
nRatio:['Sources use different cut-offs (some treat more than 15 as high, others more than 20). The ratio alone cannot show the cause. Protein intake, bleeding, infection, injury and steroid medicines can change it, and it may not apply with long-term kidney disease or recent water tablets (diuretics).'],
nCkd:['Chronic kidney disease means a problem that lasts more than 3 months. One eGFR result cannot diagnose it.'],
nG12:['G1 or G2 alone is not kidney disease. It counts only with signs of kidney damage, such as albumin in the urine or a structural problem.'],
nUacr:['Ask about a urine albumin test (UACR). eGFR alone can miss kidney damage.'],
nStable:['The estimate is reliable only when creatinine is steady. It can mislead with sudden kidney injury, or with very high or very low muscle mass.'],
nCg:['This is an older formula. It was developed from men only, with the female factor estimated. It is not adjusted for body size, can differ from true kidney filtration (GFR), and changes with the weight used.'],
nDose:['Never start, stop or change the dose of any medicine using this number. That is for your doctor or pharmacist.'],
nPregNo:['This formula is not meant for pregnancy, so no result is shown. Please ask your pregnancy doctor to read your kidney tests.'],
pregR:['Not calculated in pregnancy'],
nGout:['People being treated for gout are often given a lower goal (below 6 or below 5 mg/dL). Your doctor sets it. A high level alone does not prove gout.'],
nNoVerdict:['This page compares each value separately. It does not give an overall verdict on your kidneys.'],
nNoEgfr:['To also get eGFR, enter age and creatinine.'],
disc:['For education only. This is not a diagnosis and does not replace a doctor.']
};
var LI={en:0},L=0,last=null,$=function(i){return document.getElementById(i)};
function T(k){var v=S[k];return v?v[L]:k}
/* published pairs where there are some; uric acid in µmol/L is converted with 59.48 */
var REF={creat:{conv:{m:[0.7,1.3],f:[0.5,0.95]},si:{m:[62,115],f:[44,84]}},uric:{conv:{m:[4.0,8.6],f:[3.0,7.1]},si:{m:[238,512],f:[178,422]}},bun:{conv:[6,20],si:[2.1,7.1]},urea:{conv:[12.8,42.8],si:[2.1,7.1]},na:[135,145],k:[3.7,5.2]};
var UN={creat:{conv:'mg/dL',si:'µmol/L'},uric:{conv:'mg/dL',si:'µmol/L'},urea:{conv:'mg/dL',si:'mmol/L'},bun:{conv:'mg/dL',si:'mmol/L'}};
/* values accepted at all: only to catch typing and unit mistakes */
var OK={creat:{conv:[0.1,30],si:[9,2700]},urea:{conv:[2,500],si:[0.3,90]},bun:{conv:[1,250],si:[0.3,90]},uric:{conv:[0.5,30],si:[30,1800]}};
var BADK={creat:'badCreat',urea:'badUrea',bun:'badUrea',uric:'badUric'};
var CLS={below:'warn',above:'warn',within:'good',G1:'good',G2:'info',G3a:'warn',G3b:'warn',G4:'bad',G5:'bad',hi20:'info',mid:'info',lo10:'info',est:'info',pregR:'warn'};
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
function on(id){var e=$(id);return !!(e&&e.checked&&!e.closest('[hidden]'))}
function sys(){var u=$('unit');return u?(u.value==='si'?'si':'conv'):'conv'}
function sx(){return $('sex')&&$('sex').value==='m'?'m':'f'}
function take(id,what){var v=val(id),u=sys();if(v===null)return null;var o=OK[what][u];if(!(v>=o[0]&&v<=o[1]))throw BADK[what];return{v:v,u:u,what:what,text:v+' '+UN[what][u]}}
function age(req){var a=val('age');if(a===null){if(req)throw 'need';return null}if(!(a>=18&&a<=120))throw 'badAge';return a}
function band(v,r){return v<r[0]?'below':v>r[1]?'above':'within'}
function item(label,x,r,unit){return{label:label,value:x.text,k:band(x.v,r),ref:r[0]+'–'+r[1]+' '+unit}}
function ranged(label,x){var r=REF[x.what][x.u];if(r.m)r=r[sx()];return item(label,x,r,UN[x.what][x.u])}
function mgCreat(x){return x.u==='si'?x.v/88.4:x.v}
/* BUN in mg/dL from whatever was typed; in mmol/L, urea and urea nitrogen are the same number */
function bunMg(x){return x.u==='si'?x.v*2.801:x.what==='bun'?x.v:x.v/2.14}
function egfr(scr,a,s){var k=s==='f'?0.7:0.9,al=s==='f'?-0.241:-0.302;return 142*Math.pow(Math.min(scr/k,1),al)*Math.pow(Math.max(scr/k,1),-1.2)*Math.pow(0.9938,a)*(s==='f'?1.012:1)}
function stage(g){return g>=90?'G1':g>=60?'G2':g>=45?'G3a':g>=30?'G3b':g>=15?'G4':'G5'}
function egfrItem(c,a){var g=Math.round(egfr(mgCreat(c),a,sx()));return{label:'rEgfr',value:String(g),k:stage(g),g:g}}
function ratioItem(u,c){var r=Math.round(bunMg(u)/mgCreat(c)*10)/10;return{label:'rRatio',value:r.toFixed(1)+' : 1',k:r>20?'hi20':r>=10?'mid':'lo10'}}
function out(items,notes,urgent){var off=items.some(function(i){return i.k==='below'||i.k==='above'});return{items:items,notes:(off?['nOut']:[]).concat(notes,['nEmerg']),urgent:urgent||[]}}
var CALC={
 'creatinine-analyzer':function(){var c=take('creat','creat');if(!c)throw 'need';return out([ranged('rCreat',c)],['nLab','nAdult','nOne'])},
 'blood-urea-analyzer':function(){var u=take('urea','urea');if(!u)throw 'need';return out([ranged('rUrea',u)],['nUrea','nLab','nAdult','nOne'])},
 'bun-calculator':function(){var toBun=$('dir').value==='u2b',x=take('v',toBun?'urea':'bun');if(!x)throw 'need';var items;
  if(toBun){var b=bunMg(x);items=[{label:'rBun',value:b.toFixed(1)+' mg/dL',k:'est'}]}else{var mg=x.u==='si'?x.v*6.006:x.v*2.14;items=[{label:'rUrea',value:mg.toFixed(1)+' mg/dL',k:'est'},{label:'rUrea',value:(x.u==='si'?x.v:x.v*0.357).toFixed(1)+' mmol/L',k:'est'}]}
  return{items:items,notes:['nConvert'],urgent:[]}},
 'bun-creatinine-ratio-calculator':function(){var u=take('v',$('kind').value),c=take('creat','creat');if(!u||!c)throw 'need';return out([ratioItem(u,c)],['nRatio','nOne'])},
 'egfr-calculator':function(){if(on('preg'))return{items:[{label:'rCreat',value:'—',k:'pregR'}],notes:['nPregNo','nEmerg'],urgent:[]};var a=age(true),c=take('creat','creat');if(!c)throw 'need';var i=egfrItem(c,a),n=['nCkd'];if(i.g>=60)n.push('nG12');n.push('nUacr','nStable');return out([i],n,i.g<30?['uEgfr']:[])},
 'creatinine-clearance-calculator':function(){if(on('preg'))return{items:[{label:'rCreat',value:'—',k:'pregR'}],notes:['nPregNo','nEmerg'],urgent:[]};var a=age(true),w=val('weight');if(w===null)throw 'need';if(!(w>=30&&w<=300))throw 'badWeight';var c=take('creat','creat');if(!c)throw 'need';var v=(140-a)*w/(72*mgCreat(c))*(sx()==='f'?0.85:1);return{items:[{label:'rCrcl',value:String(Math.round(v)),k:'est'}],notes:['nCg','nStable','nDose','nEmerg'],urgent:[]}},
 'uric-acid-analyzer':function(){var x=take('uric','uric');if(!x)throw 'need';return out([ranged('rUric',x)],['nGout','nLab','nAdult'])},
 'kidney-function-report-analyzer':function(){var a=age(false),preg=on('preg'),c=take('creat','creat'),u=take('v',$('kind').value),ur=take('uric','uric'),na=val('sodium'),k=val('potassium'),items=[],urg=[],notes=[];
  if(na!==null&&!(na>=90&&na<=200))throw 'badNa';if(k!==null&&!(k>=1&&k<=12))throw 'badK';
  if(!c&&!u&&!ur&&na===null&&k===null)throw 'needone';
  if(preg)return{items:[{label:'rCreat',value:'—',k:'pregR'}],notes:['nPregNo','nEmerg'],urgent:[]};
  if(c&&a!==null){var e=egfrItem(c,a);items.push(e);if(e.g<30)urg.push('uEgfr');notes.push('nCkd');if(e.g>=60)notes.push('nG12');notes.push('nUacr','nStable')}else notes.push('nNoEgfr');
  if(c)items.push(ranged('rCreat',c));if(u){items.push(ranged(u.what==='bun'?'rBun':'rUrea',u));if(u.what==='urea')notes.push('nUrea')}if(u&&c){items.push(ratioItem(u,c));notes.push('nRatio')}if(ur){items.push(ranged('rUric',ur));notes.push('nGout')}
  if(na!==null){var i=item('rNa',{v:na,text:na+' mmol/L'},REF.na,'mmol/L');items.push(i);if(i.k!=='within')urg.push('uNa')}
  if(k!==null){var j=item('rK',{v:k,text:k+' mmol/L'},REF.k,'mmol/L');items.push(j);if(j.k!=='within')urg.unshift(j.k==='above'?'uKhi':'uKlo')}
  return out(items,['nNoVerdict'].concat(notes,['nLab','nAdult']),urg)}
};
var SLUG=document.querySelector('[data-med]').getAttribute('data-med');
function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function render(){var o=$('out');o.textContent='';var m=$('msg');m.textContent='';m.className='';var r;
 try{r=CALC[SLUG]()}catch(e){if(typeof e!=='string')throw e;m.textContent=T(e);m.className='bad';$('actions').hidden=true;return}
 r.urgent.forEach(function(u){var d=el('p',T(u),'med-urgent');d.setAttribute('role','alert');o.appendChild(d)});
 r.items.forEach(function(i){var c=el('div',undefined,'med-card '+(CLS[i.k]||'info'));c.appendChild(el('span',T(i.label),'med-label'));c.appendChild(el('b',i.value));if(i.k)c.appendChild(el('strong',T(i.k)));if(i.ref)c.appendChild(el('span',T('ref')+': '+i.ref,'med-label'));o.appendChild(c)});
 var ul=el('ul',undefined,'med-notes'),seen={};r.notes.forEach(function(n){if(!seen[n]){seen[n]=1;ul.appendChild(el('li',T(n)))}});o.appendChild(ul);
 o.appendChild(el('p',T('disc'),'med-small'));$('actions').hidden=false}
/* the placeholders and unit-dependent options follow the chosen unit system */
function sync(){var si=sys()==='si';
 document.querySelectorAll('input[data-ph]').forEach(function(i){var p=i.getAttribute('data-ph').split('|'),kind=$('kind')?$('kind').value:$('dir')?($('dir').value==='u2b'?'urea':'bun'):'';
  if(p.length===4)i.placeholder=p[(kind==='bun'?2:0)+(si?1:0)];else i.placeholder=p[si?1:0]});
 var pr=$('preg');if(pr&&$('sex'))pr.closest('label').hidden=sx()==='m'}
function paint(){document.querySelectorAll('[data-t]').forEach(function(e){e.textContent=T(e.getAttribute('data-t'))});if(last)render()}
function setLang(l){L=LI[l]||0;paint()}
addEventListener('ssdk-lang-change',function(e){setLang(e.detail)});
function stale(){last=null;$('out').textContent='';$('msg').textContent='';$('actions').hidden=true}
$('med').addEventListener('input',function(){stale();sync()});
$('med').addEventListener('change',function(){stale();sync()});
$('med').addEventListener('submit',function(e){e.preventDefault();last=true;render();if($('out').firstChild)$('out').scrollIntoView({block:'nearest'})});
$('med').addEventListener('reset',function(){setTimeout(function(){stale();sync()})});
$('copy').onclick=function(){var t=document.querySelector('h1').textContent+'\n'+$('out').innerText;function done(ok){$('msg').className='';$('msg').textContent=T(ok?'copied':'nocopy')}
 function fb(){var a=el('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();done(ok)}
 navigator.clipboard?navigator.clipboard.writeText(t).then(function(){done(true)},fb):fb()};
$('print').onclick=function(){window.print()};
var saved=null;try{saved=localStorage.getItem('ssdk-lang')}catch(e){}
sync();setLang(saved||'en');
})();
