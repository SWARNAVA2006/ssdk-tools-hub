/* Blood count tools. Values stay in the page: nothing is stored or sent. */
(function(){
var $=function(i){return document.getElementById(i)};
try{['ssdk-hemoglobin-history','ssdk-rbc-history','ssdk-hematocrit-history','ssdk-pcv-history','ssdk-wbc-history','ssdk-platelet-history','ssdk-mcv-history','ssdk-mch-history','ssdk-mchc-history','ssdk-rdw-history','ssdk-differential-history','ssdk-neutrophil-history','ssdk-lymphocyte-history','ssdk-monocyte-history','ssdk-eosinophil-history','ssdk-basophil-history','ssdk-anc-history','ssdk-cbc-history'].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
function el(t,x,c){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e}
function val(id){var e=$(id);if(!e)return null;if(e.validity&&e.validity.badInput)return NaN;var s=e.value.trim();return s===''?null:Number(s)}
var DISC='For education only. This is not a diagnosis and does not replace a doctor.';
var TOOL=$('med').getAttribute('data-tool');
var NAME={hb:'Hemoglobin',rbc:'RBC count',hct:'Hematocrit',wbc:'WBC count',plt:'Platelet count',mcv:'MCV',mch:'MCH',mchc:'MCHC',rdw:'RDW',neut:'Neutrophils',lymph:'Lymphocytes',mono:'Monocytes',eos:'Eosinophils',baso:'Basophils'};
var UNIT={hb:'g/dL',rbc:'million/µL',hct:'%',mcv:'fL',mch:'pg',mchc:'g/dL',rdw:'%',neut:'%',lymph:'%',mono:'%',eos:'%',baso:'%'};
var MAX={hb:25,rbc:10,hct:80,mcv:200,mch:80,mchc:50,rdw:50,neut:100,lymph:100,mono:100,eos:100,baso:100};
// typical adult ranges printed by MedlinePlus. m/f only where the source differs by sex.
var R={hb:{m:[13,18],f:[12,16]},rbc:{m:[4.6,6.2],f:[4.2,5.4]},hct:{m:[40,55],f:[36,48]},wbc:[4500,11000],plt:[150000,400000],
 mcv:[79,95],mch:{m:[27,33],f:[26,33]},mchc:[32,36],neut:[40,60],lymph:[20,40],mono:[2,8],eos:[1,4],baso:[0.5,1]};
var PCT=['neut','lymph','mono','eos','baso'];
function sexv(){var s=$('sex');return s?s.value:''}
function scaled(k){return(k==='wbc'||k==='plt')}
function k3(){return $('cunit')&&$('cunit').selectedIndex===1}
function unitOf(k){return scaled(k)?(k3()?'×10³/µL':'cells/µL'):UNIT[k]}
function toCells(v){return k3()?v*1000:v}
function rangeOf(k){
 var r=R[k];if(!r)return null;if(!Array.isArray(r)){var s=sexv();if(!s)throw 'Select your sex. This range is different for men and women.';r=r[s]}
 return scaled(k)&&k3()?[r[0]/1000,r[1]/1000]:r;
}
function get(k,opt){
 var v=val(k);if(v===null){if(opt)return null;throw 'Enter '+NAME[k].toLowerCase()+'.'}
 var mx=scaled(k)?(k==='wbc'?1000000:3000000)/(k3()?1000:1):MAX[k];
 if(!(v>0&&v<=mx)&&!(PCT.indexOf(k)>=0&&v===0&&false))throw 'Check the '+NAME[k].toLowerCase()+' number.';
 return v;
}
function getPct(k,opt){
 var v=val(k);if(v===null){if(opt)return null;throw 'Enter '+NAME[k].toLowerCase()+'.'}
 if(!(v>=0&&v<=100))throw 'Check the '+NAME[k].toLowerCase()+' number (0 to 100).';return v;
}
function mk(k,v,own){
 var r=own||rangeOf(k),pos=v<r[0]?-1:v>r[1]?1:0;
 return{key:k,v:v,u:unitOf(k),r:r,own:!!own,pos:pos};
}
var WORD={'-1':'Below this reference range','0':'Within this reference range','1':'Above this reference range'};
function fmt(n){return n>=1000&&n===Math.round(n)?n.toLocaleString('en-US'):String(n)}
function card(x,suffix){return{kind:x.pos?'warn':'good',label:NAME[x.key]+(suffix||''),value:fmt(x.v)+' '+x.u,title:WORD[x.pos],ref:(x.own?'Your lab’s range: ':'Reference range used: ')+fmt(x.r[0])+' to '+fmt(x.r[1])+' '+x.u,bad:!!x.pos}}
var NOTES={
hb:{'-1':'A low hemoglobin is called anemia. Causes include blood loss, iron deficiency, low vitamin B12 or folate, long-term illness, kidney disease and bone marrow problems.','1':'A high hemoglobin can be linked to dehydration, smoking, long-term low oxygen (heart or lung disease, high altitude), kidney disease and polycythemia vera.'},
rbc:{'-1':'A low RBC count can be linked to anemia, blood loss, iron or vitamin deficiency, bone marrow problems and long-term illness.','1':'A high RBC count can be linked to dehydration, long-term low oxygen, kidney disease, smoking and polycythemia vera.'},
hct:{'-1':'A low hematocrit is seen with anemia. Causes include blood loss, iron or vitamin deficiency and long-term illness.','1':'A high hematocrit can be linked to dehydration, long-term low oxygen, smoking and polycythemia vera.'},
wbc:{'-1':'A low WBC count can be linked to viral infections, bone marrow problems, chemotherapy, autoimmune disease, heavy alcohol use and some medicines.','1':'A high WBC count can be linked to infection, stress, allergies, tissue damage, some medicines (such as steroids) and leukemia.'},
plt:{'-1':'A low platelet count can be linked to conditions that destroy platelets, an enlarged spleen, bone marrow problems, chemotherapy and pregnancy.','1':'A high platelet count can be linked to bleeding, iron deficiency, some blood diseases, cancer and bone marrow problems.'},
mcv:{'-1':'A low MCV (small red cells) may be due to iron deficiency, lead poisoning or thalassemia.','1':'A high MCV (large red cells) may be due to low vitamin B12 or folate, chemotherapy or liver disease.'},
mch:{'-1':'A low MCH is often due to iron deficiency.','1':'A high MCH may be due to low vitamin B12 or folate, chemotherapy or liver disease.'},
mchc:{'-1':'A low MCHC can be linked to iron deficiency anemia or thalassemia.','1':'A high MCHC can be linked to hemolytic anemia (red cells destroyed faster than they are made) or hereditary spherocytosis.'},
rdw:{'1':'A high RDW means red blood cells differ in size more than usual. It can be seen with chronic liver disease, heart disease, diabetes, kidney disease or cancer. A doctor reads it with your other blood tests.','-1':'The sources used here do not list causes for a low RDW.'},
neut:{'1':'High neutrophils can be linked to acute infection, inflammation, stress, trauma, smoking and some blood conditions.','-1':'Low neutrophils can be linked to viral infections, chemotherapy, radiation, aplastic anemia and sepsis.'},
lymph:{'1':'High lymphocytes can be linked to chronic bacterial infection, viral infections such as mononucleosis, hepatitis or measles, tuberculosis and lymphocytic leukemia.','-1':'Low lymphocytes can be linked to chemotherapy, radiation, HIV/AIDS, steroid use, sepsis and aging.'},
mono:{'1':'High monocytes can be linked to chronic inflammatory disease, parasitic or viral infections, tuberculosis and leukemia.','-1':'The source used here does not list causes for low monocytes.'},
eos:{'1':'High eosinophils can be linked to allergic reactions, parasitic infection, some cancers, collagen vascular disease and Addison disease.','-1':'The source used here does not list causes for low eosinophils.'},
baso:{'1':'High basophils can be linked to allergic reactions, chickenpox, chronic myelogenous leukemia and having had the spleen removed.','-1':'Low basophils can be linked to acute infection, cancer or severe injury.'}};
function lab(req){
 var lo=val('lo'),hi=val('hi');
 if(lo===null&&hi===null){if(req)throw 'Enter both RDW lab limits from your report. The sources used here give no fixed RDW range.';return null}
 if(!(lo!==null&&hi!==null&&lo>=0&&hi>lo&&hi<=100000000))throw 'Enter both lab limits, with the upper limit larger than the lower one'+(req?'.':', or leave both empty.');
 return [lo,hi];
}
function r2(x){return Math.round(x*100)/100}
function num(label,v,ref){return{kind:'info',label:label,value:String(v),title:'Number only',ref:ref||'No official range is used here'}}
function sumCheck(vs){var s=0;vs.forEach(function(v){s+=v});if(s>100.5)throw 'The percentages add up to '+r2(s)+', which is more than 100. Check the numbers.';return s}
function calc(){
 var a=val('age'),cards=[],n=[],bad=false,one=({'hemoglobin-analyzer':'hb','rbc-count-analyzer':'rbc','hematocrit-analyzer':'hct','wbc-count-analyzer':'wbc','platelet-count-analyzer':'plt','rdw-analyzer':'rdw'})[TOOL];
 if(a===null)throw 'Enter your age.';
 if(!(a>=18&&a<=120))throw 'Enter an age from 18 to 120. This tool uses adult ranges.';
 function add(k,v,own,suf){var x=mk(k,v,own);cards.push(card(x,suf));if(x.pos){bad=true;var t=NOTES[k][x.pos];if(t&&n.indexOf(t)<0)n.push(t)}return x}
 var pct1={'neutrophil-analyzer':'neut','lymphocyte-analyzer':'lymph','monocyte-analyzer':'mono','eosinophil-analyzer':'eos','basophil-analyzer':'baso'}[TOOL];
 if(one){var v=get(one);add(one,v,lab(one==='rdw'))}
 else if(TOOL==='mcv-calculator'){
  var h=get('hct'),rb=get('rbc'),m=r2(h*10/rb);if(!(m>=20&&m<=200))throw 'These numbers give an MCV of '+m+' fL, which is not realistic. Check hematocrit and RBC count.';
  add('mcv',m,null,' (calculated)');n.push('MCV = '+h+' × 10 ÷ '+rb+' = '+m+' fL.');
 }else if(TOOL==='mch-calculator'){
  var hb=get('hb'),rb2=get('rbc');if(!sexv())throw 'Select your sex. This range is different for men and women.';var m2=r2(hb*10/rb2);
  if(!(m2>=5&&m2<=80))throw 'These numbers give an MCH of '+m2+' pg, which is not realistic. Check hemoglobin and RBC count.';
  add('mch',m2,null,' (calculated)');n.push('MCH = '+hb+' × 10 ÷ '+rb2+' = '+m2+' pg.');
 }else if(TOOL==='mchc-calculator'){
  var hb3=get('hb'),h3=get('hct'),m3=r2(hb3*100/h3);if(!(m3>=10&&m3<=50))throw 'These numbers give an MCHC of '+m3+' g/dL, which is not realistic. Check hemoglobin and hematocrit.';
  add('mchc',m3,null,' (calculated)');n.push('MCHC = '+hb3+' × 100 ÷ '+h3+' = '+m3+' g/dL.');
 }else if(TOOL==='differential-wbc-analyzer'){
  var vs=PCT.map(function(k){return getPct(k)}),s=sumCheck(vs);
  if(s<=0)throw 'Enter the white cell percentages.';
  var xs=PCT.map(function(k,i){return mk(k,vs[i])}),o=xs.filter(function(x){return x.pos}).length;
  cards.push({kind:o?'warn':'good',label:'Together',value:o?o+' of 5 results outside the reference range':'All 5 results within the reference range',title:''});
  xs.forEach(function(x){cards.push(card(x));if(x.pos){bad=true;n.push(NOTES[x.key][x.pos])}});
  if(s<90)n.push('The five percentages add up to only '+r2(s)+'. Young neutrophils (bands) and other cells can make up the rest.');
  n.push('A large rise in one cell type can lower the percentages of the others.');
 }else if(pct1){
  var p=getPct(pct1),x1=add(pct1,p),w=get('wbc',true);
  if(w!==null){cards.push(num('Absolute '+NAME[pct1].toLowerCase()+' (calculated)',Math.round(toCells(w)*p/100)+' cells/µL','WBC × percentage ÷ 100. No official range is used here.'))}
 }else if(TOOL==='anc-calculator'){
  var wb=get('wbc'),sg=getPct('seg'),bd=getPct('band',true)||0;sumCheck([sg,bd]);
  var anc=Math.round(toCells(wb)*(sg+bd)/100),cat,kind='warn';
  if(anc>=1500){cat='At or above the usual lower limit (about 1,500 per µL)';kind='good'}else if(anc>=1000)cat='Mild neutropenia (1,000 to below 1,500)';else if(anc>=500)cat='Moderate neutropenia (500 to below 1,000)';else cat='Severe neutropenia (below 500)';
  cards.push({kind:kind,label:'Absolute neutrophil count',value:fmt(anc)+' cells/µL',title:cat,ref:'ANC = WBC × (segs % + bands %) ÷ 100',bad:kind==='warn'});bad=kind==='warn';
  if(bad)n.push('Fever with a low neutrophil count needs urgent medical care. Do not wait for an appointment.');
 }else{ // CBC panel
  var ks=['hb','rbc','hct','wbc','plt','mcv','mch','mchc','rdw'],v2={},got=0;
  ks.forEach(function(k){v2[k]=get(k,true);if(v2[k]!==null)got++});
  var pv={};PCT.forEach(function(k){pv[k]=getPct(k,true);if(pv[k]!==null)got++});
  if(!got)throw 'Enter at least one result.';
  if(['hb','rbc','hct','mch'].some(function(k){return v2[k]!==null})&&!sexv())throw 'Select your sex. Hemoglobin, RBC, hematocrit and MCH ranges are different for men and women.';
  var rl=lab(false);if(v2.rdw!==null&&!rl)throw 'Enter both RDW lab limits from your report. The sources used here give no fixed RDW range.';if(v2.rdw===null&&rl)throw 'You entered RDW limits without an RDW result.';
  var pk=PCT.filter(function(k){return pv[k]!==null});if(pk.length)sumCheck(pk.map(function(k){return pv[k]}));
  var made=[];ks.forEach(function(k){if(v2[k]!==null)made.push(mk(k,v2[k],k==='rdw'?rl:null))});pk.forEach(function(k){made.push(mk(k,pv[k]))});
  var out=made.filter(function(x){return x.pos}).length;
  cards.push({kind:out?'warn':'good',label:'Together',value:out?out+' of '+made.length+' results outside the reference range':'All '+made.length+' results within the reference range',title:''});
  made.forEach(function(x){cards.push(card(x));if(x.pos){bad=true;var t=NOTES[x.key][x.pos];if(t&&n.indexOf(t)<0)n.push(t)}});
 }
 if(bad)n.push('Contact a doctor about an out-of-range blood count. Heavy bleeding, chest pain, trouble breathing, fainting, or fever with low white cells need urgent medical care.');
 if($('treated').checked)n.push('With a blood, kidney, heart or lung condition, chemotherapy, some medicines, or living at high altitude, your target may be different. Follow the target your doctor gave you.');
 n.push('Pregnancy can change blood counts, so ask your doctor to read your results. Ranges differ between labs. Do not start, stop or change a medicine or supplement without your doctor.');
 return{cards:cards,notes:n};
}
function clear(){$('out').textContent='';$('msg').textContent='';$('msg').className='';$('actions').hidden=true}
$('med').addEventListener('input',clear);
$('med').addEventListener('change',function(e){clear();if(e.target.id==='cunit'||e.target.id==='sex'){['lo','hi'].forEach(function(s){var i=$(s);if(i&&TOOL!=='rdw-analyzer'&&TOOL!=='cbc-report-analyzer')i.value=''})}});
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
