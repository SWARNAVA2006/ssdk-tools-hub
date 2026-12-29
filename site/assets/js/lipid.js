/* Lipid tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
// older versions of these pages saved past results in the browser; remove them
try{['ssdk-ratio-history','ssdk-ldl-history','ssdk-vldl-history','ssdk-nonhdl-history','ssdk-hdl-history','ssdk-chol-history','ssdk-tg-history','ssdk-panel-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
var NAME={tc:'Total cholesterol',hdl:'HDL cholesterol',ldl:'LDL cholesterol',tg:'Triglycerides',vldl:'VLDL cholesterol',nonhdl:'Non-HDL cholesterol'};
var FC=38.67,FT=88.57;
function mm(){return $('unit').value==='mmol/L'}
function fac(k){return k==='tg'?FT:FC}
function r2(x){return String(Math.round(x*100)/100)}
function r1(x){return String(Math.round(x*10)/10)}
// value in the unit the user chose
function shown(k,mg){return mm()?r2(mg/fac(k)):r1(mg)}
function ref(k,txt,list){ // list: thresholds in mg/dL
 var s=txt.replace(/\{(\d+)\}/g,function(_,i){return shown(k,list[+i])});return s+' '+$('unit').value}
function opts(k){return{tc:1,hdl:1,ldl:1,tg:1}[k]}
function get(k,optional){
 var v=val(k);
 if(v===null){if(optional)return null;throw 'Enter '+NAME[k].toLowerCase()+'.'}
 var lim=k==='tg'?10000:2000;
 if(!(v>0)||v*(mm()?fac(k):1)>lim)throw 'Check the '+NAME[k].toLowerCase()+' number.';
 return{k:k,v:v,mg:v*(mm()?fac(k):1)};
}
function band(k,mg,sex){
 var s=['info','',''];
 if(k==='tc'){var L=[200,240];
  s=mg<200?['good','Desirable',ref(k,'Desirable: below {0}',L)]:mg<240?['warn','Borderline high',ref(k,'Borderline high: {0} to below {1}',L)]:['warn','High',ref(k,'High: {1} or above',L)]}
 else if(k==='ldl'){var L=[100,130,160,190];
  s=mg<100?['good','Optimal',ref(k,'Optimal: below {0}',L)]:mg<130?['info','Near optimal or above optimal',ref(k,'Near or above optimal: {0} to below {1}',L)]:mg<160?['warn','Borderline high',ref(k,'Borderline high: {1} to below {2}',L)]:mg<190?['warn','High',ref(k,'High: {2} to below {3}',L)]:['warn','Very high',ref(k,'Very high: {3} or above',L)]}
 else if(k==='hdl'){var lo=sex==='f'?50:40,L=[lo,60];
  s=mg<lo?['warn','Low',ref(k,'Low for '+(sex==='f'?'women':'men')+': below {0}',L)]:mg>=60?['good','High (favourable)',ref(k,'Favourable: {1} or above',L)]:['info','Not low, not in the highest group',ref(k,'Low is below {0}; best is {1} or above',L)]}
 else if(k==='tg'){var L=[150,200,500];
  s=mg<150?['good','Normal',ref(k,'Normal: below {0}',L)]:mg<200?['warn','Borderline high',ref(k,'Borderline high: {0} to below {1}',L)]:mg<500?['warn','High',ref(k,'High: {1} to below {2}',L)]:['warn','Very high',ref(k,'Very high: {2} or above',L)]}
 else if(k==='nonhdl'){var L=[130];
  s=mg<130?['good','Within the usual adult target',ref(k,'Usual adult target: below {0}',L)]:['warn','Above the usual adult target',ref(k,'Usual adult target: below {0}',L)]}
 else if(k==='vldl'){var L=[2,30];
  s=mg>30?['warn','Above the usual range',ref(k,'Usual range: {0} to {1}',L)]:mg<2?['info','Below the usual range',ref(k,'Usual range: {0} to {1}',L)]:['good','Within the usual range',ref(k,'Usual range: {0} to {1}',L)]}
 return{kind:s[0],title:s[1],ref:s[2]};
}
function card(k,mg,sex,extra){
 var b=band(k,mg,sex);return{kind:b.kind,label:NAME[k]+(extra||''),value:shown(k,mg)+' '+$('unit').value,title:b.title,ref:b.ref,bad:b.kind==='warn'};
}
// Friedewald, in the unit entered. Valid only for triglycerides below 400 mg/dL (4.5 mmol/L).
function ldlCalc(tc,hdl,tg){
 var m=mm();
 if(m?tg.v>=4.5:tg.mg>=400)throw 'Triglycerides are 400 mg/dL (4.5 mmol/L) or higher. The Friedewald formula is not valid then. Ask your lab for a measured LDL.';
 var n=m?tc.v-hdl.v-tg.v/2.2:tc.v-hdl.v-tg.v/5;
 return n*(m?FC:1);
}
function vldlOf(tg){return mm()?tg.v/2.2*FC:tg.v/5}
function oneOf(){
 var a=val('age');if(a===null)throw 'Enter your age.';
 if(!(a>=20&&a<=120))throw 'Enter an age from 20 to 120. This tool uses adult ranges. For children and teens, ask a doctor, because their targets are different.';
}
var NOTES={tc:{ok:[],bad:['A high total cholesterol does not show the cause or your heart risk by itself. A doctor looks at LDL, HDL, triglycerides and your other risk factors.']},
 hdl:{ok:[],bad:['A low HDL is a risk marker. Exercise, not smoking and a healthy weight can raise HDL. Ask your doctor before starting any medicine.']},
 tg:{ok:[],bad:['Alcohol, sugary food, weight, diabetes, an underactive thyroid and some medicines can raise triglycerides. A doctor can look for the cause.']}};
function calc(){
 var cards=[],n=[],sex=$('sex')?$('sex').value:'',need=function(){if(!sex)throw 'Select your sex. HDL is judged differently for men and women.'};
 oneOf();var tc,hdl,tg,ldl;
 switch(TOOL){
 case 'total-cholesterol-analyzer':tc=get('tc');cards.push(card('tc',tc.mg));if(tc.mg>=200)n=n.concat(NOTES.tc.bad);break;
 case 'hdl-analyzer':need();hdl=get('hdl');cards.push(card('hdl',hdl.mg,sex));if(hdl.mg<(sex==='f'?50:40))n=n.concat(NOTES.hdl.bad);break;
 case 'triglyceride-analyzer':tg=get('tg');cards.push(card('tg',tg.mg));if(tg.mg>=150)n=n.concat(NOTES.tg.bad);if(tg.mg>=500)n.push('Very high triglycerides need a doctor’s review. A doctor may check for causes and for the risk of pancreatitis.');break;
 case 'vldl-calculator':tg=get('tg');if(tg.mg>=400)throw 'Triglycerides are above 400 mg/dL (4.5 mmol/L). The VLDL estimate is not accurate then.';
  cards.push(card('tg',tg.mg),card('vldl',vldlOf(tg),'','  (estimated)'));n.push('VLDL is estimated as one fifth of triglycerides (mg/dL). It is not measured directly.');break;
 case 'non-hdl-calculator':tc=get('tc');hdl=get('hdl');if(hdl.mg>=tc.mg)throw 'HDL must be lower than total cholesterol. Check both numbers.';
  cards.push(card('nonhdl',tc.mg-hdl.mg,'','  (calculated)'));n.push('Non-HDL is total cholesterol minus HDL: '+shown('tc',tc.mg)+' − '+shown('hdl',hdl.mg)+'. Doctors use it especially when triglycerides are high.');break;
 case 'ldl-calculator':tc=get('tc');hdl=get('hdl');tg=get('tg');if(hdl.mg>=tc.mg)throw 'HDL must be lower than total cholesterol. Check both numbers.';
  var l=ldlCalc(tc,hdl,tg);
  if(!(l>0))throw 'The formula gave zero or a negative number, so it cannot be used for these values. Check the numbers, or ask your lab for a measured LDL.';
  cards.push(card('ldl',l,'','  (estimated)'));
  if(l<70)n.push('The estimate can be less accurate when LDL is low (below about 70 mg/dL). A measured LDL may be better.');
  if(tg.mg>150)n.push('The estimate can be less accurate when triglycerides are above 150 mg/dL.');
  n.push('Friedewald formula, for fasting samples. Your lab’s own LDL, if measured or calculated another way, is the one to use.');break;
 case 'cardiac-risk-ratio-calculator':
 case 'lipid-profile-report-analyzer':
  need();tc=get('tc');hdl=get('hdl');ldl=get('ldl',true);tg=get('tg',TOOL==='cardiac-risk-ratio-calculator');
  if(hdl.mg>=tc.mg)throw 'HDL must be lower than total cholesterol. Check both numbers.';
  if(ldl&&ldl.mg>=tc.mg)throw 'LDL must be lower than total cholesterol. Check both numbers.';
  if(ldl&&ldl.mg+hdl.mg>tc.mg*1.0001)throw 'LDL and HDL together are larger than total cholesterol. Check the numbers.';
  var lm=ldl?ldl.mg:null,calc=false;
  if(TOOL==='lipid-profile-report-analyzer'&&!ldl){lm=ldlCalc(tc,hdl,tg);calc=true;if(!(lm>0))throw 'LDL worked out as zero or below with the Friedewald formula, so it cannot be used. Check the numbers, or enter a measured LDL.'}
  cards.push(card('tc',tc.mg));if(ldl||calc)cards.push(card('ldl',lm,'',calc?'  (estimated)':''));
  cards.push(card('hdl',hdl.mg,sex));if(tg)cards.push(card('tg',tg.mg));
  if(TOOL==='lipid-profile-report-analyzer'){
   if(tg.mg<400)cards.push(card('vldl',vldlOf(tg),'','  (estimated)'));
   cards.push(card('nonhdl',tc.mg-hdl.mg,'','  (calculated)'));
   var out=cards.filter(function(c){return c.bad}).length;
   cards.unshift({kind:out?'warn':'good',label:'Together',value:out?out+' of '+cards.length+' results outside the usual range':'All results within the usual range',title:''});
   if(calc)n.push('LDL was estimated with the Friedewald formula. A measured LDL from your lab is better if triglycerides are above 150 mg/dL or LDL is low.');
   if(!calc&&!tg)n.push('');
   if(tg.mg>=400)n.push('VLDL is not shown because triglycerides are 400 mg/dL (4.5 mmol/L) or higher.');
   if(tg.mg>=500)n.push('Very high triglycerides need a doctor’s review.');
  }else{
   var rows=[['TC / HDL',tc.mg/hdl.mg]];if(ldl)rows.push(['LDL / HDL',ldl.mg/hdl.mg]);if(tg)rows.push(['TG / HDL',tg.mg/hdl.mg]);
   rows.forEach(function(r){cards.push({kind:'info',label:r[0],value:r2(r[1]),title:'Number only',ref:'No official cut-off is used here'})});
   n.push('Ratios are shown as numbers only. The guideline sources used for this tool give targets for the single results, not for ratios.');
   if(!ldl)n.push('Enter LDL to also see the LDL / HDL ratio.');if(!tg)n.push('Enter triglycerides to also see the TG / HDL ratio.');
  }
  break;
 }
 n=n.filter(Boolean);
 n.push('Goals depend on your own risk. The 2026 ACC/AHA guideline lists LDL goals of below 100, 70 or 55 mg/dL depending on risk.');
 if($('treated').checked)n.push('With heart disease, diabetes, kidney disease or cholesterol medicine, your target may be lower than the general ranges here. Follow the target your doctor gave you.');
 n.push('Many labs ask for fasting (about 9 to 12 hours) before the test. Do not start, stop or change a medicine without your doctor.');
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
