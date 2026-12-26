(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const one = selector => document.querySelector(selector);
  const production = 'https://kashtanka-artist.ru';
  const onApp = location.pathname.includes('/app/') || window.Android;
  const locale = en ? '/en/' : '/';
  const lang = document.querySelector('a[hreflang="'+(en?'ru':'en')+'"]');
  const original = lang && lang.href;
  const sections = 'top team cast afisha history photos scenes backstage playbill more together works about media stage letter press announcements'.split(' ');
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
  const list=one('.pressList'), historyList=one('#playbill .route');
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
    bar.firstElementChild.click();
  }
  function updateEvents(rows){
    function show(r) {
      const el=make('article');
      el.append(make('p',r.date,'date dateline'),make('h3',r.title),make('p',r.summary));
      window.linkPeople?.(el.lastElementChild);
      if(r.url)el.append(link(r,r.label||(en?'Details':'Подробнее')));
      return el;
    }
    const future=rows.filter(r=>r.upcoming);
    const current=future.find(r=>/29 (января|January) 2027/i.test(r.date)&&/нейро.ноч|neuro night/i.test(r.title));
    const banner=one('#afisha');
    if(banner) {
      banner.hidden=!current;
      if(current?.url&&/^https:\/\//i.test(current.url)){
        const action=one('.alertLink');
        const button=link(current,current.label||(en?'Details':'Подробнее'));
        button.className='section-cta';action.replaceChildren(button);
      }
      const others=future.filter(r=>r!==current);
      if(others.length){
        const block=make('section','','content playbill');
        const group=make('div','','route');
        group.append(make('h2',en?'Upcoming performances':'Ближайшие показы'),...others.map(show));
        block.append(group);
        banner.after(block);
        if(!current){banner.removeAttribute('id');block.id='afisha';}
      }
    }
    historyList.replaceChildren(historyList.querySelector('h2'),...rows.filter(r=>!r.upcoming).map(show));
  }
  fetch(editor+locale+'api/published',{credentials:'omit',referrerPolicy:'no-referrer'})
    .then(r=>r.status===200?r.json():null)
    .then(data=>{
      if(!data)return;
      if(list&&Array.isArray(data.press))updatePress(data.press);
      if(historyList&&Array.isArray(data.events))updateEvents(data.events);
      if(historyList&&Array.isArray(data.photos))updateGallery(data.photos);
    })
    .catch(()=>{ /* Keep the last checked static edition if the editor is unavailable. */ });
})();
