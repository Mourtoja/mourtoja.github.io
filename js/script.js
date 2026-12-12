(function(){
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Scroll progress bar + scrolled header state
  (function(){
    var bar=document.getElementById("progressBar"), nav=document.querySelector(".nav"), ticking=false;
    function upd(){ ticking=false; var h=document.documentElement; var max=h.scrollHeight-window.innerHeight; var y=window.scrollY||0; var p=max>0?Math.min(y/max,1):0; if(bar)bar.style.transform="scaleX("+p+")"; if(nav)nav.classList.toggle("scrolled",y>8); }
    window.addEventListener("scroll",function(){ if(!ticking){ ticking=true; requestAnimationFrame(upd); } },{passive:true});
    upd();
  })();
  // Custom cursor: small white disc with a smooth trail, grows over interactive elements
  (function(){
    if(reduced || !window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    var dot=document.createElement("div"); dot.className="cursor-dot"; dot.setAttribute("aria-hidden","true"); document.body.appendChild(dot);
    var mx=window.innerWidth/2, my=window.innerHeight/2, x=mx, y=my, shown=false;
    document.addEventListener("mousemove",function(e){ mx=e.clientX; my=e.clientY; if(!shown){ x=mx; y=my; shown=true; dot.style.opacity="1"; } });
    document.addEventListener("mouseleave",function(){ shown=false; dot.style.opacity="0"; });
    var HOVER="a,button,.work-card,.skill,.pkg,.cert,.contact-card,.tech-item,.tag,.featured";
    document.addEventListener("mouseover",function(e){ if(e.target&&e.target.closest&&e.target.closest(HOVER)) dot.classList.add("big"); });
    document.addEventListener("mouseout",function(e){ if(e.target&&e.target.closest&&e.target.closest(HOVER)) dot.classList.remove("big"); });
    (function loop(){ x+=(mx-x)*.18; y+=(my-y)*.18; dot.style.transform="translate("+x+"px,"+y+"px) translate(-50%,-50%)"; requestAnimationFrame(loop); })();
  })();
  // Marker highlight sweep when a heading is revealed
  (function(){
    var spans=document.querySelectorAll(".hl"); if(!spans.length) return;
    if(reduced || !("IntersectionObserver" in window)){ Array.prototype.forEach.call(spans,function(s){ s.classList.add("lit"); }); return; }
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("lit"); io.unobserve(e.target); } }); },{threshold:0.35});
    Array.prototype.forEach.call(spans,function(s){ io.observe(s); });
    setTimeout(function(){ Array.prototype.forEach.call(spans,function(s){ s.classList.add("lit"); }); },3000);
  })();
  // Active nav
  (function(){
    var links=Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
    var map={}; links.forEach(function(a){map[a.getAttribute("href").slice(1)]=a;});
    if(!("IntersectionObserver" in window))return;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(!e.isIntersecting)return; links.forEach(function(a){a.classList.remove("active");}); var l=map[e.target.id]; if(l)l.classList.add("active"); });},{rootMargin:"-38% 0px -52% 0px"});
    ["about","skills","work","packages","contact"].forEach(function(id){var s=document.getElementById(id); if(s)io.observe(s);});
  })();
  // Filter
  var btns=document.querySelectorAll(".filter-btn"), cards=Array.prototype.slice.call(document.querySelectorAll(".work-card"));
  btns.forEach(function(btn){ btn.addEventListener("click",function(){
    if(btn.classList.contains("active"))return;
    btns.forEach(function(b){b.classList.remove("active");}); btn.classList.add("active");
    var f=btn.getAttribute("data-filter");
    cards.forEach(function(c){
      var show = f==="all" || (c.getAttribute("data-cat")||"").split(" ").indexOf(f)!==-1;
      c.style.display = show ? "" : "none";
      if(show && !reduced){ c.classList.remove("is-entering"); void c.offsetWidth; c.classList.add("is-entering"); }
    });
  });});
  // Skill bars: fill smoothly when the skills grid scrolls into view
  (function(){
    var grid=document.getElementById("techBars"); if(!grid) return;
    var fills=Array.prototype.slice.call(grid.querySelectorAll(".bar-fill"));
    function fill(){ fills.forEach(function(f,i){ f.style.transitionDelay=(i*0.07)+"s"; f.style.width=f.getAttribute("data-p")+"%"; }); }
    if(reduced || !("IntersectionObserver" in window)){ fills.forEach(function(f){ f.style.transitionDelay="0s"; f.style.width=f.getAttribute("data-p")+"%"; }); return; }
    var bio=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ fill(); bio.disconnect(); } }); },{threshold:0.15});
    bio.observe(grid);
  })();
  // Reveal: one short fade-and-rise
  if(reduced || !("IntersectionObserver" in window)){
    document.querySelectorAll(".rv-group").forEach(function(g){g.classList.remove("rv-group");});
    return;
  }
  var targets=[];
  document.querySelectorAll(".rv-group").forEach(function(group){
    var isGrid = group.classList.contains("skills-grid")||group.classList.contains("pkg-grid")||group.classList.contains("cert-list")||group.classList.contains("contact-grid")||group.classList.contains("tl")||group.classList.contains("tech-bars");
    if(isGrid){ Array.prototype.slice.call(group.children).forEach(function(k,i){ k.classList.add("rv"); k.style.transitionDelay=Math.min(i*0.08,0.48)+"s"; targets.push(k); }); }
    else { group.classList.add("rv"); targets.push(group); }
  });
  document.querySelectorAll(".work-card,.featured,.banner,.panel").forEach(function(el,i){ if(!el.classList.contains("rv")){ el.classList.add("rv"); if(el.classList.contains("work-card")){ el.classList.add("rv-scale"); el.style.transitionDelay=((i%3)*0.09)+"s"; } targets.push(el); } });
  var rio=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting)return; var el=en.target; el.classList.add("in"); rio.unobserve(el); setTimeout(function(){ el.classList.remove("rv","in"); },600); }); },{threshold:0.08,rootMargin:"0px 0px -40px 0px"});
  targets.forEach(function(el){rio.observe(el);});
  // Fail-safe: never leave content hidden if the observer does not fire
  setTimeout(function(){ targets.forEach(function(el){ if(el.classList.contains("rv")&&!el.classList.contains("in")){ el.classList.add("in"); rio.unobserve(el); setTimeout(function(){ el.classList.remove("rv","in"); },600); } }); },3000);
  // Hero portrait: moves very slightly as the page scrolls (skipped when reduced motion is preferred — the early return above handles that)
  (function(){
    var img=document.querySelector(".hero-visual img.cutout"), circle=document.querySelector(".hero-circle"), ticking=false;
    if(!img) return;
    function upd(){ ticking=false; var y=window.scrollY||0; if(y<900){ var d=Math.min(y*0.055,42); img.style.transform="translateY("+d+"px)"; if(circle) circle.style.setProperty("--py",(d*0.5)+"px"); } }
    window.addEventListener("scroll",function(){ if(!ticking){ ticking=true; requestAnimationFrame(upd); } },{passive:true});
    upd();
  })();
})();
