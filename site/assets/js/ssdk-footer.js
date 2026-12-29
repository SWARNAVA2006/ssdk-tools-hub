(function(){
var root=document.currentScript.src.replace(/assets\/js\/ssdk-footer\.js.*$/,'');
var p=function(f,t){return `<a href="${root}pages/${f}.html">${t}</a>`};
document.body.insertAdjacentHTML('beforeend',`<div class="sh-footer"><nav>${p('about','About')}${p('contact','Contact')}${p('faq','FAQ')}${p('privacy','Privacy Policy')}${p('terms','Terms')}${p('disclaimer','Disclaimer')}</nav><p>© 2026 SSDK Tools Hub · Swarnava Das</p></div>`);
})();

/* Common facilities for every tool page: drag & drop, paste, Enter to run,
   Clear and Copy Link buttons. Files stay in the browser. */
(function () {
  var tool = document.querySelector('.box');
  if (!tool) return;
  var fileInput = tool.querySelector('input[type="file"]');

  function setFiles(files) {
    if (!fileInput || !files || !files.length) return false;
    try {
      var dt = new DataTransfer();
      var list = fileInput.multiple ? files : [files[0]];
      for (var i = 0; i < list.length; i++) dt.items.add(list[i]);
      fileInput.files = dt.files;
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    } catch (e) { return false; }
  }

  if (fileInput) {
    ['dragenter', 'dragover'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        e.preventDefault();
        tool.style.outline = '3px dashed currentColor';
        tool.style.outlineOffset = '4px';
      });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        e.preventDefault();
        tool.style.outline = '';
        tool.style.outlineOffset = '';
      });
    });
    document.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files.length) setFiles(Array.prototype.slice.call(e.dataTransfer.files));
    });
    document.addEventListener('paste', function (e) {
      var t = e.target;
      if (t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /text|search|url|email|tel|password/.test(t.type)))) return;
      var files = e.clipboardData && e.clipboardData.files;
      if (files && files.length) { e.preventDefault(); setFiles(Array.prototype.slice.call(files)); }
    });
  }

  tool.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var t = e.target;
    if (!t || t.tagName !== 'INPUT' || /file|checkbox|radio|range|color|button|submit/.test(t.type)) return;
    var go = tool.querySelector('#go') || tool.querySelector('.btn');
    if (go) { e.preventDefault(); go.click(); }
  });

  var row = document.createElement('div');
  row.className = 'row';
  row.style.marginTop = '10px';
  var clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'btn';
  clearBtn.textContent = 'Clear';
  clearBtn.addEventListener('click', function () {
    tool.querySelectorAll('input, textarea, select').forEach(function (el) {
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = el.defaultChecked;
      else if (el.tagName === 'SELECT') el.selectedIndex = 0;
      else el.value = el.defaultValue || '';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    var out = tool.querySelector('#out');
    if (out) out.innerHTML = '';
    var msgEl = tool.querySelector('#msg');
    if (msgEl) msgEl.textContent = '';
  });
  var copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn';
  copyBtn.textContent = 'Copy Tool Link';
  copyBtn.addEventListener('click', function () {
    var done = function () {
      copyBtn.textContent = 'Link Copied';
      setTimeout(function () { copyBtn.textContent = 'Copy Tool Link'; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).then(done, function () { prompt('Copy this link:', location.href); });
    } else prompt('Copy this link:', location.href);
  });
  var printBtn = document.createElement('button');
  printBtn.type = 'button';
  printBtn.className = 'btn';
  printBtn.textContent = 'Print Result';
  printBtn.addEventListener('click', function () {
    var out = tool.querySelector('#out');
    var title = document.title.replace(/ - Free Online.*$/, '');
    var w = window.open('', '_blank');
    if (!w) { window.print(); return; }
    w.document.write('<html><head><title>' + title + '</title></head><body style="font-family:Arial,sans-serif;padding:24px"><h1>' + title + '</h1><p>SSDK Tools Hub</p><hr>' + (out && out.innerHTML ? out.innerHTML : '<p>No result yet. Run the tool first.</p>') + '</body></html>');
    w.document.close();
    w.focus();
    w.print();
  });
  function resultText() {
    var out = tool.querySelector('#out');
    var res = tool.querySelector('#res');
    var text = '';
    if (res && res.value) text = res.value;
    else if (out) text = out.innerText || '';
    return text.trim();
  }
  var copyResBtn = document.createElement('button');
  copyResBtn.type = 'button';
  copyResBtn.className = 'btn';
  copyResBtn.textContent = 'Copy Result';
  copyResBtn.addEventListener('click', function () {
    var text = resultText();
    if (!text) { copyResBtn.textContent = 'No Result Yet'; setTimeout(function () { copyResBtn.textContent = 'Copy Result'; }, 2000); return; }
    var done = function () { copyResBtn.textContent = 'Result Copied'; setTimeout(function () { copyResBtn.textContent = 'Copy Result'; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { prompt('Copy the result:', text); });
    else prompt('Copy the result:', text);
  });
  var dlResBtn = document.createElement('button');
  dlResBtn.type = 'button';
  dlResBtn.className = 'btn';
  dlResBtn.textContent = 'Download Result';
  dlResBtn.addEventListener('click', function () {
    var text = resultText();
    if (!text) { dlResBtn.textContent = 'No Result Yet'; setTimeout(function () { dlResBtn.textContent = 'Download Result'; }, 2000); return; }
    var title = document.title.replace(/ - Free Online.*$/, '');
    var blob = new Blob([title + '\nSSDK Tools Hub\n\n' + text + '\n'], { type: 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ssdk-result.txt';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  });
  row.appendChild(clearBtn);
  row.appendChild(copyBtn);
  row.appendChild(printBtn);
  row.appendChild(copyResBtn);
  row.appendChild(dlResBtn);
  tool.appendChild(row);

  var tip = document.createElement('p');
  tip.style.cssText = 'opacity:.75;font-size:.9em;margin-top:8px';
  tip.textContent = fileInput
    ? 'Tip: drag & drop a file here, or paste with Ctrl+V. Press Enter to run.'
    : 'Tip: press Enter to run.';
  tool.appendChild(tip);
})();

/* Medical tool facilities: doctor visit summary, bigger text, retest
   reminder calendar file. No ranges or results are changed, nothing is
   saved or sent anywhere. */
(function () {
  var box = document.querySelector('.box.med');
  if (!box || box.id === 'pybox') return;
  var title = document.title.replace(/ - Free Online.*$/, '');

  if (document.body.innerText.indexOf('112') === -1) {
    var safety = document.createElement('p');
    safety.className = 'med-small';
    safety.textContent = 'For education only. This is not a diagnosis and does not replace a doctor. Get emergency care now (India: 112) for chest pain, trouble breathing, fainting or new confusion.';
    box.appendChild(safety);
  }

  var wrap = document.createElement('div');
  wrap.style.marginTop = '14px';
  var head = document.createElement('p');
  head.innerHTML = '<strong>Take this to your doctor</strong>';
  wrap.appendChild(head);

  function enteredValues() {
    var lines = [];
    box.querySelectorAll('input, select').forEach(function (el) {
      if (!el.id || el.type === 'file' || el.type === 'hidden') return;
      var label = box.querySelector('label[for="' + el.id + '"]');
      var name = label ? label.textContent.trim() : (el.closest('label') ? el.closest('label').textContent.trim() : el.id);
      var value = '';
      if (el.type === 'checkbox') value = el.checked ? 'Yes' : 'No';
      else if (el.tagName === 'SELECT') value = el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : '';
      else value = el.value;
      if (value !== '' && value !== 'Select') lines.push(name + ': ' + value);
    });
    return lines;
  }
  function summaryText() {
    var out = document.querySelector('#out');
    var result = out ? (out.innerText || '').trim() : '';
    return title + '\nSSDK Tools Hub - Doctor Visit Summary\nDate: ' + new Date().toLocaleDateString('en-IN') +
      '\n\nValues I entered:\n' + (enteredValues().join('\n') || '(none)') +
      '\n\nResult shown by the tool:\n' + (result || '(run the tool first)') +
      '\n\nQuestions to ask my doctor:\n' +
      '1. What does this result mean for me?\n' +
      '2. Do I need any follow-up test? When?\n' +
      '3. Should I change any medicine, food or activity?\n' +
      '4. Which symptoms mean I should seek care urgently?\n' +
      '\nFor education only. This is not a diagnosis and does not replace a doctor. Emergency (India): 112.\n';
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  var row = document.createElement('div');
  row.className = 'row';
  var sumBtn = document.createElement('button');
  sumBtn.type = 'button'; sumBtn.className = 'btn'; sumBtn.textContent = 'Doctor Visit Summary';
  sumBtn.addEventListener('click', function () { download('doctor-visit-summary.txt', summaryText()); });
  var bigBtn = document.createElement('button');
  bigBtn.type = 'button'; bigBtn.className = 'btn'; bigBtn.textContent = 'Bigger Text';
  var big = false;
  bigBtn.addEventListener('click', function () {
    big = !big;
    box.style.fontSize = big ? '1.2em' : '';
    bigBtn.textContent = big ? 'Normal Text' : 'Bigger Text';
  });
  row.appendChild(sumBtn);
  row.appendChild(bigBtn);
  wrap.appendChild(row);

  var lab = document.createElement('label');
  lab.setAttribute('for', 'medRetestDays');
  lab.textContent = 'Retest reminder: remind me after how many days? (your doctor decides the right gap)';
  var days = document.createElement('input');
  days.id = 'medRetestDays';
  days.type = 'number'; days.min = '1'; days.max = '730'; days.placeholder = 'e.g. 90';
  var icsBtn = document.createElement('button');
  icsBtn.type = 'button'; icsBtn.className = 'btn'; icsBtn.textContent = 'Download Reminder (.ics)';
  icsBtn.addEventListener('click', function () {
    var n = Number(days.value);
    if (!n || n < 1 || n > 730) { days.focus(); return; }
    var d = new Date(Date.now() + n * 86400000);
    var stamp = d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    var ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SSDK Tools Hub//EN\r\nBEGIN:VEVENT\r\nUID:' + Date.now() + '@ssdk-tools-hub\r\nDTSTAMP:' + stamp + '\r\nDTSTART:' + stamp + '\r\nSUMMARY:Retest reminder - ' + title + '\r\nDESCRIPTION:Reminder you set on SSDK Tools Hub. Confirm the right retest gap with your doctor. For education only\\, not a diagnosis.\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';
    download('retest-reminder.ics', ics, 'text/calendar');
  });
  var row2 = document.createElement('div');
  row2.className = 'row';
  row2.appendChild(icsBtn);
  wrap.appendChild(lab);
  wrap.appendChild(days);
  wrap.appendChild(row2);
  var note = document.createElement('p');
  note.className = 'med-small';
  note.textContent = 'The summary and reminder are made only in your browser. Your values are not saved or sent anywhere.';
  wrap.appendChild(note);
  box.appendChild(wrap);
})();

/* Common: press / to search, back-to-top button. */
(function () {
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var input = document.getElementById('homeSearch') || document.getElementById('shInput');
    if (!input) return;
    e.preventDefault();
    var panel = document.getElementById('shSearch');
    if (panel && panel.hidden) {
      var btn = document.querySelector('[data-open-search]');
      if (btn) btn.click();
    }
    setTimeout(function () { input.focus(); }, 50);
  });
  var top = document.createElement('button');
  top.type = 'button';
  top.textContent = '↑ Top';
  top.setAttribute('aria-label', 'Back to top');
  top.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:999;padding:10px 14px;border-radius:999px;border:1px solid var(--border,#ccc);background:var(--card,#fff);color:var(--text,#111);cursor:pointer;display:none;box-shadow:0 2px 10px rgba(0,0,0,.18)';
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(top);
  window.addEventListener('scroll', function () {
    top.style.display = window.scrollY > 600 ? 'block' : 'none';
  }, { passive: true });
})();

/* Common: share this tool + text size toggle (session only, nothing stored). */
(function () {
  var box = document.querySelector('.box');
  if (!box) return;
  var row = document.createElement('div');
  row.className = 'row';
  row.style.marginTop = '10px';
  var share = document.createElement('button');
  share.type = 'button'; share.className = 'btn alt'; share.textContent = 'Share Tool';
  share.addEventListener('click', function () {
    var data = { title: document.title, text: document.title, url: location.href };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(function () {
        share.textContent = 'Link Copied';
        setTimeout(function () { share.textContent = 'Share Tool'; }, 2000);
      });
    }
  });
  var size = 100;
  var minus = document.createElement('button');
  minus.type = 'button'; minus.className = 'btn alt'; minus.textContent = 'A-';
  minus.setAttribute('aria-label', 'Smaller text');
  var plus = document.createElement('button');
  plus.type = 'button'; plus.className = 'btn alt'; plus.textContent = 'A+';
  plus.setAttribute('aria-label', 'Bigger text');
  function apply() { document.documentElement.style.fontSize = size + '%'; }
  minus.addEventListener('click', function () { size = Math.max(85, size - 10); apply(); });
  plus.addEventListener('click', function () { size = Math.min(140, size + 10); apply(); });
  row.appendChild(share); row.appendChild(minus); row.appendChild(plus);
  box.appendChild(row);
})();

/* Home: New tools section. Common: Ctrl+K search, Ctrl+S download result. */
(function () {
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      var input = document.getElementById('homeSearch') || document.getElementById('shInput');
      if (input) { e.preventDefault(); input.focus(); }
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      var btns = document.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        if (/^Download Result/.test(btns[i].textContent.trim())) { e.preventDefault(); btns[i].click(); break; }
      }
    }
  });
  var isHome = /(^|\/)index\.html$/.test(location.pathname) || /\/$/.test(location.pathname);
  if (!isHome || !window.SITE_DATA) return;
  var slugs = ['pomodoro-timer','stopwatch','slug-generator','word-frequency-counter','random-number-generator','tip-calculator','salary-hike-calculator','compound-interest-calculator','water-intake-calculator','loan-vs-sip-compare','html-entity-encoder','text-to-binary','binary-to-text','css-minifier','js-minifier'];
  var heads = document.querySelectorAll('h2');
  var browse = null;
  heads.forEach(function (h) { if (h.textContent.trim() === 'Browse categories') browse = h; });
  if (!browse) return;
  var h2 = document.createElement('h2');
  h2.textContent = 'New tools';
  var grid = document.createElement('div');
  grid.className = 'tool-grid';
  slugs.forEach(function (slug) {
    var tool = null;
    window.SITE_DATA.tools.forEach(function (t) { if (t[1] === 'tools/' + slug + '.html') tool = t; });
    if (!tool) return;
    var a = document.createElement('a');
    a.className = 'tool';
    a.href = tool[1];
    a.setAttribute('data-name', tool[0].toLowerCase());
    var tile = document.createElement('i');
    tile.className = 'tile'; tile.setAttribute('aria-hidden', 'true'); tile.textContent = tool[2] || '🧰';
    var span = document.createElement('span');
    var strong = document.createElement('strong'); strong.textContent = tool[0];
    var small = document.createElement('small'); small.textContent = tool[3];
    span.appendChild(strong); span.appendChild(small);
    a.appendChild(tile); a.appendChild(span);
    grid.appendChild(a);
  });
  if (!grid.children.length) return;
  browse.parentNode.insertBefore(h2, browse);
  browse.parentNode.insertBefore(grid, browse);
})();

/* Common: scroll progress, shortcut help (?), recently used (session only), random tool */
(function () {
  var bar = document.createElement('div');
  bar.id = 'scrollProgress';
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;width:0;background:var(--s-brand,#2563eb);z-index:2000;pointer-events:none';
  document.body.appendChild(bar);
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0) + '%';
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function typing(e) {
    var t = e.target;
    return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  }
  var modal = null;
  function closeModal() { if (modal) { modal.remove(); modal = null; } }
  function openModal() {
    closeModal();
    modal = document.createElement('div');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', 'Keyboard shortcuts');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:3000;display:grid;place-items:center;padding:16px';
    modal.innerHTML = '<div style="background:var(--s-card,#fff);color:var(--s-text,#111);border:1px solid var(--s-line,#ddd);border-radius:14px;padding:22px;max-width:420px;width:100%">' +
      '<h2 style="margin:0 0 14px;font-size:1.15rem">⌨️ Keyboard shortcuts</h2>' +
      '<p style="margin:8px 0"><kbd>/</kbd> or <kbd>Ctrl</kbd>+<kbd>K</kbd> — Search tools from anywhere</p>' +
      '<p style="margin:8px 0"><kbd>Enter</kbd> — Run / calculate the tool</p>' +
      '<p style="margin:8px 0"><kbd>Ctrl</kbd>+<kbd>S</kbd> — Download the result file</p>' +
      '<p style="margin:8px 0"><kbd>Ctrl</kbd>+<kbd>V</kbd> — Paste a copied file or image into the tool</p>' +
      '<p style="margin:8px 0"><kbd>?</kbd> — Open this shortcut help</p>' +
      '<p style="margin:8px 0"><kbd>Esc</kbd> — Close menu or this help</p>' +
      '<button type="button" class="btn" style="margin-top:14px">Close</button></div>';
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    modal.querySelector('button').onclick = closeModal;
    document.body.appendChild(modal);
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === '?' && !typing(e)) { e.preventDefault(); openModal(); }
    if (e.key === 'Escape') closeModal();
  });

  var isTool = /\/tools\/[^/]+\.html$/.test(location.pathname);
  try {
    if (isTool && window.SITE_DATA) {
      var slug = location.pathname.split('/').pop();
      var recent = JSON.parse(sessionStorage.getItem('ssdk-recent') || '[]');
      recent = recent.filter(function (s) { return s !== slug; });
      recent.unshift(slug);
      sessionStorage.setItem('ssdk-recent', JSON.stringify(recent.slice(0, 6)));
    }
  } catch (err) {}

  var hero = document.querySelector('.hero-s');
  if (hero && window.SITE_DATA) {
    try {
      var list = JSON.parse(sessionStorage.getItem('ssdk-recent') || '[]');
      var items = [];
      list.forEach(function (s) {
        window.SITE_DATA.tools.forEach(function (t) { if (t[1] === 'tools/' + s) items.push(t); });
      });
      if (items.length) {
        var heads = document.querySelectorAll('h2'), pop = null;
        heads.forEach(function (h) { if (h.textContent.trim() === 'Popular tools') pop = h; });
        if (pop) {
          var h2 = document.createElement('h2'); h2.textContent = 'Recently used';
          var grid = document.createElement('div'); grid.className = 'tool-grid';
          items.forEach(function (t) {
            var a = document.createElement('a');
            a.className = 'tool'; a.href = t[1];
            var tile = document.createElement('i');
            tile.className = 'tile'; tile.setAttribute('aria-hidden', 'true'); tile.textContent = t[2] || '🧰';
            var span = document.createElement('span');
            var strong = document.createElement('strong'); strong.textContent = t[0];
            var small = document.createElement('small'); small.textContent = t[3];
            span.appendChild(strong); span.appendChild(small);
            a.appendChild(tile); a.appendChild(span); grid.appendChild(a);
          });
          pop.parentNode.insertBefore(h2, pop);
          pop.parentNode.insertBefore(grid, pop);
        }
      }
    } catch (err) {}
  }
})();

