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
  var slugs = ['cricket-run-rate-calculator','gold-price-calculator','petrol-cost-calculator','exam-grade-calculator','work-hours-calculator','hashtag-counter','bio-character-counter','username-generator','color-shade-generator','gradient-text-generator','password-memorable-generator','pin-generator','screen-resolution-checker','browser-info-checker','ip-address-format-checker'];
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
    var h=[].filter.call(main.querySelectorAll('h2'),function(x){return x.textContent.trim().indexOf(title)===0})[0];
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
      var code=ads[name]||ads.common||'';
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
    function h2(text){return [].filter.call(main.querySelectorAll('h2'),function(x){return x.textContent.trim().indexOf(text)===0})[0]}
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

/* Tools list + category selection on home */
(function(){
  if(location.pathname!=='/'&&location.pathname!=='/index.html')return;
  var D=window.SITE_DATA,main=document.querySelector('main');
  if(!D||!main||document.getElementById('toolsListSec'))return;
  var sec=document.createElement('section');sec.id='toolsListSec';
  sec.innerHTML='<h2>Tools list</h2><p class="sec-sub">Pick a category to see its tools as a list.</p>'+
    '<div class="cat-select" id="catSelect"></div>'+
    '<div class="list-tools-bar"><label>Sort <select id="listSort"><option value="az">Name A to Z</option><option value="za">Name Z to A</option></select></label>'+
    '<span id="listCount" style="color:var(--s-muted);font-weight:700"></span></div>'+
    '<div class="tools-list" id="toolsList"></div>'+
    '<button type="button" class="load-more" id="listMore">Show more tools</button>';
  var faq=[].filter.call(main.querySelectorAll('h2'),function(h){return h.textContent.trim().indexOf('Common questions')===0})[0];
  if(faq)faq.before(sec);else main.appendChild(sec);
  var current='All',shown=20;
  var chips=document.getElementById('catSelect');
  ['All'].concat(D.cats.map(function(c){return c[0]})).forEach(function(name){
    var b=document.createElement('button');b.type='button';b.textContent=name;
    if(name==='All')b.className='on';
    b.onclick=function(){current=name;shown=20;
      chips.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
      render();};
    chips.appendChild(b);});
  function render(){
    var sort=document.getElementById('listSort').value;
    var tools=D.tools.filter(function(t){return current==='All'||t[3]===current}).slice();
    tools.sort(function(a,b){return sort==='az'?a[0].localeCompare(b[0]):b[0].localeCompare(a[0])});
    document.getElementById('listCount').textContent=tools.length+' tools'+(current==='All'?'':' in '+current);
    var list=document.getElementById('toolsList');list.textContent='';
    tools.slice(0,shown).forEach(function(t){
      var a=document.createElement('a');a.href=t[1];
      a.innerHTML='<i class="tile" aria-hidden="true"></i><strong></strong><span class="search-cat"></span><span aria-hidden="true">›</span>';
      a.querySelector('.tile').textContent=t[2];
      a.querySelector('strong').textContent=t[0];
      a.querySelector('.search-cat').textContent=t[3];
      list.appendChild(a);});
    document.getElementById('listMore').style.display=shown<tools.length?'block':'none';}
  document.getElementById('listSort').onchange=render;
  document.getElementById('listMore').onclick=function(){shown+=20;render()};
  render();
})();

/* More home features: list search, favourites filter, grid/list toggle */
(function(){
  if(location.pathname!=='/'&&location.pathname!=='/index.html')return;
  var D=window.SITE_DATA,main=document.querySelector('main');if(!D||!main)return;
  var bar=document.querySelector('#toolsListSec .list-tools-bar');
  if(bar&&!document.getElementById('listSearch')){
    var inp=document.createElement('input');inp.id='listSearch';inp.type='search';
    inp.placeholder='🔍 Filter this list...';inp.setAttribute('aria-label','Filter tools list');
    inp.style.cssText='border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:9px 16px;font-weight:700;min-width:180px';
    bar.prepend(inp);
    inp.addEventListener('input',function(){
      var q=inp.value.trim().toLowerCase();
      document.querySelectorAll('#toolsList a').forEach(function(a){
        a.style.display=!q||a.textContent.toLowerCase().indexOf(q)>-1?'':'none';});});
    var fav=document.createElement('button');fav.type='button';fav.textContent='⭐ Bookmarked only';
    fav.style.cssText='border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:9px 15px;font-weight:800;cursor:pointer';
    var favOn=false;
    fav.onclick=function(){
      favOn=!favOn;fav.style.background=favOn?'var(--s-brand,#2563eb)':'';
      fav.style.color=favOn?'#fff':'';
      var marks=[];try{marks=JSON.parse(sessionStorage.getItem('ssdk-bookmarks')||'[]')}catch(e){}
      document.querySelectorAll('#toolsList a').forEach(function(a){
        var slug=(a.getAttribute('href')||'').replace('tools/','').replace('.html','');
        a.style.display=!favOn||marks.indexOf(slug)>-1?'':'none';});
      if(favOn&&!marks.length)alert('No bookmarked tools yet. Open a tool and tap Bookmark tool.');};
    bar.appendChild(fav);
  }
  /* grid / list toggle for Popular tools */
  var pop=[].filter.call(main.querySelectorAll('h2'),function(h){return h.textContent.trim().indexOf('Popular tools')===0})[0];
  if(pop&&!document.getElementById('viewToggle')){
    var grid=pop.parentElement.querySelector('.tool-grid')||main.querySelector('.tool-grid');
    var btn=document.createElement('button');btn.type='button';btn.id='viewToggle';
    btn.textContent='☰ List view';
    btn.style.cssText='margin-left:12px;border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:7px 14px;font-weight:800;cursor:pointer;font-size:.85rem;vertical-align:middle';
    var listMode=false;
    btn.onclick=function(){
      listMode=!listMode;
      if(grid)grid.style.gridTemplateColumns=listMode?'1fr':'';
      btn.textContent=listMode?'▦ Grid view':'☰ List view';};
    pop.appendChild(btn);
  }
  /* animated counters in stats strip */
  document.querySelectorAll('.stats-strip span').forEach(function(span){
    var m=span.textContent.match(/(\d+)/);if(!m)return;
    var target=+m[1],start=0,step=Math.max(1,Math.round(target/40));
    var iv=setInterval(function(){
      start+=step;if(start>=target){start=target;clearInterval(iv)}
      span.textContent=span.textContent.replace(/\d+/,start);},30);});
})();

