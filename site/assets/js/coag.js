/* Clotting tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-ptinr-history','ssdk-pt-history','ssdk-inr-history','ssdk-aptt-history','ssdk-fibrinogen-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
function card(kind,label,value,title,ref){return{kind:kind,label:label,value:value,title:title,ref:ref}}
function rng(v,lo,hi){return v<lo?['warn','Below the published range']:v>hi?['warn','Above the published range']:['good','Within the published range']}
function calc(){
 var a=val('age'),cards=[],n=[];
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 if(TOOL==='pt-inr-analyzer'){
  var pt=val('pt'),inr=val('inr'),w=$('warf').value,tl=val('tlo'),th=val('thi');
  if(!w)throw 'Select whether you take warfarin.';
  if(pt===null&&inr===null)throw 'Enter your PT, your INR, or both.';
  if(pt!==null&&!(pt>0&&pt<=300))throw 'Check the PT number. It is in seconds.';
  if(inr!==null&&!(inr>0&&inr<=20))throw 'Check the INR number.';
  var lo=2,hi=3,custom=false;
  if(tl!==null||th!==null){
   if(tl===null||th===null)throw 'Enter both ends of your INR target, or leave both empty.';
   if(!(tl>0&&th<=10&&tl<th))throw 'Check your INR target. The lowest must be less than the highest.';
   lo=tl;hi=th;custom=true;
  }
  if(w==='n'){
   if(pt!==null){var k=rng(pt,11,13.5);cards.push(card(k[0],'PT',pt+' seconds',k[1],'Published range, not on blood thinners: 11 to 13.5 seconds'))}
   if(inr!==null){var k2=rng(inr,0.8,1.1);cards.push(card(k2[0],'INR',String(inr),k2[1],'Published range, not on blood thinners: 0.8 to 1.1'));
    if(inr>1.1)n.push('An INR above 1.1 means blood is clotting more slowly than normal. Possible causes include bleeding disorders, disseminated intravascular coagulation, liver disease and low vitamin K.')}
   if(pt!==null&&pt>13.5&&inr===null)n.push('A longer PT means blood is clotting more slowly than normal. Possible causes include bleeding disorders, disseminated intravascular coagulation, liver disease and low vitamin K.');
  }else{
   if(pt!==null)cards.push(card('info','PT',pt+' seconds','Number only','The source gives no PT target for warfarin. Your INR is the number used.'));
   if(inr!==null){
    var k3=inr<lo?['warn','Below your target range']:inr>hi?['warn','Above your target range']:['good','Within your target range'];
    cards.push(card(k3[0],'INR',String(inr),k3[1],(custom?'Your target: ':'Usual warfarin target: ')+lo+' to '+hi));
    if(inr>hi)n.push('A high INR on warfarin raises the risk of bleeding. Common reasons are the wrong dose, alcohol, some over-the-counter medicines, vitamins, supplements, cold medicines, antibiotics and some foods.');
    if(inr<lo)n.push('A low INR on warfarin raises the risk of a clot. Common reasons are the wrong dose, some over-the-counter medicines, vitamins, supplements and some foods.');
    if(inr>hi||inr<lo)n.push('Call your doctor or anticoagulation clinic about this result. Do not change or stop your warfarin on your own.');
   }
   if(!custom)n.push('The usual target is 2.0 to 3.0, but it depends on why you take warfarin. Use the target your doctor gave you.');
  }
 }else if(TOOL==='aptt-analyzer'){
  var v=val('val'),h=$('hep').value;
  if(!h)throw 'Select whether you take heparin.';
  if(v===null)throw 'Enter your aPTT result.';
  if(!(v>0&&v<=500))throw 'Check the aPTT number. It is in seconds.';
  if(h==='y'){
   cards.push(card('info','aPTT',v+' seconds','Number only','The source gives no target range for heparin. Use the range from your doctor or your lab.'));
   n.push('The PTT is also used to monitor people who take heparin, and with a blood thinner clotting takes longer.');
  }else{
   var k4=rng(v,25,35);cards.push(card(k4[0],'aPTT',v+' seconds',k4[1],'Published range: 25 to 35 seconds'));
   if(v>35)n.push('A longer PTT can come from bleeding disorders, disseminated intravascular coagulation, liver disease, malabsorption, low vitamin K, medicines such as heparin, or a lupus anticoagulant (which is linked to a clotting problem, not bleeding).');
   if(v<25)n.push('The source does not discuss a shorter than normal PTT.');
  }
 }else{
  var f=val('val');if(f===null)throw 'Enter your fibrinogen result.';
  var g=$('unit').value==='g/L';
  if(!(f>0&&f<=(g?20:2000)))throw 'Check the fibrinogen number.';
  var k5=g?rng(f,2,4):rng(f,200,400);
  cards.push(card(k5[0],'Fibrinogen',f+' '+(g?'g/L':'mg/dL'),k5[1],'Published range: '+(g?'2.0 to 4.0 g/L':'200 to 400 mg/dL')));
  if(k5[0]==='warn')n.push('Causes of an abnormal fibrinogen include fibrinogen being used up too fast (disseminated intravascular coagulation), a fibrinogen deficiency from birth or acquired later, breakdown of fibrin (fibrinolysis), heavy bleeding, and infection or inflammation. The source does not say which go with a high or a low level.');
  n.push('The test may also be done in pregnancy if the placenta separates from the wall of the uterus (placental abruption).');
 }
 if(cards.some(function(c){return c.kind==='warn'}))n.push('Contact a doctor about a result outside the range.');
 if($('treated').checked)n.push('Pregnancy, liver disease, bleeding or clotting disorders, blood thinners and some medicines can change these results. Follow the advice your doctor gave you.');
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