/* Home + tool page improvements */
(function(){
  var D=window.SITE_DATA; if(!D||!D.tools) return;
  var path=location.pathname;
  var isHome=/\/(index\.html)?$/.test(path);
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  function rootPrefix(){return slug||/\/pages\/|\/[^\/]+-tools\//.test(path)?'../':''}
  function toolBySlug(s){return D.tools.filter(function(t){return t[1]==='tools/'+s+'.html'})[0]}
  function card(t,prefix){var a=document.createElement('a');a.className='tool';a.href=prefix+t[1];
    a.innerHTML='<i class="tile" aria-hidden="true"></i><span><strong></strong><small></small></span>';
    a.querySelector('.tile').textContent=t[2];a.querySelector('strong').textContent=t[0];a.querySelector('small').textContent=t[3];return a}
  /* category counts: real counts from data */
  document.querySelectorAll('.cat-card').forEach(function(c){
    var name=c.querySelector('strong');var cnt=c.querySelector('.count');if(!name||!cnt)return;
    var n=D.tools.filter(function(t){return t[3]===name.textContent.trim()}).length;
    if(n)cnt.textContent=n+' tools';});
  if(isHome){
    var main=document.querySelector('main');var hero=document.querySelector('.hero-s');
    /* Browse by need chips */
    if(hero&&!document.querySelector('.need-row')){
      var needs=[['🎓 Student','cgpa attendance percentage pomodoro'],['💼 Office','pdf invoice salary resume'],['🖼️ Photo','image photo compress resize'],['💰 Money','emi sip loan gst'],['🩺 Health','bmi hemoglobin blood'],['🛠️ Developer','json regex uuid base64']];
      var wrap=document.createElement('div');wrap.className='need-wrap';
      wrap.innerHTML='<p class="need-title">Browse by need</p><div class="need-row"></div><div class="tool-grid need-grid" hidden></div>';
      var row=wrap.querySelector('.need-row'),grid=wrap.querySelector('.need-grid');
      needs.forEach(function(nd){var b=document.createElement('button');b.type='button';b.textContent=nd[0];
        b.onclick=function(){row.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');
          grid.textContent='';grid.hidden=false;var words=nd[1].split(' '),seen={};
          D.tools.forEach(function(t){var hay=(t[0]+' '+t[3]).toLowerCase();
            if(words.some(function(w){return hay.indexOf(w)>-1})&&!seen[t[1]]&&grid.children.length<8){seen[t[1]]=1;grid.appendChild(card(t,''))}});
          grid.scrollIntoView({behavior:'smooth',block:'nearest'})};
        row.appendChild(b)});
      hero.after(wrap);}
    /* Bookmarked tools (session only) */
    try{var bm=JSON.parse(sessionStorage.getItem('ssdk-bookmarks')||'[]');
      if(bm.length&&main){var sec=document.createElement('div');
        sec.innerHTML='<h2>⭐ Bookmarked tools</h2><p class="sec-sub">Tools you bookmarked in this visit.</p><div class="tool-grid"></div>';
        var g=sec.querySelector('.tool-grid');
        bm.forEach(function(s){var t=toolBySlug(s);if(t)g.appendChild(card(t,''))});
        if(g.children.length){var pop=[].filter.call(main.querySelectorAll('h2'),function(h){return h.textContent.indexOf('Popular tools')>-1})[0];
          if(pop)main.insertBefore(sec,pop);else main.appendChild(sec)}}}catch(e){}
    /* FAQ */
    if(main&&!document.querySelector('.home-faq')){
      var faq=document.createElement('div');faq.className='home-faq';
      var qs=[['Are all tools really free?','Yes. Every tool is free to use, with no login, no sign-up and no payment.'],
      ['Are my files uploaded anywhere?','No. Tools run inside your browser, so your files, photos and values stay on your device.'],
      ['Do I need to install anything?','No. Open a tool in your browser and use it. It works on phone, tablet and computer.'],
      ['Can I use medical tools for diagnosis?','No. Medical tools are for education only and do not replace a doctor. If a result is outside the range, contact a doctor.'],
      ['How do I find a tool quickly?','Use the search box at the top, browse by category, or open All Tools A–Z from the menu.']];
      faq.innerHTML='<h2>Common questions</h2><p class="sec-sub">Quick answers before you start.</p>';
      qs.forEach(function(q){var d=document.createElement('details');d.className='faq-item';
        var s=document.createElement('summary');s.textContent=q[0];
        var p=document.createElement('p');p.textContent=q[1];d.appendChild(s);d.appendChild(p);faq.appendChild(d)});
      main.appendChild(faq);}
  }
  if(slug){
    var me=toolBySlug(slug);
    /* breadcrumb */
    var oldCrumb=document.querySelector('.crumb');
    if(me&&oldCrumb&&oldCrumb.textContent.indexOf(me[0])===-1){
      oldCrumb.appendChild(document.createTextNode(' › '+me[0]));}
    if(me&&!oldCrumb){
      var cat=D.cats.filter(function(c){return c[0]===me[3]})[0];
      var cr=document.createElement('p');cr.className='crumb';
      cr.innerHTML='<a href="../index.html">Home</a> › '+(cat?'<a href="../'+cat[1]+'/index.html"></a> › ':'')+'<span></span>';
      if(cat)cr.querySelectorAll('a')[1].textContent=me[3];
      cr.querySelector('span').textContent=me[0];
      var h1=document.querySelector('h1');if(h1)h1.before(cr);}
    /* bookmark button */
    var box=document.querySelector('.box');
    if(box&&!document.getElementById('bookmarkBtn')){
      var bb=document.createElement('button');bb.type='button';bb.id='bookmarkBtn';bb.className='btn ghost bookmark-btn';
      function bmList(){try{return JSON.parse(sessionStorage.getItem('ssdk-bookmarks')||'[]')}catch(e){return[]}}
      function bmLabel(){bb.textContent=bmList().indexOf(slug)>-1?'⭐ Bookmarked':'☆ Bookmark tool'}
      bmLabel();
      bb.onclick=function(){var l=bmList(),i=l.indexOf(slug);
        if(i>-1)l.splice(i,1);else l.unshift(slug);
        try{sessionStorage.setItem('ssdk-bookmarks',JSON.stringify(l.slice(0,12)))}catch(e){}
        bmLabel()};
      box.before(bb);}
    /* related tools if page has none */
    if(me&&!document.querySelector('.related-tools')){
      var rel=D.tools.filter(function(t){return t[3]===me[3]&&t[1]!=='tools/'+slug+'.html'}).slice(0,6);
      if(rel.length){var sec2=document.createElement('div');sec2.className='related-tools';
        sec2.innerHTML='<h2>Related tools</h2><div class="tool-grid"></div>';
        var g2=sec2.querySelector('.tool-grid');rel.forEach(function(t){g2.appendChild(card(t,'../'))});
        var main2=document.querySelector('main');if(main2)main2.appendChild(sec2)}}
    /* result highlight after Run */
    var out=document.getElementById('out'),go=document.getElementById('go');
    if(out&&go){var armed=false;
      go.addEventListener('click',function(){armed=true;setTimeout(function(){armed=false},4000)});
      new MutationObserver(function(){if(!armed||!out.textContent.trim())return;armed=false;
        out.classList.remove('result-flash');void out.offsetWidth;out.classList.add('result-flash');
        out.scrollIntoView({behavior:'smooth',block:'nearest'})}).observe(out,{childList:true,subtree:true,characterData:true});}
  }
  /* keyboard navigation in search results */
  [['homeSearch','homeResults'],['shInput','shResults']].forEach(function(pair){
    var inp=document.getElementById(pair[0]),box2=document.getElementById(pair[1]);if(!inp||!box2)return;
    inp.addEventListener('keydown',function(e){
      if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'&&e.key!=='Enter')return;
      var links=[].slice.call(box2.querySelectorAll('a'));if(!links.length)return;
      var cur=links.findIndex(function(a){return a.classList.contains('search-active')});
      if(e.key==='Enter'){if(cur>-1){e.preventDefault();location.href=links[cur].href}return}
      e.preventDefault();
      cur=e.key==='ArrowDown'?Math.min(cur+1,links.length-1):Math.max(cur-1,0);
      links.forEach(function(a,i){a.classList.toggle('search-active',i===cur)});
      links[cur].scrollIntoView({block:'nearest'});});});
})();

/* PWA, accessibility, tool actions, tool of the day */
(function(){
  var path=location.pathname;
  var isHome=/\/(index\.html)?$/.test(path);
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  var prefix=(slug||/\/pages\/|\/[^\/]+-tools\//.test(path))?'../':'';
  /* skip link */
  var main=document.querySelector('main');
  if(main&&!document.querySelector('.skip-link')){
    if(!main.id)main.id='mainContent';
    var sk=document.createElement('a');sk.className='skip-link';sk.href='#'+main.id;sk.textContent='Skip to content';
    document.body.prepend(sk);}
  /* manifest + service worker (offline) */
  if(!document.querySelector('link[rel="manifest"]')){
    var mf=document.createElement('link');mf.rel='manifest';mf.href=prefix+'manifest.webmanifest';document.head.appendChild(mf);}
  if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){
    navigator.serviceWorker.register(prefix+'sw.js').catch(function(){});}
  /* install prompt */
  var deferred=null;
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();deferred=e;
    if(isHome&&!document.getElementById('installBtn')){
      var b=document.createElement('button');b.type='button';b.id='installBtn';b.className='btn';
      b.textContent='📲 Install SSDK Tools app';
      b.onclick=function(){if(deferred){deferred.prompt();deferred=null;b.remove()}};
      var hero=document.querySelector('.hero-s');if(hero)hero.appendChild(b);}});
  var D=window.SITE_DATA;
  if(isHome&&D&&D.tools&&main){
    /* tool of the day: same for everyone on a given date */
    if(!document.querySelector('.totd')){
      var now=new Date(),seed=now.getFullYear()*372+(now.getMonth()+1)*31+now.getDate();
      var t=D.tools[seed%D.tools.length];
      var sec=document.createElement('div');sec.className='totd';
      sec.innerHTML='<p class="need-title">🌟 Tool of the day</p><div class="tool-grid"></div>';
      var a=document.createElement('a');a.className='tool';a.href=t[1];
      a.innerHTML='<i class="tile" aria-hidden="true"></i><span><strong></strong><small></small></span>';
      a.querySelector('.tile').textContent=t[2];a.querySelector('strong').textContent=t[0];
      a.querySelector('small').textContent=t[3]+' · Try it today';
      sec.querySelector('.tool-grid').appendChild(a);
      var pop=[].filter.call(main.querySelectorAll('h2'),function(h){return h.textContent.indexOf('Popular tools')>-1})[0];
      if(pop)main.insertBefore(sec,pop);else main.appendChild(sec);}
    /* clear buttons for recent/bookmarked */
    [['Recently used','ssdk-recent'],['Bookmarked tools','ssdk-bookmarks']].forEach(function(pair){
      var h=[].filter.call(main.querySelectorAll('h2'),function(x){return x.textContent.indexOf(pair[0])>-1})[0];
      if(h&&!h.querySelector('.clear-sec')){
        var c=document.createElement('button');c.type='button';c.className='clear-sec';c.textContent='Clear';
        c.onclick=function(){try{sessionStorage.removeItem(pair[1])}catch(e){}
          var wrap=h.parentElement;if(wrap&&wrap!==main)wrap.remove();else{h.remove()}};
        h.appendChild(c);}});
    /* popular suggestions when search focused and empty */
    var inp=document.getElementById('homeSearch'),res=document.getElementById('homeResults');
    if(inp&&res){
      inp.addEventListener('focus',function(){
        if(inp.value.trim()||res.children.length)return;
        var popNames=['QR Code Generator','Merge PDF','EMI Calculator','Image Compressor','Password Generator','BMI Calculator'];
        res.innerHTML='<p style="color:var(--s-muted);margin:8px 0">Popular right now:</p>';
        popNames.forEach(function(n){
          var t=D.tools.filter(function(x){return x[0]===n})[0];if(!t)return;
          var a=document.createElement('a');a.href=t[1];a.textContent=t[2]+' '+t[0]+'  ·  '+t[3];res.appendChild(a);});});
      inp.addEventListener('input',function(){if(!inp.value.trim())res.textContent=''});}
  }
  if(slug){
    var box=document.querySelector('.box');
    if(box&&!document.querySelector('.tool-actions')){
      var row=document.createElement('div');row.className='tool-actions';
      function mkBtn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;row.appendChild(b);return b}
      mkBtn('🔊 Read result',function(){
        var out=document.getElementById('out');
        var text=out?out.innerText.trim():'';
        if(!text){alert('Run the tool first, then tap Read result.');return}
        if(!('speechSynthesis' in window)){alert('Your browser cannot read aloud.');return}
        speechSynthesis.cancel();
        var u=new SpeechSynthesisUtterance(text.slice(0,600));u.lang='en-IN';speechSynthesis.speak(u);});
      var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(SR)mkBtn('🎤 Voice input',function(){
        var target=box.querySelector('textarea')||box.querySelector('input[type="text"],input:not([type])');
        if(!target){alert('This tool has no text box for voice input.');return}
        var rec=new SR();rec.lang='en-IN';rec.interimResults=false;
        rec.onresult=function(e){var said=e.results[0][0].transcript;
          target.value=(target.value?target.value+' ':'')+said;
          target.dispatchEvent(new Event('input',{bubbles:true}))};
        rec.onerror=function(){alert('Voice input could not hear you. Please try again.')};
        rec.start();});
      mkBtn('⛶ Fullscreen',function(){
        if(document.fullscreenElement)document.exitFullscreen();
        else if(box.requestFullscreen)box.requestFullscreen().catch(function(){});});
      mkBtn('📱 QR for this tool',function(){
        var old=document.querySelector('.qr-link-box');if(old){old.remove();return}
        function draw(){
          var M=makeQR(location.href,'M'),n=M.length,m=2,W=n+2*m,scale=Math.floor(200/W)||4;
          var wrap=document.createElement('div');wrap.className='qr-link-box';
          var cv=document.createElement('canvas');cv.width=cv.height=W*scale;
          var ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle='#111';
          for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(M[y][x])ctx.fillRect((x+m)*scale,(y+m)*scale,scale,scale);
          var p=document.createElement('p');p.textContent='Scan to open this tool on your phone';
          wrap.appendChild(cv);wrap.appendChild(p);row.after(wrap);}
        if(window.makeQR)draw();
        else{var s=document.createElement('script');s.src=prefix+'assets/js/qr.js';s.onload=draw;
          s.onerror=function(){alert('QR could not load.');};document.head.appendChild(s)}});
      box.before(row);}
  }
})();

