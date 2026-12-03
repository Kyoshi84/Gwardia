(function(){
  var navToggle=document.getElementById('navToggle');
  var navLinks=document.getElementById('navLinks');
  var topnav=document.getElementById('topnav');
  if(navToggle) navToggle.addEventListener('click',function(){
    var o=navLinks.classList.toggle('open'); navToggle.setAttribute('aria-expanded',o?'true':'false');
  });
  window.addEventListener('scroll',function(){topnav.classList.toggle('solid',window.scrollY>40);},{passive:true});
  topnav.classList.toggle('solid',window.scrollY>40);

  window.sendContactForm=function(e){
    e.preventDefault();
    var topic=document.getElementById('cf-topic').value;
    var email=document.getElementById('cf-email').value.trim();
    var message=document.getElementById('cf-message').value.trim();
    if(!email||!message){return false;}
    var to='unclekyoshi@gmail.com';
    var subject='Formularz kontaktowy — '+topic;
    var body='Temat: '+topic+'\nOd: '+email+'\n\n'+message;
    window.location.href='mailto:'+to+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    return false;
  };

  window.goSub=function(id,keepHash){
    document.querySelectorAll('.subpage').forEach(function(el){el.classList.toggle('active',el.id==='sub-'+id);});
    document.querySelectorAll('.subnav button').forEach(function(b){b.classList.toggle('active',b.dataset.sub===id);});
    if(!keepHash&&window.history&&history.replaceState) history.replaceState(null,'','#'+id);
  };
  var h=(location.hash||'').replace('#','');
  if(h&&document.getElementById('sub-'+h)) goSub(h,true);
  /* ---------- Przeglądarka zdjęć (PhotoSwipe 5, ładowana dopiero przy pierwszym użyciu) ---------- */
  var PS='/assets/vendor/photoswipe/';
  var libPromise=null, lightboxes=new Map();
  function addCss(href){
    return new Promise(function(res){
      var l=document.createElement('link'); l.rel='stylesheet'; l.href=href;
      l.onload=l.onerror=function(){res();}; document.head.appendChild(l);
    });
  }
  function loadLib(){
    if(!libPromise){
      libPromise=addCss(PS+'photoswipe.css').then(function(){return addCss('/assets/gallery.css');})
        .then(function(){return import(PS+'photoswipe-lightbox.esm.min.js');});
    }
    return libPromise;
  }
  function addCaption(lb){
    lb.on('uiRegister',function(){
      lb.pswp.ui.registerElement({name:'caption',order:9,isButton:false,appendTo:'root',html:'',
        onInit:function(el,pswp){
          pswp.on('change',function(){
            el.textContent='';
            var a=pswp.currSlide&&pswp.currSlide.data.element; if(!a) return;
            var img=a.querySelector('img'), fig=a.closest('figure'), cap=fig&&fig.querySelector('figcaption');
            if(img&&img.alt){var t=document.createElement('span');t.className='pswp__caption-title';t.textContent=img.alt;el.appendChild(t);}
            if(cap&&cap.textContent.trim()){var c=document.createElement('small');c.textContent=cap.textContent.trim();el.appendChild(c);}
          });
        }});
    });
  }
  function getLightbox(root){
    return loadLib().then(function(mod){
      var lb=lightboxes.get(root); if(lb) return lb;
      var Lightbox=mod.default;
      lb=new Lightbox({
        gallery:root, children:'a.zoom',
        pswpModule:function(){return import(PS+'photoswipe.esm.min.js');},
        wheelToZoom:true, bgOpacity:1, spacing:.08,
        showHideAnimationType: root.dataset.lightbox==='fade'?'fade':'zoom',
        paddingFn:function(vp){return {top:44,bottom:vp.x<600?84:72,left:0,right:0};},
        closeTitle:'Zamknij (Esc)', zoomTitle:'Powiększ / pomniejsz',
        arrowPrevTitle:'Poprzednie zdjęcie', arrowNextTitle:'Następne zdjęcie',
        errorMsg:'Nie udało się wczytać zdjęcia'
      });
      addCaption(lb);
      var hashKey=root.dataset.hash;
      if(hashKey&&window.history&&history.replaceState){
        lb.on('change',function(){history.replaceState(null,'','#'+hashKey+'-'+(lb.pswp.currIndex+1));});
        lb.on('close',function(){history.replaceState(null,'',location.pathname+location.search);});
      }
      lb.init(); lightboxes.set(root,lb); return lb;
    });
  }
  function openFrom(root,a){
    var items=Array.prototype.slice.call(root.querySelectorAll('a.zoom'));
    getLightbox(root).then(function(lb){lb.loadAndOpen(Math.max(0,items.indexOf(a)));});
  }
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    var a=e.target.closest&&e.target.closest('a.zoom[data-pswp-width]'); if(!a) return;
    var root=a.closest('[data-lightbox]'); if(!root) return;
    if(lightboxes.has(root)) return; /* po inicjalizacji klik obsługuje sam PhotoSwipe */
    e.preventDefault(); openFrom(root,a);
  });
  if(document.querySelector('a.zoom[data-pswp-width]')){
    var warm=function(){loadLib();['pointerover','touchstart','focusin'].forEach(function(t){document.removeEventListener(t,warm);});};
    ['pointerover','touchstart','focusin'].forEach(function(t){document.addEventListener(t,warm,{passive:true});});
    var openFromHash=function(){
      var m=/^#foto-(\d+)$/.exec(location.hash||''); if(!m) return;
      var root=document.querySelector('[data-lightbox][data-hash="foto"]'); if(!root) return;
      var el=root.querySelectorAll('a.zoom')[parseInt(m[1],10)-1]; if(el&&!document.querySelector('.pswp--open')) openFrom(root,el);
    };
    openFromHash(); window.addEventListener('hashchange',openFromHash);
  }
})();
