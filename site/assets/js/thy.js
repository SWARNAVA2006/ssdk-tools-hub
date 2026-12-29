/* Thyroid tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
// older versions of these pages saved past results in the browser; remove them
try{['ssdk-tsh-history','ssdk-ft3-history','ssdk-ft4-history','ssdk-thyroid-panel-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
var NAME={tsh:'TSH',ft4:'Free T4',ft3:'Free T3'};
// built-in adult ranges, as printed by MedlinePlus in each unit. No built-in free T3 range.
var BUILT={tsh:{'mIU/L':[0.4,4.8]},ft4:{'ng/dL':[0.8,1.9],'pmol/L':[10.3,24.5]}};
function unitOf(k){return k==='tsh'?'mIU/L':$(k+'unit').value}
function read(k){
 var v=val(k),u=unitOf(k),lo=val(k+'_lo'),hi=val(k+'_hi'),N=NAME[k];
 if(!(v>=0&&v<=1000))throw 'Check the '+N+' number (allowed here: 0 to 1000).';
 var own=lo!==null||hi!==null;
 if(own&&!(lo!==null&&hi!==null&&lo>=0&&hi>lo&&hi<=1000))throw 'Enter both '+N+' lab limits, with the upper limit larger than the lower one'+(k==='ft3'?'.':', or leave both empty.');
 if(!own&&!BUILT[k])throw 'Enter the free T3 lab lower and upper limits from your report.';
 var r=own?[lo,hi]:BUILT[k][u];
 return{key:k,v:v,unit:u,r:r,own:own,pos:v<r[0]?-1:v>r[1]?1:0};
}
var WORD={'-1':'Below this reference range','0':'Within this reference range','1':'Above this reference range'};
function card(x){return{kind:x.pos?'warn':'good',label:NAME[x.key],value:x.v+' '+x.unit,title:WORD[x.pos],ref:(x.own?'Your lab’s range: ':'Reference range used: ')+x.r[0]+' to '+x.r[1]+' '+x.unit}}
var NOTES={
tsh:{'-1':['A TSH below the range generally points to the thyroid making too much hormone (overactive thyroid).','Causes include Graves disease, thyroid nodules or goiter, too much iodine, and too much thyroid hormone from medicine or supplements. Some medicines, such as steroids, dopamine and opioids, can also lower TSH.'],
 '1':['A TSH above the range generally points to the thyroid making too little hormone (underactive thyroid). One cause is Hashimoto disease.']},
ft4:{'-1':['A low free T4 may be seen with an underactive thyroid, such as in Hashimoto disease, or with a pituitary problem. Severe sudden illness, poor nutrition, fasting and some medicines can also lower it.'],
 '1':['A high free T4 may be seen with an overactive thyroid, such as in Graves disease, thyroiditis or toxic nodules, or with too much thyroid hormone medicine.']},
ft3:{'-1':['A low free T3 may be seen with an underactive thyroid.'],'1':['A high free T3 may be seen with an overactive thyroid.']}};
function pattern(t,f,g){
 var T=t.pos,F=f.pos,G=g?g.pos:null;
 if(!T&&!F&&!G)return[g?'All three results are within their ranges':'TSH and free T4 are within their ranges','This does not rule out every problem. If you have symptoms, talk to a doctor.'];
 if((T===1&&(F===1||G===1))||(T===-1&&(F===-1||(G===-1&&F!==1)))||(F*G===-1))
  return['An unusual combination','These results do not follow the usual pattern. A pituitary problem, other illness, medicines, supplements or a test problem are among the things a doctor may check. Do not draw a conclusion from this tool.'];
 if(T===1&&F===-1)return['May fit an underactive thyroid','TSH is high and free T4 is low. A doctor needs to confirm this and look for the cause.'];
 if(T===-1&&(F===1||G===1))return['May fit an overactive thyroid',(F===1?'TSH is low and free T4 is high.':'TSH is low and free T3 is high.')+' A doctor needs to confirm this and look for the cause.'];
 if(T!==0)return['TSH is outside its range, free T4 is within',(g?'':'You did not enter free T3. ')+'A doctor may repeat the test or order other tests, such as T3 or thyroid antibodies.'];
 return['TSH is within its range, another result is outside','This does not follow a common thyroid pattern. A doctor may repeat the tests and check medicines and other illness.'];
}
function calc(){
 var keys={'tsh-analyzer':['tsh'],'free-t4-analyzer':['ft4'],'free-t3-analyzer':['ft3'],'thyroid-report-analyzer':['tsh','ft4','ft3']}[TOOL],report=keys.length>1;
 if(report&&val('ft3')===null){
  if(val('ft3_lo')!==null||val('ft3_hi')!==null)throw 'You entered free T3 limits without a free T3 result. Enter the result or clear the limits.';
  keys=['tsh','ft4'];
 }
 var a=val('age');
 var missing=keys.some(function(k){return val(k)===null})||a===null;
 if(missing)throw report?'Enter your TSH result, free T4 result and age.':'Enter your '+NAME[keys[0]]+' result and age.';
 keys.forEach(function(k){var v=val(k);if(!(v>=0&&v<=1000))throw 'Check the '+NAME[k]+' number (allowed here: 0 to 1000).'});
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool is not for children.';
 if($('preg').checked)return{cards:[{kind:'info',label:keys.map(function(k){return NAME[k]}).join(', '),value:keys.map(function(k){return val(k)+' '+unitOf(k)}).join(', '),title:'Not compared'}],notes:['Pregnancy changes thyroid test ranges, so this tool does not compare your results.','Ask your doctor to read these results.']};
 var xs=keys.map(read),cards=xs.map(card),n=[],by={};xs.forEach(function(x){by[x.key]=x});
 if(report){
  var p=pattern(by.tsh,by.ft4,by.ft3),out=xs.some(function(x){return x.pos});
  cards.unshift({kind:out?'warn':'good',label:'Together',value:p[0],title:''});n.push(p[1]);
 }else{
  var x=xs[0];n=n.concat((NOTES[x.key]||{})[x.pos]||[]);
  if(x.key==='tsh'&&x.pos===1&&x.v<=7&&x.r[1]<7)n.push('Some labs use a higher upper limit for older adults, up to 7.');
  if(x.pos)n.push(x.key==='tsh'?'One TSH result cannot show the cause. A doctor may order other tests, such as T4, T3 or thyroid antibodies.':'One result cannot show the cause. A doctor reads it together with TSH and other tests.');
  else n.push('A result inside the range does not rule out every problem. If you have symptoms, talk to a doctor.');
 }
 if($('treated').checked)n.push('With a thyroid or pituitary condition or thyroid medicine, your target may be different. For example, a low TSH may be expected with some pituitary disorders or after some thyroid cancers. Follow the target your doctor gave you.');
 n.push('Biotin (vitamin B7) and some medicines can affect thyroid tests. Tell your doctor what you take. Do not start, stop or change any medicine without your doctor.',(by.tsh?'TSH changes during the day, and ':'')+(by.tsh?'ranges':'Ranges')+' differ between labs.');
 return{cards:cards,notes:n};
}
function clear(){$('out').textContent='';$('msg').textContent='';$('msg').className='';$('actions').hidden=true}
$('med').addEventListener('input',clear);
$('med').addEventListener('change',function(e){
 clear();
 // lab limits belong to the old unit, so they must not be reused after a unit change
 var m=/^(ft[34])unit$/.exec(e.target.id);if(m)['_lo','_hi'].forEach(function(s){var i=$(m[1]+s);if(i)i.value=''});
});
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