/* Sample, undo clear, WhatsApp share, result image, A-Z, stats */
(function(){
  var path=location.pathname,isHome=/\/(index\.html)?$/.test(path);
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  var D=window.SITE_DATA,main=document.querySelector('main');
  if(isHome&&D&&main&&!document.querySelector('.stats-strip')){
    var strip=document.createElement('div');strip.className='stats-strip';
    strip.innerHTML='<span>🧰 '+D.tools.length+' free tools</span><span>🗂️ '+D.cats.length+' categories</span><span>✅ 100% free</span><span>🔒 No upload</span>';
    var hero=document.querySelector('.hero-s');if(hero)hero.after(strip);
    var az=document.createElement('div');
    az.innerHTML='<h2>Find tools A to Z</h2><div class="az-row"></div><div class="tool-grid" id="azGrid"></div>';
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function(L){
      var b=document.createElement('button');b.type='button';b.textContent=L;
      b.onclick=function(){
        var grid=document.getElementById('azGrid');grid.textContent='';
        var hits=D.tools.filter(function(t){return t[0].toUpperCase().indexOf(L)===0});
        if(!hits.length){grid.innerHTML='<p>No tools start with '+L+' yet.</p>';return}
        hits.slice(0,24).forEach(function(t){
          var a=document.createElement('a');a.className='tool';a.href=t[1];
          a.innerHTML='<i class="tile" aria-hidden="true"></i><span><strong></strong><small></small></span>';
          a.querySelector('.tile').textContent=t[2];a.querySelector('strong').textContent=t[0];
          a.querySelector('small').textContent=t[3];grid.appendChild(a);});};
      az.querySelector('.az-row').appendChild(b);});
    var faq=[].filter.call(main.querySelectorAll('h2'),function(h){return h.textContent.indexOf('Common questions')>-1})[0];
    if(faq)faq.before(az);else main.appendChild(az);
  }
  if(!slug)return;
  var box=document.querySelector('.box');if(!box)return;
  var row=document.querySelector('.tool-actions');
  if(!row){row=document.createElement('div');row.className='tool-actions';box.before(row)}
  function mk(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;row.appendChild(b);return b}
  function fields(){return [].slice.call(box.querySelectorAll('input,textarea,select')).filter(function(f){return f.type!=='file'&&f.type!=='hidden'&&f.type!=='checkbox'&&f.type!=='radio'})}
  mk('🧪 Try sample',function(){
    var filled=0;
    fields().forEach(function(f){
      var hint=((f.id||'')+' '+(f.name||'')+' '+(f.placeholder||'')).toLowerCase();
      var labEl=(f.id&&box.querySelector('label[for="'+f.id+'"]'))||f.closest('label');var lab=labEl?labEl.textContent.toLowerCase():'';
      var key=hint+' '+lab;
      if(f.tagName==='SELECT'){if(f.options.length>1){f.selectedIndex=1;filled++}}
      else if(f.type==='date'){f.value='2000-01-15';filled++}
      else if(f.type==='color'){f.value='#2563eb';filled++}
      else if(f.type==='number'||f.inputMode==='decimal'){
        var v=100;
        if(/optional/.test(key))v=0;else if(/age/.test(key))v=30;else if(/height|cm/.test(key))v=170;else if(/weight|kg/.test(key))v=70;
        else if(/rate|interest|percent|%/.test(key))v=9;else if(/month/.test(key))v=60;else if(/year|term|tenure/.test(key))v=5;
        else if(/loan|amount|principal|salary|price|bill/.test(key))v=100000;
        f.value=v;filled++;}
      else if(f.tagName==='TEXTAREA'){f.value='SSDK Tools Hub makes free tools that run in your browser. No login, no upload, just open a tool and finish your work.';filled++}
      else if(f.type==='email'){f.value='you@example.com';filled++}
      else if(f.type==='url'||/url|link/.test(key)){f.value='https://ssdk-tools-hub.pages.dev/';filled++}
      else if(/name/.test(key)){f.value='Swarnava';filled++}
      else if(f.type==='text'||!f.type){f.value='SSDK Tools';filled++}
      f.dispatchEvent(new Event('input',{bubbles:true}));
      f.dispatchEvent(new Event('change',{bubbles:true}));});
    if(!filled)alert('This tool has no sample to fill. Add your file or values to start.');});
  /* undo clear: snapshot before any Clear button empties fields */
  var snapshot=null;
  document.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('button'):null;
    if(b&&/clear/i.test(b.textContent)&&box.contains(b)){
      snapshot=fields().map(function(f){return {f:f,v:f.value}});}},true);
  mk('↩️ Undo clear',function(){
    if(!snapshot||!snapshot.some(function(s){return s.v})){alert('Nothing to undo yet.');return}
    snapshot.forEach(function(s){s.f.value=s.v;
      s.f.dispatchEvent(new Event('input',{bubbles:true}));
      s.f.dispatchEvent(new Event('change',{bubbles:true}));});});
  function resultText(){var o=document.getElementById('out');return o?o.innerText.trim():''}
  mk('💬 WhatsApp result',function(){
    var t=resultText();
    if(!t){alert('Run the tool first, then share the result.');return}
    var title=document.title.replace(/\s*[-|].*$/,'');
    window.open('https://wa.me/?text='+encodeURIComponent(title+' result:\n'+t.slice(0,800)+'\n'+location.href),'_blank','noopener');});
  mk('🖼️ Result image',function(){
    var t=resultText();
    if(!t){alert('Run the tool first, then save the result image.');return}
    var lines=[];t.split('\n').forEach(function(l){
      while(l.length>46){lines.push(l.slice(0,46));l=l.slice(46)}lines.push(l)});
    lines=lines.slice(0,22);
    var cv=document.createElement('canvas');cv.width=900;cv.height=170+lines.length*40;
    var c=cv.getContext('2d');
    c.fillStyle='#ffffff';c.fillRect(0,0,cv.width,cv.height);
    c.fillStyle='#2563eb';c.fillRect(0,0,cv.width,86);
    c.fillStyle='#ffffff';c.font='bold 34px system-ui,sans-serif';
    c.fillText(document.title.replace(/\s*[-|].*$/,'').slice(0,40),36,55);
    c.fillStyle='#111827';c.font='27px system-ui,sans-serif';
    lines.forEach(function(l,i){c.fillText(l,36,140+i*40)});
    c.fillStyle='#64748b';c.font='22px system-ui,sans-serif';
    c.fillText('SSDK Tools Hub · ssdk-tools-hub.pages.dev',36,cv.height-28);
    var a=document.createElement('a');a.download=slug+'-result.png';a.href=cv.toDataURL('image/png');a.click();});
})();

