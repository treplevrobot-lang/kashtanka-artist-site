(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const one = selector => document.querySelector(selector);
  const production = 'https://kashtanka-artist.ru';
  const onApp = location.pathname.includes('/app/') || window.Android;
  const locale = en ? '/en/' : '/';
  const lang = document.querySelector('a[hreflang="'+(en?'ru':'en')+'"]');
  const original = lang && lang.href;
  const sections = 'top team cast afisha neuro-night-2027 history photos scenes backstage playbill more together works about media stage letter press announcements'.split(' ');
  function preserve() {
    if (!lang) return;
    const target = new URL(original);
    const id = location.hash.slice(1);
    const visible = [...document.querySelectorAll('main [id], section[id]')].filter(item => {
      const box = item.getBoundingClientRect();
      return sections.includes(item.id) && box.top <= innerHeight*.34 && box.bottom > innerHeight*.34;
    });
    const section = visible.at(-1)?.id || (sections.includes(id) && document.getElementById(id) ? id : '');
    target.hash = section;
    if (one('.pressList')) {
      for (const key of ['q','year']) {
        const value = one('#'+key)?.value;
        if (value) target.searchParams.set(key,value);
      }
      const index = one('#kind')?.selectedIndex;
      if (index>0) target.searchParams.set('filter', index);
    }
    lang.href = target;
  }
  if (lang) {
    ['pointerdown','click','focus','contextmenu'].forEach(e=>lang.addEventListener(e,preserve));
    addEventListener('hashchange',preserve);
    preserve();
  }

  const share = one('.k-share');
  if (share) {
    const url = onApp ? production+locale : (one('link[rel=canonical]')?.href || production+locale);
    const status = share.nextElementSibling;
    share.hidden = false;
    share.onclick = async () => {
      status.replaceChildren();
      if (navigator.share) {
        try {await navigator.share({title:document.title,url});return;}
        catch (err) {if (err.name==='AbortError') return;}
      }
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = en ? 'Link copied' : 'Ссылка скопирована';
      } catch {
        const field = document.createElement('input');
        field.readOnly = true;
        field.value = url;
        field.setAttribute('aria-label',en?'Copy link':'Скопировать ссылку');
        field.style.cssText='width:100%;font:inherit;padding:10px;border-radius:10px';
        status.append(field);field.select();
      }
    };
  }
  // The static version stays usable offline and until the first explicit publication.
  // Only the two 29 January performances expire. Other editor entries stay independent.
  const night = window.neuroNight;
  const list = one('.pressList'), historyList = one('#playbill .route');
  const banner = one('.theatre [data-night-banner]');
  let otherShows;
  function isNight(row) {
    if (/\/afisha\/2027-01-29-(2130|2250)\b/.test(row.url || '')) return true;
    const date = String(row.date || '');
    if (/20\d\d/.test(date) && !/2027/.test(date)) return false;
    const jan29 = /2027[-./]01[-./]29|29[./]01[./]2027|29\s+(?:января|Jan(?:uary)?)|January\s+29/i;
    const show = /нейро.ноч|neuro[ -]?night|в уч[её]ном обществе|in a learned society|21:30|22:50/i;
    return jan29.test(date) && show.test(date + ' ' + row.title);
  }
  // Keep #afisha useful when the editor publishes a subsequent date.
  function showArchiveBanner() {
    banner.hidden = !!otherShows;
    if (otherShows) {
      banner.removeAttribute('id');
      otherShows.id = 'afisha';
    }
    for (const a of document.querySelectorAll('header a[href$="#afisha"],footer a[href$="#afisha"]')) {
      a.textContent = otherShows ? (en ? 'Showtimes' : 'Афиша') : (en ? 'Archive' : 'Архив');
    }
  }
  function archiveNight() {
    const archiveLabel = en ? 'Performance archive' : 'Архив показов';
    const details = one('[data-night-show]');
    document.querySelectorAll('[data-night-past]').forEach(el => {
      el.textContent = el.dataset.nightPast;
    });
    if (details) {
      document.title = (en ? 'Past performance' : 'Показ прошёл') + ' · ' + document.title;
      const action = details.querySelector('.actions');
      const link = document.createElement('a');
      link.className = 'primary';
      link.href = locale + '#neuro-night-2027';
      link.textContent = archiveLabel;
      const ticket = action.querySelector('[data-night-ticket]');
      const focused = ticket && document.activeElement === ticket;
      ticket?.remove();
      action.prepend(link);
      if (focused) link.focus({preventScroll:true});
    }
    if (!banner) return;
    const hadFocus = banner.querySelector('.alertLink').contains(document.activeElement);
    banner.classList.add('night-past');
    banner.setAttribute('aria-label', en ? 'Past performances' : 'Прошедшие показы');
    banner.querySelector('.k-tools')?.remove();
    const jump = document.createElement('a');
    jump.href = '#neuro-night-2027';
    jump.textContent = archiveLabel + ' ↓';
    banner.querySelector('.alertLink').replaceChildren(jump);
    showArchiveBanner();
    if (hadFocus) (otherShows?.querySelector('a') || jump).focus({preventScroll:true});
    addNightToArchive();
  }
  function addNightToArchive() {
    if (!banner || !night.ended() || one('#neuro-night-2027')) return;
    const article = one('#night-record').content.cloneNode(true);
    historyList.append(article);
  }
  if (night) {
    // Ticket controls are inert until the deadline has been checked.
    for (const tpl of document.querySelectorAll('template[data-night-sales]')) {
      if (night.ended()) tpl.remove();
      else tpl.replaceWith(tpl.content);
    }
    function blockLateSale(e) {
      if (night.ended() && e.target.closest('[data-night-ticket]')) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
    for (const type of ['click','auxclick']) document.addEventListener(type, blockLateSale, true);
    night.onEnd(archiveNight);
  }
  if(onApp||(!list&&!historyList))return;
  const editor='https://robot-kashtanka-teatr.devotedsnipe8.chatgpt.site';
  const make=(tag,value,cls)=>{
    const el=document.createElement(tag);
    if(value)el.textContent=value;
    if(cls)el.className=cls;
    return el;
  };
  function link(row,text) {
    if(!/^https:\/\//i.test(row.url))return document.createTextNode(text);
    const a=make('a',text);
    a.href=row.url;a.rel='noopener noreferrer';a.target='_blank';
    return a;
  }
  function updatePress(rows) {
    const translations=new Map([...list.querySelectorAll('article')].map(el=>[el.querySelector('a')?.href||'',el.dataset.translation]));
    const years=new Set();
    const articles=rows.sort((a,b)=>b.date.localeCompare(a.date)).map(row=>{
      const card=make('article'),meta=make('div','','meta'),body=make('div'),title=make('h2');
      const [year,month,day]=row.date.split('-');
      const date=month?new Intl.DateTimeFormat(en?'en-GB':'ru-RU',{
        day:day?'numeric':undefined,month:'long',year:'numeric',timeZone:'UTC'
      }).format(Date.UTC(+year,+month-1,+(day||1))).replace(/ г\.$/,''):year;
      const time=make('time',date);
      time.dateTime=row.date;
      meta.append(time,make('span',row.kind));
      const headline=link(row,row.title);
      title.append(headline);
      body.append(make('p',row.outlet,'outlet'),title,make('p',row.summary));
      card.dataset.translation=translations.get(headline.href||'')||'';
      card.dataset.year=year;card.dataset.kind=row.kind;
      window.linkPeople?.(body.lastElementChild);
      card.append(meta,body);
      years.add(year);
      return card;
    });
    const select=one('#year'),selected=select.value;
    select.replaceChildren(select.options[0],...[...years].map(y=>new Option(y,y)));
    if(years.has(selected))select.value=selected;
    list.replaceChildren(...articles);
    document.dispatchEvent(new Event('press:updated'));
  }
  function updateGallery(rows) {
    const gallery=one('#photos');
    if(!gallery||one('#photo-viewer[open]'))return;
    const bar=gallery.querySelector('.thumbnails');
    const images=rows.filter(r=>/^\/(stage\/[\w.-]+|media\/(en\/)?[0-9a-f-]+\.(png|webp|jpg))$/.test(r.src));
    gallery.hidden=!images.length;
    if(!images.length)return;
    bar.replaceChildren(...images.map(r=>{
      const thumb=make('a'),img=make('img');
      thumb.href=r.src.startsWith('/stage/')?r.src:editor+(en?'/en':'')+r.src;
      thumb.dataset.caption=r.caption;
      img.alt=r.alt;img.loading='lazy';img.src=thumb.href;thumb.append(img);
      return thumb;
    }));
    bar.firstElementChild.addEventListener('click',e=>e.preventDefault(),{once:true});bar.firstElementChild.click();
  }
  function updateEvents(rows){
    function show(r) {
      const el=make('article');
      el.append(make('p',r.date,'date dateline'),make('h3',r.title),make('p',r.summary));
      window.linkPeople?.(el.lastElementChild);
      if(r.url)el.append(link(r,r.label||(en?'Details':'Подробнее')));
      return el;
    }
    const current = rows.find(r => r.upcoming && isNight(r));
    const others = rows.filter(r => r.upcoming && !isNight(r));
    if (banner && others.length) {
      otherShows = make('section','','content playbill');
      const group = make('div','','route');
      group.append(make('h2',en?'Upcoming performances':'Ближайшие показы'),...others.map(show));
      otherShows.append(group);
      banner.after(otherShows);
    }
    if (banner && night) {
      if (!night.ended()) {
        banner.hidden = !current;
        if (current?.url && /^https:\/\//i.test(current.url)) {
          const button = link(current,current.label || (en?'Tickets':'Билеты'));
          button.className = 'section-cta notify-cta';
          button.dataset.nightTicket = '';
          banner.querySelector('.alertLink').replaceChildren(button);
        }
        if (!current && otherShows) {
          banner.removeAttribute('id');
          otherShows.id = 'afisha';
        }
      } else {
        // The editor can reply after the clock switched the page.
        showArchiveBanner();
      }
    }
    const archive = rows.filter(r => !r.upcoming && !isNight(r));
    historyList.replaceChildren(historyList.querySelector('h2'), ...archive.map(show));
    if (night) addNightToArchive();
  }

// Project-owned public data only. Keep static pages as a fallback when offline.
function applyEditionText(data){
 const base=data.defaults;
 if(!base||!Array.isArray(data.texts))return;
 const q=s=>document.querySelector(s);
 const put=(el,value)=>{if(el&&typeof value==='string')el.textContent=value};
 if(data.description!==base.description){
  put(q('#more .about-edition')||q('.press-head p')||q('.press-intro p'),data.description);
  const meta=q('meta[name=description]');if(meta)meta.content=data.description;
 }
 if(!q('#playbill'))return;
 if(data.title!==base.title){put(q('h1'),data.title);document.title=data.title}
 const norm=t=>t.replace(/\s+/g,' ').trim();
 const walk=document.createTreeWalker(q('main')||document.body,NodeFilter.SHOW_TEXT);
 const nodes=[];
 for(let n=walk.nextNode();n;n=walk.nextNode())if(norm(n.data)&&!n.parentElement.closest('script,style,svg,template,dialog,form'))nodes.push(n);
 const used=new Set();
 data.texts.forEach((value,i)=>{
  const original=base.texts[i];
  if(typeof value!=='string'||!original)return;
  const node=nodes.find(n=>!used.has(n)&&norm(n.data)===norm(original));
  if(node)used.add(node);
  if(value===original)return;
  if(node){node.data=node.data.replace(node.data.trim(),value);return}
  if(i===1&&q('h1+p:not(.directors)')){put(q('h1+p:not(.directors)'),value);return}
  const block=i<2?q('h1')?.parentElement:i<10?q('#scenes'):i===data.texts.length-1?q('#playbill'):i>=25&&q('#performance')||q('#history');
  if(block){const p=document.createElement('p');put(p,value);block.append(p)}
 });
 const links=q('#more .sources');
 if(links&&Array.isArray(data.links)){
  const items=data.links.filter(r=>/^https:\/\//i.test(r.url)).map(r=>{
   const li=document.createElement('li'),a=document.createElement('a');a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';
   for(const [key,cls] of [['title','source-title'],['outlet','source-type']]){const span=document.createElement('span');span.className=cls;put(span,r[key]);a.append(span)}
   li.append(a);return li;
  });
  links.replaceChildren(...items)
 }
}
  fetch(editor+locale+'api/published',{credentials:'omit',referrerPolicy:'no-referrer'})
    .then(r=>r.status===200?r.json():null)
    .then(data=>{
      if(!data)return;
      applyEditionText(data);
      if(list&&Array.isArray(data.press))updatePress(data.press);
      if(historyList&&Array.isArray(data.events))updateEvents(data.events);
      if(historyList&&Array.isArray(data.photos))updateGallery(data.photos);
    })
    .catch(()=>{ /* Keep the last checked static edition if the editor is unavailable. */ });
})();
