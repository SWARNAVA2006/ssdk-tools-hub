/* Vitamin and iron tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-ferritin-history','ssdk-iron-history','ssdk-tibc-history','ssdk-tsat-history','ssdk-b12-history','ssdk-vitd-history','ssdk-folate-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
var NAME={fer:'Ferritin',iron:'Serum iron',tibc:'TIBC',b12:'Vitamin B12',vd:'Vitamin D (25-hydroxyvitamin D)',fol:'Folate'};
var U1={fer:'ng/mL',iron:'µg/dL',tibc:'µg/dL',b12:'pg/mL',vd:'ng/mL',fol:'ng/mL'},U2={iron:'µmol/L',tibc:'µmol/L',b12:'pmol/L',vd:'nmol/L',fol:'nmol/L'};
var MAX={fer:100000,iron:1000,tibc:1500,b12:100000,vd:500,fol:1000};
var FX={iron:5.585,tibc:5.585,b12:1.355,vd:2.5,fol:2.265}; // used only for the plausibility limit
// typical adult ranges printed by MedlinePlus, in each unit
var R={fer:{m:{'ng/mL':[30,400]},f:{'ng/mL':[13,150]}},iron:{m:{'µg/dL':[59,158],'µmol/L':[10.6,28.3]},f:{'µg/dL':[37,145],'µmol/L':[6.6,25.9]}},
 tibc:{m:{'µg/dL':[171,505],'µmol/L':[30.6,90.3]},f:{'µg/dL':[149,492],'µmol/L':[26.7,88]}},
 b12:{a:{'pg/mL':[299,1054],'pmol/L':[219,773]}},fol:{a:{'ng/mL':[2.7,17],'nmol/L':[6.12,38.52]}}};
var TS={m:[20,50],f:[15,45]};
function sexv(){var s=$('sex');return s?s.value:''}
function needSex(){if(!sexv())throw 'Select your sex. This range is different for men and women.'}
function second(){var u=$('unit');return !!u&&u.selectedIndex===1}
function uOf(k){return k==='fer'?U1.fer:(second()?U2[k]:U1[k])}
function get(k,opt){
 var v=val(k);if(v===null){if(opt)return null;throw 'Enter '+NAME[k].toLowerCase()+'.'}
 var mx=MAX[k]/(second()&&FX[k]?FX[k]:1);
 if(!(v>0&&v<=mx))throw 'Check the '+NAME[k].toLowerCase()+' number.';return v;
}
function rng(k,own){if(own)return own;var s=R[k][k==='b12'||k==='fol'?'a':sexv()];return s[uOf(k)]}
function mk(k,v,own){var r=rng(k,own),pos=v<r[0]?-1:v>r[1]?1:0;return{key:k,v:v,u:uOf(k),r:r,own:!!own,pos:pos}}
var WORD={'-1':'Below this reference range','0':'Within this reference range','1':'Above this reference range'};
function card(x,suf){return{kind:x.pos?'warn':'good',label:NAME[x.key]+(suf||''),value:x.v+' '+x.u,title:WORD[x.pos],ref:(x.own?'Your lab’s range: ':'Reference range used: ')+x.r[0]+' to '+x.r[1]+' '+x.u,bad:!!x.pos}}
var NOTES={
fer:{'-1':'A low ferritin suggests anemia from low iron stores. Causes include a diet low in iron, heavy bleeding (injury or heavy periods), poor iron absorption, and bleeding in the esophagus, stomach or intestines.','1':'A high ferritin can be linked to liver disease (from alcohol or inflammation), autoimmune disorders such as rheumatoid arthritis, frequent red blood cell transfusions, an overactive thyroid, and hemochromatosis (too much iron in the body).'},
iron:{'-1':'A low serum iron can be linked to long-term bleeding in the digestive tract, heavy periods, poor iron absorption, too little iron in the diet and pregnancy.','1':'A high serum iron can be linked to hemochromatosis (too much iron), hemolytic anemia, liver tissue death, hepatitis, iron poisoning and frequent transfusions.'},
tibc:{'-1':'A low TIBC can be linked to hemolytic anemia, low blood protein, inflammation, liver disease such as cirrhosis, malnutrition, pernicious anemia and sickle cell anemia.','1':'TIBC is usually higher than normal when the body’s iron supplies are low. This is seen with iron deficiency anemia and in late pregnancy.'},
b12:{'-1':'A vitamin B12 below the range is a possible sign of deficiency. A methylmalonic acid (MMA) blood test is used to confirm it.','1':'A high vitamin B12 is uncommon, because extra B12 is usually cleared in the urine. It can be linked to liver disease (cirrhosis, hepatitis) and some bone marrow disorders (polycythemia vera, chronic myelogenous leukemia).'},
fol:{'-1':'A low folate can be linked to a poor diet, malabsorption (such as celiac disease) or malnutrition. It can lead to anemia, and low vitamin B12 can cause the same kind of anemia.','1':'The source used here does not say what a high folate level means. Ask your doctor.'},
tsat:{'-1':'A low iron saturation is seen when there is not enough iron for the iron-carrying protein, for example with iron deficiency. A doctor reads it with ferritin and TIBC.','1':'A high iron saturation can be linked to too much iron in the body (such as hemochromatosis). A doctor reads it with ferritin and TIBC.'}};
function lab(){
 var lo=val('lo'),hi=val('hi');if(lo===null&&hi===null)return null;
 if(!(lo!==null&&hi!==null&&lo>=0&&hi>lo&&hi<=1000000))throw 'Enter both lab limits, with the upper limit larger than the lower one, or leave both empty.';return [lo,hi];
}
function r2(x){return Math.round(x*100)/100}
function num(label,v,ref){return{kind:'info',label:label,value:String(v),title:'Number only',ref:ref||'No official range is used here'}}
function calc(){
 var a=val('age'),cards=[],n=[],bad=false;
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 function add(k,v,own,suf){var x=mk(k,v,own);cards.push(card(x,suf));if(x.pos){bad=true;var t=NOTES[k][x.pos];if(n.indexOf(t)<0)n.push(t)}return x}
 var one={'ferritin-analyzer':'fer','serum-iron-analyzer':'iron','vitamin-b12-analyzer':'b12','folate-analyzer':'fol'}[TOOL];
 if(one){if(one==='fer'||one==='iron')needSex();add(one,get(one),lab());
  if(one==='iron')n.push('Serum iron changes through the day and is often higher in the morning. Iron taken in the last day can change the result.');
 }else if(TOOL==='vitamin-d-analyzer'){
  var v=get('vd'),ng=second()?v/2.5:v,c,kind,t;
  if(ng<12){kind='warn';t='Deficiency';c='Deficiency can cause rickets in children and osteomalacia (soft bones) in adults.'}
  else if(ng<20){kind='warn';t='Generally inadequate';c='This level is generally inadequate for bone and overall health in healthy people.'}
  else if(ng<=50){kind='good';t='Generally adequate';c=''}
  else{kind='warn';t='Above the usual range';c='Levels above 50 ng/mL (125 nmol/L) are linked to potential harm, especially above 60 ng/mL (150 nmol/L). Check any vitamin D supplement dose with your doctor.'}
  cards.push({kind:kind,label:NAME.vd,value:v+' '+uOf('vd'),title:t,ref:'NIH: below 12 ng/mL (30 nmol/L) deficiency; 12 to under 20 (30 to under 50) inadequate; 20 or more (50 or more) adequate; above 50 (125) linked to harm',bad:kind==='warn'});
  bad=kind==='warn';if(c)n.push(c);n.push('1 ng/mL = 2.5 nmol/L. The Endocrine Society does not set fixed cut-offs, so labs and doctors may use different ones.');
 }else if(TOOL==='tibc-calculator'){
  needSex();var tb=get('tibc'),fe=get('iron',true);if(fe!==null&&fe>tb)throw 'Serum iron cannot be higher than TIBC. Check both numbers.';
  add('tibc',tb);
  if(fe!==null){var x=add('iron',fe);cards.push(num('UIBC (calculated)',r2(tb-fe)+' '+uOf('tibc'),'TIBC − serum iron. No official range is used here.'));
   var ts=r2(fe/tb*100),tr=TS[sexv()],p=ts<tr[0]?-1:ts>tr[1]?1:0;cards.push({kind:p?'warn':'good',label:'Transferrin saturation (calculated)',value:ts+'%',title:WORD[p],ref:'Reference range used: '+tr[0]+'% to '+tr[1]+'%',bad:!!p});if(p){bad=true;n.push(NOTES.tsat[p])}}
 }else{ // transferrin saturation
  needSex();var fe2=get('iron'),tb2=get('tibc');if(fe2>tb2)throw 'Serum iron cannot be higher than TIBC. Check both numbers.';
  var ts2=r2(fe2/tb2*100),tr2=TS[sexv()],p2=ts2<tr2[0]?-1:ts2>tr2[1]?1:0;
  cards.push({kind:p2?'warn':'good',label:'Transferrin saturation',value:ts2+'%',title:WORD[p2],ref:'Reference range used: '+tr2[0]+'% to '+tr2[1]+'%',bad:!!p2});bad=!!p2;if(p2)n.push(NOTES.tsat[p2]);
  add('iron',fe2);add('tibc',tb2);n.push('Transferrin saturation = '+fe2+' ÷ '+tb2+' × 100 = '+ts2+'%.');
 }
 if(bad)n.push('Contact a doctor about an out-of-range result. Do not start iron, vitamin B12, folate or vitamin D supplements in large doses on your own, because too much iron or vitamin D can cause harm.');
 if($('treated').checked)n.push('Pregnancy, blood, liver, kidney or digestive conditions, and supplements can change these tests. Follow the target your doctor gave you.');
 n.push('Ranges differ between labs. Do not start, stop or change a medicine or supplement without your doctor.');
 return{cards:cards,notes:n};
}
function clear(){$('out').textContent='';$('msg').textContent='';$('msg').className='';$('actions').hidden=true}
$('med').addEventListener('input',clear);
$('med').addEventListener('change',function(e){clear();if(e.target.id==='unit'||e.target.id==='sex'){['lo','hi'].forEach(function(s){var i=$(s);if(i)i.value=''})}});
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