/* Category cards in tool-card style */
(function(){
  if(!/\/(index\.html)?$/.test(location.pathname))return;
  document.querySelectorAll('.cat-card').forEach(function(card){
    if(card.dataset.cardStyle)return;card.dataset.cardStyle='1';
    var tile=card.querySelector('.tile');
    var title=card.querySelector('strong');
    var list=card.querySelector('.list');
    var count=card.querySelector('.count');
    if(!tile||!title)return;
    var wrap=document.createElement('span');
    var strong=document.createElement('strong');strong.textContent=title.textContent;
    var small=document.createElement('small');
    small.textContent=(list?list.textContent:'')+(count?' · '+count.textContent:'');
    wrap.appendChild(strong);wrap.appendChild(small);
    card.textContent='';card.appendChild(tile);card.appendChild(wrap);
    card.classList.add('tool');
  });
})();

/* Share + Why sections at the very end of home */
(function(){
  if(!/\/(index\.html)?$/.test(location.pathname))return;
  var main=document.querySelector('main');if(!main)return;
  function moveSection(title){
    var h=[].filter.call(main.querySelectorAll('h2'),function(x){return x.textContent.trim()===title})[0];
    if(!h)return;
    var nodes=[h],n=h.nextElementSibling;
    while(n&&n.tagName!=='H2'){nodes.push(n);n=n.nextElementSibling}
    nodes.forEach(function(node){main.appendChild(node)});}
  moveSection('Share with friends');
  moveSection('Why SSDK Tools Hub?');
})();

