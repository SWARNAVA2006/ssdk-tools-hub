/* Python runner. Code stays in the page: nothing is stored or sent by this site. */
(function(){
var $=function(i){return document.getElementById(i)};
var BASE='https://cdn.jsdelivr.net/pyodide/v0.26.1/full/';
var MAXOUT=200000,py=null,loading=null,running=false,loaded={};
var T={
hello:'print("Hello from SSDK Tools Hub!")\nname = "friend"\nprint(f"Welcome, {name}!")\n\n# The last expression is shown as the result\n"Ready!"\n',
fib:'def fibonacci(n):\n    seq = [0, 1]\n    while len(seq) < n:\n        seq.append(seq[-1] + seq[-2])\n    return seq\n\nprint("First 12 Fibonacci numbers:")\nprint(fibonacci(12))\n',
numpy:'# Tick NumPy under "Packages" first\nimport numpy as np\n\na = np.array([[2, 4], [6, 8]])\nb = np.array([[1, 3], [5, 7]])\n\nprint("Matrix A:")\nprint(a)\nprint("Matrix B:")\nprint(b)\nprint("A x B:")\nprint(np.dot(a, b))\n',
sympy:'# Tick SymPy under "Packages" first\nimport sympy as sp\n\nx = sp.Symbol("x")\nprint("Integral of x^3:", sp.integrate(x**3, x))\nprint("Roots of x^2 - 7x + 12:", sp.solve(x**2 - 7*x + 12, x))\n',
pandas:'# Tick Pandas under "Packages" first\nimport pandas as pd\n\ndata = {"City": ["Kolkata", "Delhi", "Mumbai"], "Rain mm": [120, 45, 210]}\ndf = pd.DataFrame(data)\nprint(df)\nprint("Average rain:", df["Rain mm"].mean())\n',
prime:'def is_prime(n):\n    if n < 2:\n        return False\n    for d in range(2, int(n ** 0.5) + 1):\n        if n % d == 0:\n            return False\n    return True\n\nprint([n for n in range(2, 60) if is_prime(n)])\n',
inputdemo:'# Type your name and age in the Input box (one per line), then run\nname = input("Your name: ")\nage = int(input("Your age: "))\nprint(f"Hello {name}, next year you will be {age + 1}.")\n',
jsondemo:'import json\nfrom datetime import date\n\nperson = {"name": "Swarnava", "city": "Kolkata", "today": str(date.today())}\nprint(json.dumps(person, indent=2))\n'};
var NEED={numpy:'numpy',sympy:'sympy',pandas:'pandas'};
function msg(t,bad){$('msg').textContent=t||'';$('msg').className=bad?'bad':''}
function show(t,bad){var s=String(t);if(s.length>MAXOUT)s=s.slice(0,MAXOUT)+'\n[Output cut at '+MAXOUT+' characters]';$('out').textContent=s;$('out').classList.toggle('pyerr',!!bad)}
function setBusy(b,label){running=b;$('run').disabled=b;$('run').textContent=b?label:'Run code'}
function tpl(){var k=$('tpl').value;$('code').value=T[k];if(NEED[k])$('pk-'+NEED[k]).checked=true;show('Nothing has run yet.');msg('')}
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=function(){s.remove();rej(Error('Could not download the Python engine. Check your internet connection and try again.'))};document.head.appendChild(s)})}
function engine(){
 if(py)return Promise.resolve(py);
 if(loading)return loading;
 loading=(async function(){
  if(typeof window.loadPyodide!=='function')await loadScript(BASE+'pyodide.js');
  if(typeof window.loadPyodide!=='function')throw Error('The Python engine did not start.');
  var p=await window.loadPyodide({indexURL:BASE});
  await p.runPythonAsync('import sys, io\nsys.stdout = io.StringIO()\nsys.stderr = io.StringIO()');
  py=p;return p;
 })();
 loading.catch(function(){loading=null});
 return loading;
}
async function run(){
 if(running)return;
 var code=$('code').value;
 if(!code.trim()){msg('Write some Python code first.',true);return}
 if(code.length>100000){msg('The code is too long. The limit is 100,000 characters.',true);return}
 msg('');show('Running...');
 try{
  setBusy(true,'Loading engine...');msg('Downloading the Python engine. This can take a while the first time.');
  var p=await engine();
  var want=['numpy','pandas','sympy'].filter(function(k){return $('pk-'+k).checked&&!loaded[k]});
  if(want.length){setBusy(true,'Loading packages...');msg('Downloading: '+want.join(', ')+'...');
   try{await p.loadPackage(want);want.forEach(function(k){loaded[k]=1})}catch(e){throw Error('Could not load the packages ('+want.join(', ')+'). Check your internet connection and try again.')}}
  setBusy(true,'Running...');msg('Running...');
  var stdinLines=$('stdin')?$('stdin').value.split('\n'):[];
  p.globals.set('_ssdk_stdin',stdinLines);
  await p.runPythonAsync('import builtins\n_ssdk_i=[0]\ndef _ssdk_input(prompt=""):\n    print(prompt,end="")\n    if _ssdk_i[0] < len(_ssdk_stdin):\n        v=_ssdk_stdin[_ssdk_i[0]];_ssdk_i[0]+=1;print(v);return v\n    raise EOFError("No more input lines. Add lines in the Input box.")\nbuiltins.input=_ssdk_input');
  var t0=performance.now();
  await p.runPythonAsync('sys.stdout.seek(0)\nsys.stdout.truncate(0)\nsys.stderr.seek(0)\nsys.stderr.truncate(0)');
  var res,err=null;
  try{res=await p.runPythonAsync(code)}catch(e){err=e}
  var so=p.runPython('sys.stdout.getvalue()'),se=p.runPython('sys.stderr.getvalue()'),t='';
  if(so)t+=so;
  if(se)t+=(t&&!/\n$/.test(t)?'\n':'')+'Error log:\n'+se;
  if(err)t+=(t&&!/\n$/.test(t)?'\n':'')+String(err.message||err);
  else if(res!==undefined&&res!==null){var r;try{r=String(res)}catch(e){r='[value]'}if(res&&typeof res.destroy==='function'){try{res.destroy()}catch(e){}}t+=(t&&!/\n$/.test(t)?'\n':'')+'Result: '+r}
  show(t||'The code ran and printed nothing.',!!(err||se));
  msg((err?'The code stopped with an error.':'Done.')+' Ran in '+((performance.now()-t0)/1000).toFixed(2)+' seconds.',!!err);
 }catch(e){show(e.message||String(e),true);msg('Could not run the code.',true)}
 finally{setBusy(false)}
}
$('tpl').addEventListener('change',tpl);
$('run').addEventListener('click',run);
$('code').addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}});
$('clearout').addEventListener('click',function(){show('Nothing has run yet.');msg('')});
$('clearcode').addEventListener('click',function(){$('code').value='';msg('')});
$('copy').addEventListener('click',function(){var t=$('out').textContent;
 function done(ok){msg(ok?'Copied.':'Copy did not work. Select the text and copy it.',!ok)}
 function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();done(ok)}
 navigator.clipboard?navigator.clipboard.writeText(t).then(function(){done(true)},fb):fb()});
$('code').addEventListener('keydown',function(e){
 if(e.key==='Tab'){e.preventDefault();var c=$('code'),s=c.selectionStart;c.setRangeText('    ',s,c.selectionEnd,'end')}
});
$('dlpy').addEventListener('click',function(){
 var blob=new Blob([$('code').value],{type:'text/x-python'});
 var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ssdk-code.py';a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href)},4000);msg('Code downloaded as ssdk-code.py.');
});
$('openpy').addEventListener('change',function(){
 var f=$('openpy').files&&$('openpy').files[0];if(!f)return;
 if(f.size>100000){msg('That file is too large. The limit is 100,000 characters.',true);return}
 f.text().then(function(text){$('code').value=text;msg('Opened '+f.name+'. Nothing has run yet.')},function(){msg('Could not read that file.',true)});
});
tpl();
})();