/* More features round: greeting, voice search, prev/next tool */
(function(){
  var path=location.pathname;
  if(path==='/'||path==='/index.html'){
    var hero=document.querySelector('.hero-s h1');
    if(hero&&!document.getElementById('greetLine')){
      var h=new Date().getHours();
      var g=h<12?'Good morning':(h<17?'Good afternoon':'Good evening');
      var p=document.createElement('p');p.id='greetLine';
      p.textContent='👋 '+g+'! What do you want to do today?';
      p.style.cssText='font-weight:800;color:var(--s-brand,#2563eb);margin:0 0 4px';
      hero.before(p);}
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    var search=document.getElementById('homeSearch');
    if(SR&&search&&!document.getElementById('voiceSearchBtn')){
      var vb=document.createElement('button');vb.type='button';vb.id='voiceSearchBtn';
      vb.textContent='🎤 Voice search';
      vb.style.cssText='margin:10px auto 0;display:block;border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:9px 18px;font-weight:800;cursor:pointer';
      vb.onclick=function(){
        var rec=new SR();rec.lang='en-IN';
        rec.onresult=function(e){
          search.value=e.results[0][0].transcript;
          search.dispatchEvent(new Event('input',{bubbles:true}));search.focus();};
        rec.onerror=function(){alert('Voice search could not hear you.');};
        rec.start();};
      search.after(vb);}
  }
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  var D=window.SITE_DATA;
  if(slug&&D&&!document.getElementById('prevNext')){
    var idx=D.tools.findIndex(function(t){return t[1]==='tools/'+slug+'.html'});
    if(idx>-1){
      var nav=document.createElement('div');nav.id='prevNext';
      nav.style.cssText='display:flex;justify-content:space-between;gap:12px;margin:30px auto;max-width:760px;flex-wrap:wrap';
      function link(t,label){
        if(!t)return document.createElement('span');
        var a=document.createElement('a');a.href='../'+t[1];
        a.textContent=label+' '+t[2]+' '+t[0];
        a.style.cssText='border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);text-decoration:none;border-radius:999px;padding:10px 16px;font-weight:800';
        return a;}
      nav.appendChild(link(D.tools[idx-1],'← Previous:'));
      nav.appendChild(link(D.tools[idx+1],'Next:'));
      var main=document.querySelector('main');if(main)main.appendChild(nav);}
  }
})();

/* More features: date line, surprise tool, jump chips */
(function(){
  if(location.pathname!=='/'&&location.pathname!=='/index.html')return;
  var D=window.SITE_DATA,main=document.querySelector('main');if(!main)return;
  var greet=document.getElementById('greetLine');
  if(greet&&!document.getElementById('dateLine')){
    var d=document.createElement('p');d.id='dateLine';
    d.textContent='📅 '+new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    d.style.cssText='color:var(--s-muted);font-weight:700;margin:0 0 8px';
    greet.after(d);}
  var bar=document.querySelector('#toolsListSec .list-tools-bar');
  if(bar&&D&&!document.getElementById('surpriseBtn')){
    var b=document.createElement('button');b.type='button';b.id='surpriseBtn';
    b.textContent='🎲 Surprise tool';
    b.style.cssText='border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:9px 15px;font-weight:800;cursor:pointer';
    b.onclick=function(){
      var t=D.tools[Math.floor(Math.random()*D.tools.length)];
      location.href=t[1];};
    bar.appendChild(b);}
  var hero=document.querySelector('.hero-s');
  if(hero&&!document.getElementById('jumpChips')){
    var row=document.createElement('div');row.id='jumpChips';
    row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:16px';
    [['🧰 Tools list','#toolsListSec'],['🗂️ Categories','cat'],['🔤 A to Z','az'],['❓ FAQ','faq']].forEach(function(pair){
      var a=document.createElement('a');a.textContent=pair[0];a.href='#';
      a.style.cssText='border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);text-decoration:none;border-radius:999px;padding:8px 14px;font-weight:800;font-size:.9rem';
      a.onclick=function(e){e.preventDefault();
        var target=null;
        if(pair[1]==='#toolsListSec')target=document.getElementById('toolsListSec');
        else{
          var names={cat:'Browse categories',az:'Find tools A to Z',faq:'Common questions'};
          target=[].filter.call(main.querySelectorAll('h2'),function(h){return h.textContent.trim().indexOf(names[pair[1]])===0})[0];}
        if(target)target.scrollIntoView({behavior:'smooth'});};
      row.appendChild(a);});
    hero.appendChild(row);}
})();

