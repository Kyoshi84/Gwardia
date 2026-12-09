(function(){
  var list=document.getElementById('calList'); if(!list) return;
  var monthEl=document.getElementById('calMonth'), emptyEl=document.getElementById('calEmpty');
  var MN=['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
  var DOW=['PN','WT','ŚR','CZ','PT','SB','ND'];
  function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function dt(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
  var today=new Date(); today.setHours(0,0,0,0); var todayIso=iso(today);
  var cards=[].slice.call(list.querySelectorAll('.ev'));
  var evs=cards.map(function(el){return{el:el,id:el.id,from:el.dataset.from,to:el.dataset.to,name:el.dataset.name,text:el.dataset.text,approx:el.dataset.approx==='1',
    st:(el.className.match(/st-(\w+)/)||[])[1]};});
  // ukryj minione, odliczanie
  var visible=0;
  evs.forEach(function(e){
    if(e.to<todayIso){e.el.hidden=true;e.past=true;return;}
    visible++;
    var c=e.el.querySelector('.ev-count');
    if(c){
      if(e.approx){c.textContent='';}
      else if(e.from<=todayIso){c.textContent='trwa teraz';}
      else{var n=Math.round((dt(e.from)-today)/864e5);c.textContent=n===1?'jutro':'za '+n+' dni';}
    }
  });
  evs=evs.filter(function(e){return !e.past;});
  if(!visible&&emptyEl) emptyEl.hidden=false;

  // przełącznik widoków
  var tabs=[].slice.call(document.querySelectorAll('.cal-tab'));
  function show(v){
    tabs.forEach(function(t){var on=t.dataset.view===v;t.classList.toggle('on',on);t.setAttribute('aria-selected',on);});
    list.hidden=v!=='list'; monthEl.hidden=v!=='month';
    if(v==='month'&&!monthEl.firstChild) renderMonth();
    try{history.replaceState(null,'',v==='month'?'#miesiac':location.pathname+location.search);}catch(e){}
  }
  tabs.forEach(function(t){t.addEventListener('click',function(){show(t.dataset.view);});});

  // widok miesiąca
  var cur=new Date(today.getFullYear(),today.getMonth(),1);
  var minM=new Date(cur), maxM=new Date(cur);
  evs.forEach(function(e){var t=dt(e.to);var m=new Date(t.getFullYear(),t.getMonth(),1);if(m>maxM)maxM=m;});
  function goTo(id){
    show('list'); var el=document.getElementById(id); if(!el) return;
    el.scrollIntoView({behavior:'smooth',block:'start'}); el.classList.add('flash'); setTimeout(function(){el.classList.remove('flash');},1800);
  }
  function renderMonth(){
    var y=cur.getFullYear(), m=cur.getMonth();
    var html='<div class="cal-nav"><button type="button" id="calPrev" aria-label="Poprzedni miesiąc">‹</button><h3>'+MN[m]+' '+y+'</h3><button type="button" id="calNext" aria-label="Następny miesiąc">›</button></div><div class="cal-grid"><div class="cal-dow">'+DOW.map(function(d){return'<div>'+d+'</div>';}).join('')+'</div>';
    var first=new Date(y,m,1), off=(first.getDay()+6)%7, start=new Date(y,m,1-off);
    var weeks=Math.ceil((off+new Date(y,m+1,0).getDate())/7);
    for(var w=0;w<weeks;w++){
      var ws=new Date(start); ws.setDate(start.getDate()+w*7); var we=new Date(ws); we.setDate(ws.getDate()+6);
      html+='<div class="cal-week">';
      for(var d=0;d<7;d++){var day=new Date(ws);day.setDate(ws.getDate()+d);
        html+='<div class="cal-day'+(day.getMonth()!==m?' out':'')+(iso(day)===todayIso?' today':'')+'">'+day.getDate()+'</div>';}
      html+='<div class="cal-bars">';
      var row=0;
      evs.filter(function(e){return !e.approx&&e.from<=iso(we)&&e.to>=iso(ws);}).forEach(function(e){
        var a=dt(e.from)<ws?ws:dt(e.from), b=dt(e.to)>we?we:dt(e.to);
        var c1=(a.getDay()+6)%7+1, c2=(b.getDay()+6)%7+2;
        html+='<button type="button" class="cal-bar st-'+e.st+'" data-id="'+e.id+'" style="grid-column:'+c1+'/'+c2+';grid-row:'+(++row)+'" title="'+e.name.replace(/"/g,'&quot;')+'">'+e.name+'</button>';
      });
      html+='</div></div>';
    }
    html+='</div>';
    var approx=evs.filter(function(e){return e.approx&&dt(e.from).getFullYear()===y&&dt(e.from).getMonth()===m;});
    if(approx.length) html+='<p class="cal-note">Termin w trakcie ustalania: '+approx.map(function(e){return'<button type="button" data-id="'+e.id+'">'+e.name+'</button> ('+e.text+')';}).join(', ')+'.</p>';
    monthEl.innerHTML=html;
    var p=document.getElementById('calPrev'), n=document.getElementById('calNext');
    p.disabled=cur<=minM; n.disabled=cur>=maxM;
    p.onclick=function(){cur=new Date(y,m-1,1);renderMonth();};
    n.onclick=function(){cur=new Date(y,m+1,1);renderMonth();};
    [].slice.call(monthEl.querySelectorAll('[data-id]')).forEach(function(b){b.addEventListener('click',function(){goTo(b.dataset.id);});});
  }

  // ===== Zgłoszenia =====
  var API=list.dataset.api, dlg=document.getElementById('joinDlg');
  var signups={}, apiOk=false;
  function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}
  function renderSignups(){
    evs.forEach(function(e){
      var box=e.el.querySelector('.ev-signups'); if(!box) return;
      box.textContent='';
      box.appendChild(el('h4',null,'Zgłoszeni Gwardziści'));
      var arr=signups[e.id]||[];
      if(apiOk){
        if(arr.length){
          var ul=el('ul','su-list');
          arr.forEach(function(p){
            var cls=p.kategoria==='Rekrut'?' rec':(p.kategoria==='Cywil i wsparcie'?' sup':'');
            var li=el('li','su-chip'+cls,p.imie);
            if(p.kategoria==='Rekrut') li.appendChild(el('small',null,'rekrut'));
            if(p.kategoria==='Cywil i wsparcie') li.appendChild(el('small',null,'wsparcie'));
            ul.appendChild(li);
          });
          box.appendChild(ul);
        } else box.appendChild(el('p','su-empty','Nikt się jeszcze nie zgłosił. Bądź pierwszy!'));
      }
      var b=el('button','su-join','Dołącz'); b.type='button'; b.addEventListener('click',function(){openJoin(e);});
      box.appendChild(b);
    });
  }
  function loadSignups(){
    if(!API){renderSignups();return;}
    fetch(API+'?action=list').then(function(r){return r.json();}).then(function(j){
      if(j&&j.ok){signups=j.zgloszenia||{};apiOk=true;}
    }).catch(function(){}).then(renderSignups);
  }
  var cur_ev=null, openedAt=0, form=document.getElementById('joinForm'), msg=document.getElementById('joinMsg'), go=document.getElementById('joinGo');
  function openJoin(e){
    cur_ev=e; openedAt=Date.now(); msg.textContent=''; msg.className='join-msg'; go.disabled=false;
    document.getElementById('joinEv').textContent=e.name+' · '+e.text;
    if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
    var f=form.querySelector('input[name=kategoria]'); if(f) f.focus();
  }
  function closeJoin(){ if(dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  if(dlg){
    document.getElementById('joinClose').addEventListener('click',closeJoin);
    dlg.addEventListener('click',function(ev){if(ev.target===dlg) closeJoin();});
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var fd=new FormData(form);
      var body={event_id:cur_ev.id,event_name:cur_ev.name,imie:fd.get('imie'),nazwisko:fd.get('nazwisko'),kategoria:fd.get('kategoria'),
        kontakt:fd.get('kontakt'),zgoda:fd.get('zgoda')==='on',hp:fd.get('hp'),t:Math.round((Date.now()-openedAt)/1000)};
      go.disabled=true; msg.className='join-msg'; msg.textContent='Wysyłam…';
      fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})
        .then(function(r){return r.json();}).then(function(j){
          if(j&&j.ok){
            if(!j.duplicate){(signups[cur_ev.id]=signups[cur_ev.id]||[]).push({imie:String(body.imie).trim(),kategoria:body.kategoria});apiOk=true;renderSignups();}
            msg.className='join-msg ok'; msg.textContent=j.duplicate?'Jesteś już na liście tego wydarzenia.':'Dziękujemy, jesteś na liście! Kapitan odezwie się w razie pytań.';
            form.reset(); setTimeout(closeJoin,2200);
          } else {msg.className='join-msg err'; msg.textContent=(j&&j.error)||'Nie udało się wysłać zgłoszenia.'; go.disabled=false;}
        }).catch(function(){msg.className='join-msg err';msg.textContent='Brak połączenia z serwerem zgłoszeń. Spróbuj później lub napisz do nas.';go.disabled=false;});
    });
  }
  loadSignups();
  if(location.hash==='#miesiac') show('month');
})();
