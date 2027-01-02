(function(){
  var mode=null;
  try{mode=localStorage.getItem("ssdk-theme")}catch(e){}
  if(mode!=="light"&&mode!=="dark")mode="auto";
  function systemTheme(){
    return (window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches)?"light":"dark";}
  function apply(){
    var theme=mode==="auto"?systemTheme():mode;
    document.documentElement.setAttribute("data-theme",theme);
    document.documentElement.setAttribute("data-theme-mode",mode);
    var meta=document.querySelector('meta[name="theme-color"]');
    if(!meta){meta=document.createElement("meta");meta.name="theme-color";document.head.appendChild(meta);}
    meta.content=theme==="light"?"#f8fafc":"#0f172a";
    var btn=document.getElementById("themeBtn");
    if(btn){
      btn.textContent=mode==="auto"?"🌓":(mode==="light"?"☀️":"🌙");
      btn.title="Theme: "+(mode==="auto"?"Auto (phone setting)":mode==="light"?"Light":"Dark")+" — tap to change";
      btn.setAttribute("aria-label",btn.title);
    }
  }
  window.ssdkThemeMode=function(){return mode};
  window.ssdkCycleTheme=function(){
    mode=mode==="auto"?"light":(mode==="light"?"dark":"auto");
    try{localStorage.setItem("ssdk-theme",mode)}catch(e){}
    document.documentElement.classList.add("theme-anim");
    apply();
    setTimeout(function(){document.documentElement.classList.remove("theme-anim")},450);
    return mode;
  };
  if(window.matchMedia){
    var mq=matchMedia("(prefers-color-scheme: light)");
    if(mq.addEventListener)mq.addEventListener("change",function(){if(mode==="auto")apply()});
  }
  apply();
  document.addEventListener("DOMContentLoaded",function(){
    apply();
    document.querySelectorAll(".reveal-on-scroll").forEach(function(e){e.classList.add("revealed")});
  });
})();