/* More features: search history, tool feedback, toast */
(function(){
  var path=location.pathname;
  window.ssdkToast=function(text){
    var t=document.createElement('div');t.textContent=text;
    t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111827;color:#fff;padding:12px 20px;border-radius:999px;font-weight:800;z-index:999;box-shadow:0 10px 30px rgba(0,0,0,.3)';
    document.body.appendChild(t);setTimeout(function(){t.remove()},2200);};
  if(path==='/'||path==='/index.html'){
    var search=document.getElementById('homeSearch');
    if(search){
      var hist=[];try{hist=JSON.parse(sessionStorage.getItem('ssdk-searches')||'[]')}catch(e){}
      if(hist.length&&!document.getElementById('searchHist')){
        var row=document.createElement('div');row.id='searchHist';
        row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px;align-items:center';
        var lab=document.createElement('span');lab.textContent='Recent searches:';lab.style.cssText='color:var(--s-muted);font-weight:700;font-size:.9rem';
        row.appendChild(lab);
        hist.slice(0,5).forEach(function(q){
          var b=document.createElement('button');b.type='button';b.textContent='🕘 '+q;
          b.style.cssText='border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:7px 13px;font-weight:700;cursor:pointer';
          b.onclick=function(){search.value=q;search.dispatchEvent(new Event('input',{bubbles:true}));search.focus();};
          row.appendChild(b);});
        search.after(row);}
      search.addEventListener('keydown',function(e){
        if(e.key!=='Enter')return;
        var q=search.value.trim();if(!q)return;
        hist=[q].concat(hist.filter(function(x){return x!==q})).slice(0,5);
        try{sessionStorage.setItem('ssdk-searches',JSON.stringify(hist))}catch(err){}});}
  }
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(slug&&!document.getElementById('toolFeedback')){
    var main=document.querySelector('main');if(!main)return;
    var fb=document.createElement('div');fb.id='toolFeedback';
    fb.style.cssText='text-align:center;margin:26px auto;max-width:760px';
    fb.innerHTML='<p style="font-weight:800">Was this tool helpful?</p>';
    [['👍 Yes','Thanks for your feedback!'],['👎 No','Sorry! Tell us on the Contact page.']].forEach(function(pair){
      var b=document.createElement('button');b.type='button';b.textContent=pair[0];
      b.style.cssText='margin:0 6px;border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:10px 20px;font-weight:800;cursor:pointer';
      b.onclick=function(){
        try{sessionStorage.setItem('ssdk-feedback-'+slug,pair[0])}catch(e){}
        fb.innerHTML='<p style="font-weight:800">'+pair[1]+'</p>';
        window.ssdkToast(pair[1]);};
      fb.appendChild(b);});
    var prevNext=document.getElementById('prevNext');
    if(prevNext)prevNext.before(fb);else main.appendChild(fb);
  }
})();

/* More features: offline indicator, lazy images */
(function(){
  function netToast(){
    if(window.ssdkToast)window.ssdkToast(navigator.onLine?'✅ Back online':'📴 You are offline — tools still work');}
  window.addEventListener('online',netToast);
  window.addEventListener('offline',netToast);
  document.querySelectorAll('img:not([loading])').forEach(function(img){img.loading='lazy';img.decoding='async';});
})();

