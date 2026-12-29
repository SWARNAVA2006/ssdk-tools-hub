/* Liver tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-alt-history','ssdk-ast-history','ssdk-alp-history','ssdk-ggt-history','ssdk-bilirubin-history','ssdk-albumin-history','ssdk-totalprotein-history','ssdk-globulin-history','ssdk-agratio-history','ssdk-astalt-history','ssdk-lft-history','ssdk-liver-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
var NAME={alt:'ALT (SGPT)',ast:'AST (SGOT)',alp:'ALP',ggt:'GGT',tb:'Total bilirubin',db:'Direct bilirubin',alb:'Albumin',tp:'Total protein'};
var GRP={alt:'eunit',ast:'eunit',alp:'eunit',ggt:'eunit',tb:'bunit',db:'bunit',alb:'punit',tp:'punit'};
// typical adult ranges printed by MedlinePlus, per unit. Direct bilirubin is "less than" only.
var R={alt:{'U/L':[4,36],'µkat/L':[0.07,0.6]},ast:{'U/L':[8,33],'µkat/L':[0.13,0.55]},alp:{'U/L':[40,129],'µkat/L':[0.68,2.19]},ggt:{'U/L':[5,40],'µkat/L':[0.08,0.67]},
 tb:{'mg/dL':[0.1,1.2],'µmol/L':[1.71,20.5]},db:{'mg/dL':[null,0.3],'µmol/L':[null,5.1]},alb:{'g/dL':[3.4,5.4],'g/L':[34,54]},tp:{'g/dL':[6.5,8.1],'g/L':[65,81]}};
var MX={alt:10000,ast:10000,alp:10000,ggt:10000,tb:50,db:50,alb:10,tp:20}; // in the first unit; second unit scaled below
var SC={eunit:60,bunit:17.1,punit:10};
function uOf(k){return $(GRP[k]).value}
function second(k){return $(GRP[k]).selectedIndex===1}
function get(k,opt){
 var v=val(k);if(v===null){if(opt)return null;throw 'Enter '+NAME[k]+'.'}
 var mx=MX[k]*(second(k)?(GRP[k]==='eunit'?1/60:SC[GRP[k]]):1);
 if(!(v>0&&v<=mx))throw 'Check the '+NAME[k]+' number.';
 return v;
}
function mk(k,v,own){
 var u=uOf(k),r=own||R[k][u],pos=0;
 if(r[0]!==null&&v<r[0])pos=-1;
 else if(own?v>r[1]:(k==='db'?v>=r[1]:v>r[1]))pos=1;
 return{key:k,v:v,u:u,r:r,own:!!own,pos:pos};
}
var WORD={'-1':'Below this reference range','0':'Within this reference range','1':'Above this reference range'};
function refTxt(x){
 if(x.own)return 'Your lab’s range: '+x.r[0]+' to '+x.r[1]+' '+x.u;
 return 'Reference range used: '+(x.r[0]===null?'less than '+x.r[1]:x.r[0]+' to '+x.r[1])+' '+x.u;
}
function card(x){return{kind:x.pos?'warn':'good',label:NAME[x.key],value:x.v+' '+x.u,title:WORD[x.pos],ref:refTxt(x),bad:!!x.pos}}
var NOTES={
alt:{'1':'A high ALT is often a sign of liver disease. Possible causes include hepatitis, fatty liver, cirrhosis, medicines or drugs (including alcohol and acetaminophen), mononucleosis and pancreatitis.','-1':'The source used here does not list causes for a low ALT.'},
ast:{'1':'A high AST is often a sign of liver disease, and more so when other liver tests are also high. AST can also rise with heart attack, muscle injury or disease, pancreatitis, medicines (including alcohol and acetaminophen), exercise and pregnancy.','-1':'The source used here does not list causes for a low AST.'},
alp:{'1':'A high ALP can be linked to blocked bile flow, liver disease, bone disease or a healing fracture. Pregnancy, a fatty meal and growth spurts in children can raise it for normal reasons.','-1':'A low ALP can be linked to an underactive thyroid, malnutrition, zinc deficiency, pernicious anemia and Wilson disease.'},
ggt:{'1':'A high GGT can be linked to alcohol use, blocked bile flow, liver disease, diabetes, heart failure and some medicines.','-1':'The source used here lists only birth control pills and clofibrate as things that can lower GGT.'},
tb:{'1':'A high bilirubin can be linked to liver disease, gallstones or bile duct problems, or to too much red blood cell breakdown. Gilbert disease is a harmless cause of mild rises. Yellow skin or eyes (jaundice) need a doctor.','-1':'The source used here gives no cause for a low bilirubin.'},
db:{'1':'A high direct bilirubin points to the liver or bile ducts not clearing bilirubin well, for example from liver disease, gallstones or a bile duct problem.'},
alb:{'-1':'A low albumin can be linked to liver disease, kidney disease, or poor nutrient absorption or intake.','1':'A high albumin is most often from dehydration, a high-protein diet, or a tourniquet left on for long during the blood draw.'},
tp:{'-1':'A low total protein can be linked to liver disease, kidney disease, malnutrition, malabsorption, bleeding or burns.','1':'A high total protein can be linked to chronic inflammation or infection, and to some blood cancers such as multiple myeloma. Pregnancy can raise it.'}};
function lab(){
 var lo=val('lo'),hi=val('hi');if(lo===null&&hi===null)return null;
 if(!(lo!==null&&hi!==null&&lo>=0&&hi>lo&&hi<=100000))throw 'Enter both lab limits, with the upper limit larger than the lower one, or leave both empty.';
 return [lo,hi];
}
function r2(x){return Math.round(x*100)/100}
function num(label,v,ref){return{kind:'info',label:label,value:String(v),title:'Number only',ref:ref||'No official range is used here'}}
function calc(){
 var a=val('age'),cards=[],n=[],bad=false;
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 var one={'alt-sgpt-analyzer':'alt','ast-sgot-analyzer':'ast','alp-analyzer':'alp','ggt-analyzer':'ggt','alb-analyzer':'alb','total-protein-analyzer':'tp'}[TOOL];
 function add(k,v,own){var x=mk(k,v,own);cards.push(card(x));if(x.pos){bad=true;if(NOTES[k][x.pos]&&n.indexOf(NOTES[k][x.pos])<0)n.push(NOTES[k][x.pos])}return x}
 function prot(){ // globulin helper: total protein and albumin in g/dL
  var tp=get('tp'),al=get('alb');if(al>=tp)throw 'Albumin must be lower than total protein. Check both numbers.';return[tp,al]}
 if(one){add(one,get(one),lab())}
 else if(TOOL==='bilirubin-analyzer'){
  var t=get('tb'),d=get('db',true);if(d!==null&&d>t)throw 'Direct bilirubin cannot be higher than total bilirubin.';
  add('tb',t);if(d!==null){add('db',d);cards.push(num('Indirect bilirubin (calculated)',r2(t-d)+' '+uOf('tb')))}
 }else if(TOOL==='globulin-calculator'){
  var p=prot(),g=r2(p[0]-p[1]);cards.push(num('Globulin (calculated)',g+' '+uOf('tp'),'Total protein − albumin. No official range is used here.'));
  var x1=mk('tp',p[0]),x2=mk('alb',p[1]);cards.push(card(x1),card(x2));bad=!!(x1.pos||x2.pos);
 }else if(TOOL==='ag-ratio-calculator'){
  var al=get('alb'),gl=val('glob');if(gl===null)throw 'Enter globulin.';if(!(gl>0&&gl<=20*(second('alb')?10:1)))throw 'Check the globulin number.';
  cards.push(num('A/G ratio',r2(al/gl),'Albumin ÷ globulin. No official range is used here.'));
  var x=mk('alb',al);cards.push(card(x));bad=!!x.pos;
 }else if(TOOL==='ast-alt-ratio-calculator'){
  var as=get('ast'),al2=get('alt');
  cards.push(num('AST / ALT ratio',r2(as/al2),'AST ÷ ALT. No official cut-off is used here.'));
  add('ast',as);add('alt',al2);
 }else{ // panel
  var got=0,ks=['alt','ast','alp','ggt','tb','db','alb','tp'],v={};
  ks.forEach(function(k){v[k]=get(k,true);if(v[k]!==null)got++});
  if(!got)throw 'Enter at least one result.';
  if(v.db!==null&&v.tb===null)throw 'Enter total bilirubin with direct bilirubin.';
  if(v.db!==null&&v.db>v.tb)throw 'Direct bilirubin cannot be higher than total bilirubin.';
  if(v.alb!==null&&v.tp!==null&&v.alb>=v.tp)throw 'Albumin must be lower than total protein. Check both numbers.';
  var made=[];ks.forEach(function(k){if(v[k]!==null)made.push(mk(k,v[k]))});
  var out=made.filter(function(x){return x.pos}).length;
  cards.push({kind:out?'warn':'good',label:'Together',value:out?out+' of '+made.length+' results outside the reference range':'All '+made.length+' results within the reference range',title:''});
  made.forEach(function(x){cards.push(card(x));if(x.pos){bad=true;if(NOTES[x.key][x.pos])n.push(NOTES[x.key][x.pos])}});
  if(v.tb!==null&&v.db!==null)cards.push(num('Indirect bilirubin (calculated)',r2(v.tb-v.db)+' '+uOf('tb')));
  if(v.alb!==null&&v.tp!==null){var gg=v.tp-v.alb;cards.push(num('Globulin (calculated)',r2(gg)+' '+uOf('tp')),num('A/G ratio (calculated)',r2(v.alb/gg)))}
  if(v.ast!==null&&v.alt!==null)cards.push(num('AST / ALT ratio (calculated)',r2(v.ast/v.alt)));
  n.push('Globulin and the two ratios are numbers only. The sources used here give no ranges for them.');
 }
 if(bad)n.push('Contact a doctor about an out-of-range liver result. Yellow skin or eyes, dark urine, pale stools, belly swelling or pain, or confusion need prompt medical care.');
 if($('treated').checked)n.push('With a liver, bile duct or bone condition, or medicines that affect the liver, your target may be different. Follow the target your doctor gave you.');
 n.push('Alcohol and some medicines, including acetaminophen, can change liver tests. Ranges differ between labs. Do not start, stop or change a medicine without your doctor.');
 return{cards:cards,notes:n};
}
function clear(){$('out').textContent='';$('msg').textContent='';$('msg').className='';$('actions').hidden=true}
$('med').addEventListener('input',clear);
$('med').addEventListener('change',function(e){clear();if(/unit$/.test(e.target.id)){['lo','hi'].forEach(function(s){var i=$(s);if(i)i.value=''})}});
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