/* Advertisement slots (Adsterra / Monetag code goes in ad-config.js) */
(function(){
  var preview=/[?&]ads=preview/.test(location.search);
  function loadConfig(cb){
    if(window.SSDK_ADS){cb();return}
    var s=document.createElement('script');
    s.src=(/\/tools\/|\/pages\/|\/[^\/]+-tools\//.test(location.pathname)?'../':'')+'assets/js/ad-config.js';
    s.onload=cb;s.onerror=cb;document.head.appendChild(s);}
  loadConfig(function(){
    var ads=window.SSDK_ADS||{};
    if(!ads.enabled&&!preview)return;
    var main=document.querySelector('main');if(!main)return;
    function makeSlot(name){
      var code=ads[name]||'';
      if(!code&&!preview)return null;
      var slot=document.createElement('div');slot.className='ad-slot';slot.dataset.ad=name;
      slot.innerHTML='<span class="ad-label">Advertisement</span><div class="ad-box"></div>';
      var box=slot.querySelector('.ad-box');
      if(code){box.innerHTML=code;
        box.querySelectorAll('script').forEach(function(old){
          var ns=document.createElement('script');
          if(old.src)ns.src=old.src;else ns.textContent=old.textContent;
          old.replaceWith(ns);});}
      else box.textContent='Ad slot ('+name+') \u2014 paste Adsterra / Monetag code in ad-config.js';
      return slot;}
    function place(name,anchor,before){
      var slot=makeSlot(name);if(!slot||!anchor)return;
      if(before)anchor.before(slot);else anchor.after(slot);}
    function h2(text){return [].filter.call(main.querySelectorAll('h2'),function(x){return x.textContent.trim()===text})[0]}
    var path=location.pathname;
    if(path==='/'||path==='/index.html'){
      place('home_top',document.querySelector('.stats-strip'));
      place('home',h2('New tools'),true);
      place('home_bottom',h2('Share with friends'),true);
    }else if(/\/tools\//.test(path)){
      place('tool_top',document.querySelector('.tool-actions'),true);
      place('tool',document.querySelector('.box'));
      var rel=h2('Related tools');
      if(rel){var grid=rel.nextElementSibling;place('tool_bottom',grid||rel);}
      else place('tool_bottom',main.lastElementChild);
    }else if(/pages\/all-tools\.html$/.test(path)){
      place('all_tools',document.getElementById('allSearch')||main.querySelector('input'));
    }else if(/\/[^\/]+-tools\//.test(path)){
      place('category_top',main.querySelector('h1'));
      place('category',main.querySelector('.tool-grid'));
    }else if(/\/pages\//.test(path)){
      var slot=makeSlot('page');if(slot)main.appendChild(slot);
    }
  });
})();