/* Home + tool features: FAQ search, sticky actions, result history */
(function(){
  var path=location.pathname,main=document.querySelector('main');if(!main)return;
  if(path==='/'||path==='/index.html'){
    var faqH=[].filter.call(main.querySelectorAll('h2'),function(h){return h.textContent.trim().indexOf('Common questions')===0})[0];
    if(faqH&&!document.getElementById('faqSearch')){
      var inp=document.createElement('input');inp.id='faqSearch';inp.type='search';
      inp.placeholder='🔍 Search questions...';inp.setAttribute('aria-label','Search questions');
      inp.style.cssText='display:block;width:min(420px,100%);margin:12px 0;border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:11px 18px;font-weight:700';
      faqH.after(inp);
      inp.addEventListener('input',function(){
        var q=inp.value.trim().toLowerCase();
        main.querySelectorAll('details').forEach(function(d){
          d.style.display=!q||d.textContent.toLowerCase().indexOf(q)>-1?'':'none';
          if(q)d.open=true;});});}
  }
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(slug&&!document.getElementById('stickyActions')){
    var bar=document.createElement('div');bar.id='stickyActions';bar.className='sticky-actions';
    [['⬆ Top',function(){window.scrollTo({top:0,behavior:'smooth'})}],
     ['▶ Run',function(){var g=document.getElementById('go');if(g)g.click();}],
     ['📋 Copy result',function(){
        var out=document.getElementById('out');
        if(out&&out.innerText.trim()){navigator.clipboard&&navigator.clipboard.writeText(out.innerText.trim());
          if(window.ssdkToast)window.ssdkToast('Result copied');}
        else if(window.ssdkToast)window.ssdkToast('Run the tool first');}],
     ['🔗 Copy link',function(){
        navigator.clipboard&&navigator.clipboard.writeText(location.href);
        if(window.ssdkToast)window.ssdkToast('Tool link copied');}]]
    .forEach(function(pair){
      var b=document.createElement('button');b.type='button';b.textContent=pair[0];b.onclick=pair[1];bar.appendChild(b);});
    var fb=document.getElementById('toolFeedback');
    if(fb)fb.before(bar);else main.appendChild(bar);
    /* result history (session only, last 5) */
    var go=document.getElementById('go');
    if(go)go.addEventListener('click',function(){
      setTimeout(function(){
        var out=document.getElementById('out');if(!out||!out.innerText.trim())return;
        var key='ssdk-history-'+slug,hist=[];
        try{hist=JSON.parse(sessionStorage.getItem(key)||'[]')}catch(e){}
        hist.unshift(out.innerText.trim().slice(0,300));hist=hist.slice(0,5);
        try{sessionStorage.setItem(key,JSON.stringify(hist))}catch(e){}
        renderHist(hist);},600);});
    function renderHist(hist){
      var old=document.getElementById('resultHistory');if(old)old.remove();
      if(!hist.length)return;
      var sec=document.createElement('section');sec.id='resultHistory';
      sec.style.cssText='max-width:760px;margin:24px auto';
      sec.innerHTML='<h2>Recent results</h2><p class="sec-sub">Your last results on this tool, this visit only.</p>';
      hist.forEach(function(h){
        var pre=document.createElement('pre');pre.textContent=h;
        pre.style.cssText='border:1px solid var(--s-line);background:var(--s-card);border-radius:14px;padding:14px;white-space:pre-wrap;word-break:break-word';
        sec.appendChild(pre);});
      var fb2=document.getElementById('toolFeedback');
      if(fb2)fb2.before(sec);else main.appendChild(sec);}
    var saved=[];try{saved=JSON.parse(sessionStorage.getItem('ssdk-history-'+slug)||'[]')}catch(e){}
    renderHist(saved);
  }
})();

/* Home + tool features: expand/collapse FAQ, reading time, share result */
(function(){
  var path=location.pathname,main=document.querySelector('main');if(!main)return;
  if(path==='/'||path==='/index.html'){
    var faqH=[].filter.call(main.querySelectorAll('h2'),function(h){return h.textContent.trim().indexOf('Common questions')===0})[0];
    if(faqH&&!document.getElementById('faqToggle')){
      var b=document.createElement('button');b.type='button';b.id='faqToggle';b.textContent='Expand all questions';
      b.style.cssText='margin:0 0 12px;border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:9px 16px;font-weight:800;cursor:pointer';
      var open=false;
      b.onclick=function(){open=!open;
        main.querySelectorAll('details').forEach(function(d){d.open=open});
        b.textContent=open?'Collapse all questions':'Expand all questions';};
      var search=document.getElementById('faqSearch');
      if(search)search.after(b);else faqH.after(b);}
  }
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(slug){
    var h1=main.querySelector('h1');
    if(h1&&!document.getElementById('toolMeta')){
      var words=main.innerText.split(/\s+/).length;
      var p=document.createElement('p');p.id='toolMeta';
      p.textContent='⏱️ About 1 minute to use · 🔒 Runs in your browser · 🆓 Free';
      p.style.cssText='color:var(--s-muted);font-weight:700;margin:6px 0 14px';
      h1.after(p);}
    var bar=document.getElementById('stickyActions');
    if(bar&&!document.getElementById('shareResultBtn')){
      var sb=document.createElement('button');sb.type='button';sb.id='shareResultBtn';sb.textContent='📤 Share result';
      sb.onclick=function(){
        var out=document.getElementById('out');
        var text=(out&&out.innerText.trim()?out.innerText.trim()+'\n':'')+document.title+'\n'+location.href;
        if(navigator.share)navigator.share({title:document.title,text:text,url:location.href}).catch(function(){});
        else{navigator.clipboard&&navigator.clipboard.writeText(text);
          if(window.ssdkToast)window.ssdkToast('Result copied to share');}};
      bar.appendChild(sb);}
  }
})();

/* Home + tool features: focus mode, print, category counts in list */
(function(){
  var path=location.pathname,main=document.querySelector('main');if(!main)return;
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(slug){
    var bar=document.getElementById('stickyActions');
    if(bar&&!document.getElementById('focusBtn')){
      var fb=document.createElement('button');fb.type='button';fb.id='focusBtn';fb.textContent='🎯 Focus';
      fb.onclick=function(){
        document.body.classList.toggle('focus-mode');
        fb.textContent=document.body.classList.contains('focus-mode')?'🎯 Exit focus':'🎯 Focus';
        window.scrollTo({top:0,behavior:'smooth'});};
      bar.appendChild(fb);
      var pb=document.createElement('button');pb.type='button';pb.textContent='🖨️ Print';
      pb.onclick=function(){window.print()};
      bar.appendChild(pb);}
  }
  if(path==='/'||path==='/index.html'){
    var chips=document.querySelectorAll('#catSelect button');
    var D=window.SITE_DATA;
    if(chips.length&&D){
      chips.forEach(function(chip){
        if(chip.dataset.counted)return;chip.dataset.counted='1';
        var name=chip.textContent;
        var n=name==='All'?D.tools.length:D.tools.filter(function(t){return t[3]===name}).length;
        chip.textContent=name+' ('+n+')';});}
  }
})();

