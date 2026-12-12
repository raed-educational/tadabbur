window.IMSAK_SRC="assets/imsakiya.webp";/* تدبّر — هلال، أدوات الخط/الوضع، لمعان المخطوطة، شريطان إعلانيان */
(function(){
  const MONTHS=['','محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
  const TK_PRESETS={
    gold:{name:'ذهبي',bg:'linear-gradient(90deg,#b8912a,#d4af37 50%,#b8912a)',fg:'#2b2005'},
    turquoise:{name:'فيروزي',bg:'#1F6F8B',fg:'#fff'},
    navy:{name:'كحلي',bg:'#0F2744',fg:'#F5E6C8'},
    emerald:{name:'زمردي',bg:'#1B5E4A',fg:'#F3F8F4'},
    burgundy:{name:'خمري',bg:'#6E1E32',fg:'#F8EDE8'},
    lilac:{name:'ليلكي',bg:'#5C4A7A',fg:'#F4EEF8'}
  };
  const TK_DEF=[
    {on:true,text:'مرحبًا بكم في مسابقة تدبّر للموسم الثامن ١٤٤٨هـ',preset:'gold',color:'#d4af37',until:null},
    {on:true,text:'تابعوا السؤال اليومي كل يوم • السحب الساعة ١١ مساءً',preset:'turquoise',color:'#1F6F8B',until:null}
  ];

  const tickRamadan0=typeof tickRamadan==='function'?tickRamadan:null;
  window.tickRamadan=function(){
    const t=typeof ramDay==='function'?ramDay():0,h=typeof hij==='function'?hij(now()):{y:0,m:0,d:0};
    const left=typeof preRamadan==='function'?preRamadan():0;
    let num='—',cap='',lab='التاريخ الهجري';
    if(t){num=AR(t);cap='رمضان';lab='اليوم '+AR(t)+' من رمضان'}
    else if(left>0){num=AR(left);cap='باقي لرمضان';lab='باقي '+AR(left)+' يومًا على رمضان'}
    else {num=AR(h.d||'—');cap=MONTHS[h.m]||'';lab=(cap?cap+' ':'')+num+(h.y?' '+AR(h.y):'')}
    $$('[data-ramadan-day]').forEach(el=>el.textContent=num);
    $$('[data-ramadan-date]').forEach(el=>el.textContent=cap);
    const box=$('ramadan-counter');if(box)box.setAttribute('aria-label',lab);
  };
  const nightPaint0=typeof nightPaint==='function'?nightPaint:null;
  window.nightPaint=function(on){
    const b=$('night-btn');if(!b){if(nightPaint0)nightPaint0(on);return}
    const m=typeof nightMode==='function'?nightMode():'auto';
    const ic=b.querySelector('.td-night-ic');
    if(ic)ic.textContent=on?'🌙':'☀️';
    b.dataset.mode=m;
    const lab=m==='night'?'ليلي':m==='day'?'نهاري':'تلقائي';
    b.setAttribute('aria-pressed',on?'true':'false');
    b.setAttribute('aria-label','الوضع: '+lab);
    b.title=m==='auto'?'الوضع التلقائي بعد المغرب':'الوضع: '+(m==='night'?'ليلي ثابت':'نهاري ثابت');
  };

  function bindMask(){
    $$('.td-title-wrap, .td-logo-wrap').forEach(w=>{
      const img=w.querySelector('img');if(!img)return;
      let sh=w.querySelector('.td-sheen');
      if(!sh){sh=document.createElement('span');sh.className='td-sheen';sh.setAttribute('aria-hidden','true');w.appendChild(sh)}
      const set=()=>{
        const src=img.currentSrc||img.src;if(!src)return;
        const url='url("'+src+'")';
        w.style.setProperty('--td-mask',url);
        sh.style.webkitMaskImage=url;
        sh.style.maskImage=url;
        sh.style.webkitMaskSize='100% 100%';
        sh.style.maskSize='100% 100%';
      };
      if(img.complete&&img.naturalWidth)set();else img.addEventListener('load',set,{once:true});
    });
  }
  function closePop(e){
    const pop=$('fs-pop'),btn=$('fs-open');if(!pop||pop.hidden)return;
    if(e&&(pop.contains(e.target)||(btn&&btn.contains(e.target))))return;
    pop.hidden=true;if(btn)btn.setAttribute('aria-expanded','false');
  }
  function bindPop(){
    const open=$('fs-open'),pop=$('fs-pop');if(!open||!pop)return;
    open.addEventListener('click',e=>{e.stopPropagation();const on=pop.hidden;pop.hidden=!on;open.setAttribute('aria-expanded',on?'true':'false')});
    pop.querySelectorAll('[data-fs]').forEach(d=>d.addEventListener('click',()=>{if(typeof fontScale==='function')fontScale(+d.dataset.fs,1)}));
    document.addEventListener('click',closePop);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closePop()});
  }

  function hexOk(c){return typeof c==='string'&&/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c.trim())}
  function contrastFg(hex){
    let h=hex.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
    const y=(r*299+g*587+b*114)/1000;return y>160?'#1a1405':'#fff';
  }
  function barStyle(bar){
    const p=TK_PRESETS[bar.preset];
    if(p&&bar.preset!=='custom')return{bg:p.bg,fg:p.fg};
    const c=hexOk(bar.color)?bar.color:'#d4af37';
    return{bg:c,fg:contrastFg(c)};
  }
  function barActive(bar){
    if(!bar||!bar.on||!String(bar.text||'').trim())return false;
    if(bar.until&&typeof now==='function'&&now()>=bar.until)return false;
    return true;
  }
  function normalizeBar(bar,def){
    const d=def||TK_DEF[0];
    const b=bar&&typeof bar==='object'?bar:{};
    const preset=TK_PRESETS[b.preset]?b.preset:(hexOk(b.color)?'custom':d.preset);
    return{
      on:b.on!==false&&(b.on===true||d.on),
      text:String(b.text!=null?b.text:d.text).trim()||d.text,
      preset:preset,
      color:hexOk(b.color)?b.color:(TK_PRESETS[preset]?barStyle({preset}).bg.replace(/.*(#([0-9a-fA-F]{6})).*/,'#$2'):d.color),
      until:b.until||null
    };
  }
  function defaultColor(preset,fallback){
    if(preset==='gold')return '#d4af37';
    if(preset==='turquoise')return '#1F6F8B';
    if(TK_PRESETS[preset]&&TK_PRESETS[preset].bg[0]==='#')return TK_PRESETS[preset].bg;
    return fallback||'#d4af37';
  }
  function readBars(){
    const Sref=typeof S!=='undefined'?S:null;
    const t=Sref&&Sref.settings?Sref.settings.ticker:null;
    const t2=Sref&&Sref.settings?Sref.settings.ticker2:null;
    if(t&&Array.isArray(t.bars)&&t.bars.length){
      return[normalizeBar(t.bars[0],TK_DEF[0]),normalizeBar(t.bars[1]||t2,TK_DEF[1])];
    }
    const empty=!t||(!String(t.text||'').trim()&&!t.at&&t.on==null);
    if(empty&&!t2)return[normalizeBar(TK_DEF[0],TK_DEF[0]),normalizeBar(TK_DEF[1],TK_DEF[1])];
    return[normalizeBar(t||TK_DEF[0],TK_DEF[0]),normalizeBar(t2||TK_DEF[1],TK_DEF[1])];
  }
  function writeBars(bars,persist){
    if(typeof S==='undefined'||!S.settings)return;
    const b0=normalizeBar(bars[0],TK_DEF[0]),b1=normalizeBar(bars[1],TK_DEF[1]);
    const at=typeof now==='function'?now():Date.now();
    S.settings.ticker={on:!!b0.on,text:b0.text,until:b0.until||null,at:at,preset:b0.preset,color:b0.color,bars:[b0,b1]};
    S.settings.ticker2={on:!!b1.on,text:b1.text,until:b1.until||null,at:at,preset:b1.preset,color:b1.color};
    if(persist&&typeof saveNow==='function')saveNow();
  }
  function ensureTickerEls(){
    let a=$('ticker');
    const navwrap=document.querySelector('.navwrap')||(a&&a.parentElement);
    if(!a&&navwrap){
      a=document.createElement('div');a.id='ticker';a.className='ticker';a.setAttribute('role','marquee');a.setAttribute('aria-live','off');
      a.innerHTML='<div class="tk-in"><span id="tk-txt"></span></div>';
      const nav=navwrap.querySelector('nav');
      navwrap.insertBefore(a,nav||navwrap.firstChild);
    }
    if(!a)return[null,null];
    a.classList.add('td-tk');
    let b=$('ticker2');
    if(!b){
      b=document.createElement('div');b.id='ticker2';b.className='ticker td-tk';b.setAttribute('role','marquee');b.setAttribute('aria-live','off');
      b.innerHTML='<div class="tk-in"><span id="tk-txt2"></span></div>';
      a.insertAdjacentElement('afterend',b);
    }
    b.classList.add('td-tk','td-tk-opp');
    [a,b].forEach(bindPause);
    return[a,b];
  }
  const paused=new WeakSet();
  function bindPause(el){
    if(!el||el.dataset.tdPause)return;el.dataset.tdPause='1';
    const down=()=>el.classList.add('is-paused');
    const up=()=>el.classList.remove('is-paused');
    el.addEventListener('pointerdown',down);
    el.addEventListener('touchstart',down,{passive:true});
    ['pointerup','pointercancel','pointerleave','touchend','touchcancel','mouseleave'].forEach(ev=>el.addEventListener(ev,up));
  }
  function fillBar(el,bar,idx){
    if(!el)return;
    const on=barActive(bar);
    el.hidden=!on;
    if(!on)return;
    const st=barStyle(bar);
    el.style.background=st.bg;
    el.style.color=st.fg;
    el.dataset.preset=bar.preset||'custom';
    let inn=el.querySelector('.tk-in');
    if(!inn){inn=document.createElement('div');inn.className='tk-in';el.appendChild(inn)}
    const label='📣  '+String(bar.text).trim();
    const spans=4;
    if(inn.childElementCount!==spans||(inn.children[0]&&inn.children[0].textContent!==label)){
      inn.textContent='';
      for(let i=0;i<spans;i++){
        const s=document.createElement('span');
        s.textContent=label;
        if(i===0)s.id=el.id==='ticker'?'tk-txt':'tk-txt2';
        else s.setAttribute('aria-hidden','true');
        inn.appendChild(s);
      }
    }
    requestAnimationFrame(()=>{
      const w=inn.scrollWidth||el.offsetWidth*2;
      const px=idx===0?42:32;
      inn.style.animationDuration=Math.max(14,Math.round(w/px))+'s';
    });
  }
  const tickerSync0=typeof tickerSync==='function'?tickerSync:null;
  window.tickerOn=function(){return readBars().some(barActive)};
  window.tickerSync=function(){
    if(typeof S!=='undefined'&&S.settings){
      const t=S.settings.ticker;
      const rawEmpty=!t||(!Array.isArray(t.bars)&&!String(t.text||'').trim()&&!t.at&&t.on==null);
      if(rawEmpty&&!S.settings.ticker2)writeBars(TK_DEF,false);
    }
    const bars=readBars();
    const els=ensureTickerEls();
    fillBar(els[0],bars[0],0);
    fillBar(els[1],bars[1],1);
    const any=bars.some(barActive);
    document.body.classList.toggle('tk-on',any);
  };

  function presetBtns(idx,bar){
    const keys=Object.keys(TK_PRESETS);
    return `<div class="td-presets" role="radiogroup" aria-label="لون الشريط ${idx+1}">`+
      keys.map(k=>{
        const p=TK_PRESETS[k];
        const bg=k==='gold'?'linear-gradient(90deg,#b8912a,#d4af37)':p.bg;
        return `<button type="button" data-tk-preset="${k}" data-tk-i="${idx}" title="${p.name}" aria-label="${p.name}" aria-pressed="${bar.preset===k?'true':'false'}" style="background:${bg}"></button>`;
      }).join('')+
      `<button type="button" data-tk-preset="custom" data-tk-i="${idx}" title="مخصص" aria-label="لون مخصص" aria-pressed="${bar.preset==='custom'?'true':'false'}" style="background:conic-gradient(#d4af37,#1F6F8B,#6E1E32,#5C4A7A,#1B5E4A,#d4af37)"></button>`+
      `</div>`;
  }
  function barForm(idx,bar){
    const col=hexOk(bar.color)?bar.color:defaultColor(bar.preset,TK_DEF[idx].color);
    const until=bar.until&&typeof toLocalInput==='function'?toLocalInput(bar.until):'';
    return `<div class="td-tk-card" data-tk-card="${idx}">
      <h4>الشريط ${idx+1} — ${idx===0?'ذهبي افتراضيًا':'فيروزي افتراضيًا'}</h4>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="tk-on-${idx}" style="width:auto;margin:0" ${bar.on?'checked':''}> تشغيل الشريط</label>
      <label for="tk-text-${idx}">نص الإعلان</label>
      <textarea id="tk-text-${idx}" rows="2" maxlength="240">${typeof esc==='function'?esc(bar.text||''):(bar.text||'')}</textarea>
      <span class="small muted">لون الشريط</span>
      ${presetBtns(idx,bar)}
      <label class="td-custom" ${bar.preset==='custom'?'':'hidden'}><span>لون مخصص</span><input type="color" id="tk-color-${idx}" value="${col}"></label>
      <label for="tk-until-${idx}">ينتهي في (توقيت الرياض — اختياري)</label>
      <input id="tk-until-${idx}" type="datetime-local" value="${until}">
    </div>`;
  }
  function enhanceTickerAdmin(){
    const box=document.querySelector('details[data-sec="tk"]');
    if(!box||box.dataset.tdTk==='1')return;
    const bars=readBars();
    box.dataset.tdTk='1';
    const sum=box.querySelector('summary');
    box.innerHTML='';
    if(sum)box.appendChild(sum);
    const p=document.createElement('div');
    p.innerHTML=`<p class="small muted">يظهر الشريطان للجميع فوق الأيقونات. لكل شريط نصه ولونه، ويمكن تشغيل أحدهما أو كليهما. يتحركان باتجاهين متعاكسين ويتوقفان عند اللمس.</p>
      <div class="td-tk-admin">${barForm(0,bars[0])}${barForm(1,bars[1])}</div>
      <button class="btn sm" data-act="tk-save">حفظ الشريطين</button> ${tickerOn()?'<span class="badge ok">يعمل الآن</span>':'<span class="badge">متوقف</span>'}`;
    while(p.firstChild)box.appendChild(p.firstChild);
    box.addEventListener('click',e=>{
      const btn=e.target.closest('[data-tk-preset]');
      if(!btn)return;
      e.preventDefault();
      const i=+btn.dataset.tkI;
      const card=box.querySelector('[data-tk-card="'+i+'"]');
      if(!card)return;
      card.querySelectorAll('[data-tk-preset]').forEach(b=>b.setAttribute('aria-pressed',b===btn?'true':'false'));
      const custom=card.querySelector('.td-custom');
      if(custom)custom.hidden=btn.dataset.tkPreset!=='custom';
    });
  }
  function collectBarsFromForm(){
    const bars=readBars();
    return[0,1].map(i=>{
      const onEl=$('tk-on-'+i),tx=$('tk-text-'+i);
      if(!onEl&&!tx)return bars[i];
      const card=document.querySelector('[data-tk-card="'+i+'"]');
      const pr=card&&card.querySelector('[data-tk-preset][aria-pressed="true"]');
      const preset=pr?pr.dataset.tkPreset:(bars[i].preset||'gold');
      const colEl=$('tk-color-'+i);
      const untilEl=$('tk-until-'+i);
      const until=untilEl&&untilEl.value&&typeof fromLocalInput==='function'?fromLocalInput(untilEl.value):null;
      return{
        on:onEl?onEl.checked:bars[i].on,
        text:tx?tx.value.trim():bars[i].text,
        preset,
        color:colEl&&hexOk(colEl.value)?colEl.value:defaultColor(preset,bars[i].color),
        until:until||null
      };
    });
  }
  function saveTickers(){
    if(typeof can==='function'&&!can('tk')){if(typeof toast==='function')toast('ليست لديك صلاحية');return}
    const bars=collectBarsFromForm();
    if(bars.some(b=>b.on&&!String(b.text||'').trim())){if(typeof toast==='function')toast('اكتب نص الإعلان أو أوقف الشريط');return}
    if(bars.some(b=>b.on&&b.until&&typeof now==='function'&&b.until<=now())){if(typeof toast==='function')toast('وقت الانتهاء مضى');return}
    writeBars(bars,true);
    if(typeof logA==='function')logA(bars.some(barActive)?'تشغيل شريط الإعلانات':'إيقاف شريط الإعلانات',(bars[0].text+' | '+bars[1].text).slice(0,80));
    if(typeof AD!=='undefined')AD.open='tk';
    tickerSync();
    if(typeof rAdmin0==='function'){}
    if(typeof rAdmin==='function'){const box=document.querySelector('details[data-sec="tk"]');if(box)box.dataset.tdTk='';rAdmin()}
    if(typeof toast==='function')toast(bars.some(barActive)?'يعمل الشريط الآن 📣':'أُوقف الشريط');
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-act="tk-save"]');
    if(!b)return;
    e.preventDefault();
    e.stopPropagation();
    saveTickers();
  },true);

  const rAdmin0=typeof rAdmin==='function'?rAdmin:null;
  if(rAdmin0){
    window.rAdmin=function(){
      rAdmin0();
      const box=document.querySelector('details[data-sec="tk"]');
      if(box)box.dataset.tdTk='';
      enhanceTickerAdmin();
    };
  }

  bindMask();bindPop();
  if(typeof nightApply==='function')nightApply();
  if(typeof tickRamadan==='function')tickRamadan();
  tickerSync();
  setInterval(tickerSync,3e4);
})();