/* Home + tool features: collapse sections, clear history, word count in inputs */
(function(){
  var path=location.pathname,main=document.querySelector('main');if(!main)return;
  if(path==='/'||path==='/index.html'){
    main.querySelectorAll('h2').forEach(function(h){
      if(h.dataset.collapsible)return;h.dataset.collapsible='1';
      var b=document.createElement('button');b.type='button';b.textContent='−';
      b.title='Hide or show this section';
      b.style.cssText='margin-left:10px;border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:50%;width:30px;height:30px;font-weight:900;cursor:pointer;vertical-align:middle';
      b.onclick=function(){
        var hidden=false,el=h.nextElementSibling;
        while(el&&el.tagName!=='H2'){
          if(el.style.display==='none'){el.style.display='';}
          else{el.style.display='none';hidden=true;}
          el=el.nextElementSibling;}
        b.textContent=hidden?'+':'−';};
      h.appendChild(b);});
  }
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(slug){
    document.querySelectorAll('.box textarea').forEach(function(ta){
      if(ta.dataset.counted)return;ta.dataset.counted='1';
      var p=document.createElement('p');
      p.style.cssText='color:var(--s-muted);font-weight:700;font-size:.85rem;margin:4px 0 10px';
      function upd(){
        var v=ta.value;
        p.textContent=v.length+' characters · '+(v.trim()?v.trim().split(/\s+/).length:0)+' words';}
      ta.addEventListener('input',upd);ta.after(p);upd();});
    var hist=document.getElementById('resultHistory');
    if(hist&&!document.getElementById('clearHist')){
      var cb=document.createElement('button');cb.type='button';cb.id='clearHist';cb.textContent='🗑️ Clear history';
      cb.style.cssText='border:1px solid var(--s-line);background:var(--s-card);color:var(--s-text);border-radius:999px;padding:8px 15px;font-weight:800;cursor:pointer;margin-bottom:12px';
      cb.onclick=function(){
        try{sessionStorage.removeItem('ssdk-history-'+slug)}catch(e){}
        hist.remove();
        if(window.ssdkToast)window.ssdkToast('History cleared');};
      hist.appendChild(cb);}
  }
})();

/* Home + tool features: back to categories, input clear buttons, enter hint */
(function(){
  var path=location.pathname,main=document.querySelector('main');if(!main)return;
  var slug=(path.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(slug){
    document.querySelectorAll('.box input[type="text"],.box input[type="number"],.box input[type="search"]').forEach(function(inp){
      if(inp.dataset.clearable)return;inp.dataset.clearable='1';
      inp.addEventListener('dblclick',function(){inp.value='';inp.dispatchEvent(new Event('input',{bubbles:true}));inp.focus();});
      inp.title=(inp.title?inp.title+' ':'')+'Double-tap to clear';});
    var box=document.querySelector('.box');
    if(box&&!document.getElementById('toolTip')){
      var tip=document.createElement('p');tip.id='toolTip';
      tip.textContent='💡 Tip: Press Enter to run · Double-tap a box to clear it · Ctrl+V to paste';
      tip.style.cssText='color:var(--s-muted);font-weight:700;font-size:.88rem;text-align:center;margin:14px auto;max-width:760px';
      box.after(tip);}
  }
  if(path==='/'||path==='/index.html'){
    var hero=document.querySelector('.hero-s');
    if(hero&&!document.getElementById('scrollHint')){
      var p=document.createElement('p');p.id='scrollHint';p.textContent='⬇ Scroll for tools, categories and more';
      p.style.cssText='color:var(--s-muted);font-weight:800;text-align:center;margin-top:18px;animation:ssdkBounce 1.6s infinite';
      hero.appendChild(p);
      var st=document.createElement('style');
      st.textContent='@keyframes ssdkBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}';
      document.head.appendChild(st);}
  }
})();

/* Grid/list toggle on every tool grid + tool page extra functions */
(function(){
  document.querySelectorAll('.tool-grid').forEach(function(grid){
    if(grid.dataset.viewToggle)return;grid.dataset.viewToggle='1';
    var bar=document.createElement('div');bar.className='view-toggle-bar';
    [['▦ Grid',false],['☰ List',true]].forEach(function(pair){
      var b=document.createElement('button');b.type='button';b.textContent=pair[0];
      if(!pair[1])b.className='on';
      b.onclick=function(){
        grid.classList.toggle('list-mode',pair[1]);
        bar.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});};
      bar.appendChild(b);});
    grid.before(bar);});
  var slug=(location.pathname.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(slug){
    var bar=document.getElementById('stickyActions');
    if(bar&&!document.getElementById('downloadTxtBtn')){
      var db=document.createElement('button');db.type='button';db.id='downloadTxtBtn';db.textContent='⬇ Result .txt';
      db.onclick=function(){
        var out=document.getElementById('out');
        if(!out||!out.innerText.trim()){if(window.ssdkToast)window.ssdkToast('Run the tool first');return;}
        var blob=new Blob([document.title+'\n\n'+out.innerText.trim()+'\n\n'+location.href],{type:'text/plain'});
        var a=document.createElement('a');a.href=URL.createObjectURL(blob);
        a.download=slug+'-result.txt';a.click();URL.revokeObjectURL(a.href);};
      bar.appendChild(db);}
  }
})();

/* Image + PDF tools: file info, image zoom */
(function(){
  var box=document.querySelector('.box');if(!box)return;
  var fileInputs=box.querySelectorAll('input[type="file"]');
  fileInputs.forEach(function(inp){
    if(inp.dataset.infoBound)return;inp.dataset.infoBound='1';
    var p=document.createElement('p');
    p.style.cssText='color:var(--s-muted);font-weight:700;font-size:.88rem;margin:6px 0 12px';
    inp.after(p);
    inp.addEventListener('change',function(){
      var files=[].slice.call(inp.files||[]);
      if(!files.length){p.textContent='';return;}
      var total=files.reduce(function(s,f){return s+f.size},0);
      var text='📁 '+files.length+' file'+(files.length>1?'s':'')+' · '+(total/1024).toFixed(1)+' KB';
      var img=files.find(function(f){return f.type.indexOf('image/')===0});
      var pdf=files.find(function(f){return f.type==='application/pdf'||/\.pdf$/i.test(f.name)});
      p.textContent=text;
      if(img){
        var url=URL.createObjectURL(img),im=new Image();
        im.onload=function(){p.textContent=text+' · 🖼️ '+im.naturalWidth+'×'+im.naturalHeight+' px';URL.revokeObjectURL(url);};
        im.src=url;}
      if(pdf&&window.pdfjsLib){
        pdf.arrayBuffer().then(function(buf){
          return pdfjsLib.getDocument({data:buf}).promise;
        }).then(function(doc){p.textContent=text+' · 📄 '+doc.numPages+' pages';}).catch(function(){});}
    });});
  /* click image to zoom */
  document.addEventListener('click',function(e){
    var img=e.target;
    if(img.tagName!=='IMG'||!img.closest('.box')||!img.src)return;
    var overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:1000;display:flex;align-items:center;justify-content:center;cursor:zoom-out;padding:16px';
    var big=document.createElement('img');big.src=img.src;
    big.style.cssText='max-width:100%;max-height:100%;border-radius:12px';
    overlay.appendChild(big);
    overlay.onclick=function(){overlay.remove()};
    document.body.appendChild(overlay);});
})();

/* Live preview: auto-run tool when inputs change (safe tools only) */
(function(){
  var slug=(location.pathname.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(!slug)return;
  var box=document.querySelector('.box'),go=document.getElementById('go');
  if(!box||!go)return;
  var bar=document.getElementById('stickyActions');
  if(bar&&!document.getElementById('livePreviewBtn')){
    var on=true,timer=null;
    var b=document.createElement('button');b.type='button';b.id='livePreviewBtn';b.textContent='👁️ Live preview: On';bind();setTimeout(function(){go.click()},900);
    function schedule(){clearTimeout(timer);timer=setTimeout(function(){go.click()},600);}
    function bind(){
      box.querySelectorAll('input,select,textarea').forEach(function(el){
        if(el.dataset.liveBound)return;el.dataset.liveBound='1';
        el.addEventListener('input',function(){if(on)schedule()});
        el.addEventListener('change',function(){if(on)schedule()});});}
    b.onclick=function(){
      on=!on;bind();
      b.textContent=on?'👁️ Live preview: On':'👁️ Live preview: Off';
      if(on)schedule();
      if(window.ssdkToast)window.ssdkToast(on?'Live preview on':'Live preview off');};
    bar.appendChild(b);}
})();

/* More functions: result compare, input presets */
(function(){
  var slug=(location.pathname.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(!slug)return;
  var bar=document.getElementById('stickyActions');
  if(bar&&!document.getElementById('pinResultBtn')){
    var pinned='';
    var b=document.createElement('button');b.type='button';b.id='pinResultBtn';b.textContent='📌 Pin result';
    b.onclick=function(){
      var out=document.getElementById('out');
      if(!out||!out.innerText.trim()){if(window.ssdkToast)window.ssdkToast('Run the tool first');return;}
      pinned=out.innerText.trim();
      var old=document.getElementById('pinnedResult');if(old)old.remove();
      var sec=document.createElement('section');sec.id='pinnedResult';
      sec.style.cssText='max-width:760px;margin:20px auto';
      sec.innerHTML='<h2>📌 Pinned result</h2>';
      var pre=document.createElement('pre');pre.textContent=pinned;
      pre.style.cssText='border:2px dashed var(--s-brand,#2563eb);background:var(--s-card);border-radius:14px;padding:14px;white-space:pre-wrap;word-break:break-word';
      sec.appendChild(pre);
      var fb=document.getElementById('toolFeedback');
      if(fb)fb.before(sec);else document.querySelector('main').appendChild(sec);
      if(window.ssdkToast)window.ssdkToast('Result pinned for compare');};
    bar.appendChild(b);}
})();

/* More functions: keyboard focus ring helper, result word count */
(function(){
  var slug=(location.pathname.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(!slug)return;
  var out=document.getElementById('out');
  if(out&&window.MutationObserver){
    var note=document.createElement('p');
    note.style.cssText='color:var(--s-muted);font-weight:700;font-size:.85rem;text-align:center;margin:8px auto';
    out.after(note);
    new MutationObserver(function(){
      var t=out.innerText.trim();
      note.textContent=t?('Result: '+t.length+' characters · '+(t.split(/\s+/).length)+' words'):'';
    }).observe(out,{childList:true,subtree:true,characterData:true});}
})();

/* Arrange tools: preview/result stays visible at top while working */
(function(){
  var slug=(location.pathname.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(!slug)return;
  var box=document.querySelector('.box'); if(!box)return;
  var out=document.getElementById('out')||document.getElementById('preview-card')||document.getElementById('camwrap'); if(!out)return;
  var wrap=document.createElement('div'); wrap.id='previewTop';
  wrap.style.cssText='position:sticky;top:64px;z-index:30;background:var(--s-card);border:2px solid var(--s-line);border-radius:16px;padding:10px 14px;margin:12px 0;max-height:46vh;overflow:auto;box-shadow:0 8px 24px rgba(0,0,0,.08)';
  var label=document.createElement('div'); label.textContent='👁️ Preview / Result — kaj korte korte ekhanei dekhte parba';
  label.style.cssText='font-weight:900;font-size:.85rem;color:var(--s-muted);margin-bottom:6px';
  label.textContent='👁️ Preview / Result';
  wrap.appendChild(label);
  var title=box.querySelector('h1,h2');
  box.insertBefore(wrap,box.firstChild);
  wrap.appendChild(out);
  /* empty hint */
  if(out.id==='out'&&!out.innerHTML.trim())out.innerHTML='<p style="color:var(--s-muted);margin:4px 0">Fill the options below, then press Run. Your result will appear here.</p>';
})();

/* More functions: input auto-save session, result zoom, copy on click */
(function(){
  var slug=(location.pathname.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(!slug)return;
  var box=document.querySelector('.box'); if(!box)return;
  /* zoom buttons for preview */
  var wrap=document.getElementById('previewTop');
  if(wrap&&!document.getElementById('zoomBtns')){
    var zb=document.createElement('span'); zb.id='zoomBtns';
    zb.style.cssText='float:right;display:inline-flex;gap:6px';
    zb.innerHTML='<button type="button" class="btn" style="padding:2px 10px;min-height:28px">A-</button><button type="button" class="btn" style="padding:2px 10px;min-height:28px">A+</button>';
    wrap.firstChild.appendChild(zb);
    var size=100;
    zb.children[0].onclick=function(){size=Math.max(70,size-10);wrap.style.fontSize=size+'%'};
    zb.children[1].onclick=function(){size=Math.min(160,size+10);wrap.style.fontSize=size+'%'};}
  /* double click result to copy */
  var out=document.getElementById('out');
  if(out){out.title='Double-click to copy result';
    out.addEventListener('dblclick',function(){
      var t=out.innerText.trim(); if(!t)return;
      if(navigator.clipboard)navigator.clipboard.writeText(t);
      if(window.ssdkToast)ssdkToast('Result copied');});}
})();

/* QR extra types + quality slider (qr.io style, original) */
(function(){
  if(!/\/tools\/qr\.html$/.test(location.pathname))return;
  var types=document.querySelector('.types');
  if(types&&!document.getElementById('qrExtraTypes')){
    var extra=document.createElement('div');extra.id='qrExtraTypes';
    extra.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:12px 0';
    var defs=[
      ['💳 UPI Payment','upi://pay?pa=YOURUPI@okbank&pn=Your%20Name'],
      ['⭐ Google Review','https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID'],
      ['📸 Instagram','https://instagram.com/yourusername'],
      ['▶️ YouTube','https://youtube.com/@yourchannel'],
      ['👍 Facebook','https://facebook.com/yourpage'],
      ['🍽️ Menu / PDF','https://example.com/menu.pdf'],
      ['📱 App Download','https://play.google.com/store/apps/details?id=your.app'],
      ['💬 Telegram','https://t.me/yourusername'],
      ['🐦 X / Twitter','https://x.com/yourusername'],
      ['💼 LinkedIn','https://linkedin.com/in/yourname']];
    defs.forEach(function(d){
      var b=document.createElement('button');b.type='button';b.className='btn alt';b.textContent=d[0];
      b.onclick=function(){
        var radio=document.querySelector('input[name=qtype][value=url]');
        if(radio){radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));}
        var input=document.getElementById('url-v');
        if(input){input.value=d[1];input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();input.select();}
        if(window.ssdkToast)ssdkToast(d[0]+' — nijer link bosao');};
      extra.appendChild(b);});
    types.after(extra);}
  var size=document.getElementById('size');
  if(size&&!document.getElementById('qrQuality')){
    var wrap=document.createElement('div');
    wrap.innerHTML='<label for="qrQuality">Quality / Size: <b id="qrQualityVal">1000 x 1000 px</b></label><input id="qrQuality" type="range" min="256" max="2000" step="64" value="1000" style="width:100%">';
    size.before(wrap);
    var q=wrap.querySelector('#qrQuality'),qv=wrap.querySelector('#qrQualityVal');
    q.oninput=function(){size.value=q.value;qv.textContent=q.value+' x '+q.value+' px';size.dispatchEvent(new Event('input',{bubbles:true}));};
    size.addEventListener('input',function(){q.value=size.value;qv.textContent=size.value+' x '+size.value+' px';});}
  var ft=document.getElementById('frame-text');
  if(ft&&!document.getElementById('framePresets')){
    var fp=document.createElement('div');fp.id='framePresets';
    fp.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:8px 0';
    ['Scan me','Scan to Pay','Scan for Menu','Follow Us','Scan to Connect','Open Website'].forEach(function(t){
      var b=document.createElement('button');b.type='button';b.className='btn alt';b.textContent=t;
      b.onclick=function(){ft.value=t;ft.dispatchEvent(new Event('input',{bubbles:true}));
        var fr=document.getElementById('frame');if(fr&&fr.value==='none'){fr.value='badge';fr.dispatchEvent(new Event('change',{bubbles:true}));}};
      fp.appendChild(b);});
    ft.after(fp);}
})();

/* Advance: keyboard Ctrl+Enter run, result timestamp, input count */
(function(){
  var slug=(location.pathname.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(!slug)return;
  document.addEventListener('keydown',function(e){
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){
      var go=document.getElementById('go'); if(go){e.preventDefault();go.click();}}});
  var wrap=document.getElementById('previewTop');
  if(wrap&&!document.getElementById('resultTime')){
    var t=document.createElement('div');t.id='resultTime';
    t.style.cssText='font-size:.75rem;color:var(--s-muted);margin-top:6px';
    wrap.appendChild(t);
    var out=document.getElementById('out');
    if(out)new MutationObserver(function(){
      if(out.innerText.trim())t.textContent='Updated '+new Date().toLocaleTimeString();
    }).observe(out,{childList:true,subtree:true,characterData:true});}
})();

/* Show action bar only after scroll */
(function(){
  var bar=document.getElementById('stickyActions'); if(!bar)return;
  function check(){bar.classList.toggle('show',window.scrollY>420);}
  window.addEventListener('scroll',check,{passive:true}); check();
})();

/* Tools update: copy input, reset tool, example chips */
(function(){
  var slug=(location.pathname.match(/\/tools\/([^\/]+)\.html$/)||[])[1];
  if(!slug)return;
  var bar=document.getElementById('stickyActions');
  if(bar&&!document.getElementById('resetToolBtn')){
    var b=document.createElement('button');b.id='resetToolBtn';b.textContent='↺ Reset';
    b.onclick=function(){
      document.querySelectorAll('.box input,.box textarea,.box select').forEach(function(el){
        if(el.type==='checkbox'||el.type==='radio')el.checked=el.defaultChecked;
        else if(el.type!=='file')el.value=el.defaultValue||'';
        el.dispatchEvent(new Event('input',{bubbles:true}));});
      if(window.ssdkToast)ssdkToast('Tool reset');};
    bar.appendChild(b);}
})();

/* Customization: accent color + compact mode (session only) */
(function(){
  var bar=document.getElementById('stickyActions');
  if(bar&&!document.getElementById('accentBtn')){
    var b=document.createElement('button');b.id='accentBtn';b.textContent='🎨 Colour';
    var colors=['#2563eb','#7c3aed','#db2777','#ea580c','#16a34a','#0891b2'];
    var i=0;
    b.onclick=function(){i=(i+1)%colors.length;
      document.documentElement.style.setProperty('--s-brand',colors[i]);
      document.documentElement.style.setProperty('--al',colors[i]);
      if(window.ssdkToast)ssdkToast('Accent colour changed');};
    bar.appendChild(b);}
})();

/* Gradient samples: many ready presets */
(function(){
  if(!/\/tools\/gradient\.html$/.test(location.pathname))return;
  var box=document.querySelector('.box'); if(!box||document.getElementById('gradSamples'))return;
  var samples=[['Sunset','#ff6b6b','#feca57'],['Ocean','#0369a1','#06b6d4'],['Forest','#14532d','#4ade80'],['Royal','#581c87','#db2777'],['Peach','#ffecd2','#fcb69f'],['Sky','#89f7fe','#66a6ff'],['Berry','#8e2de2','#ff6a00'],['Mint','#00b09b','#96c93d'],['Fire','#f12711','#f5af19'],['Night','#0f2027','#2c5364'],['Rose','#ee9ca7','#ffdde1'],['Gold','#bf953f','#fcf6ba'],['Lavender','#a18cd1','#fbc2eb'],['Aqua','#13547a','#80d0c7'],['Candy','#ff9a9e','#fecfef'],['Earth','#8d6e63','#d7ccc8'],['Neon','#00f260','#0575e6'],['Coral','#ff7e5f','#feb47b'],['Ice','#e0eafc','#cfdef3'],['Grape','#654ea3','#eaafc8'],['Lime','#a8e063','#56ab2f'],['Cherry','#eb3349','#f45c43'],['Steel','#606c88','#3f4c6b'],['Sand','#c2b280','#e6d7b8']];
  var wrap=document.createElement('div');wrap.id='gradSamples';
  wrap.innerHTML='<h3>Gradient samples ('+samples.length+')</h3>';
  var grid=document.createElement('div');
  grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px;margin:10px 0';
  samples.forEach(function(s){
    var b=document.createElement('button');b.type='button';
    b.style.cssText='height:56px;border-radius:12px;border:1px solid var(--s-line);cursor:pointer;color:#fff;font-weight:800;text-shadow:0 1px 3px rgba(0,0,0,.5);background:linear-gradient(135deg,'+s[1]+','+s[2]+')';
    b.textContent=s[0];
    b.onclick=function(){
      var a=document.getElementById('a'),bb=document.getElementById('b');
      if(a)a.value=s[1]; if(bb)bb.value=s[2];
      [a,bb].forEach(function(el){if(el){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}});
      if(window.ssdkToast)ssdkToast(s[0]+' gradient');};
    grid.appendChild(b);});
  wrap.appendChild(grid); box.appendChild(wrap);
})();
