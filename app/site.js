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
      if (/^#(?:saved|read=[a-z0-9.]{1,1400})$/.test(location.hash)) target.hash = location.hash;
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
    return jan29.test(date) && show.test(date + ' ' + row.title + ' ' + row.summary);
  }
  // Keep #afisha useful when the editor publishes a subsequent date.
  function showArchiveBanner() {
    one('[data-editor-anchor]')?.remove();
    banner.id = 'afisha';
    banner.querySelector('.night-edition')?.remove();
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
  if (!list && !historyList) return;
  const language = en ? 'en' : 'ru';
  const editor='https://robot-kashtanka-teatr.devotedsnipe8.chatgpt.site';
  const make=(tag,value,cls)=>{
    const el=document.createElement(tag);
    if(value)el.textContent=value;
    if(cls)el.className=cls;
    return el;
  };
  function link(row,text) {
    if(!row.url)return document.createTextNode(text);
    const a=make('a',text);
    a.href=row.url;a.rel='noopener noreferrer';a.target='_blank';
    return a;
  }
  const translations = new Map([...document.querySelectorAll('.pressList article')]
    .map(el => [el.querySelector('a')?.href, el.dataset.translation]));
  function updatePress(rows) {
    const years=new Set();
    const articles=rows.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(row=>{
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
      if (!row.url && row.date==='2023-10-24' && /territory|территори/i.test(row.title)) card.dataset.pressKey='kids2023';
      card.dataset.year=year;card.dataset.kind=row.kind;
      window.linkPeople?.(body.lastElementChild);
      card.append(meta,body);
      years.add(year);
      return card;
    });
    const select=one('#year'),selected=select.value || new URLSearchParams(location.search).get('year');
    select.replaceChildren(select.options[0],...[...years].map(y=>new Option(y,y)));
    if(years.has(selected))select.value=selected;
    list.replaceChildren(...articles);
    document.dispatchEvent(new Event('press:updated'));
  }

  // /stage files are bundled at the root of /app/. Upload IDs are immutable.
  const bundled = /^\/stage\/(?:performance\.jpg|company\.jpg|kashtanka-unitree\.png|georges\.png)$/;
  const uploaded = /^\/media\/(en\/)?[0-9a-f-]{36}\.(?:jpg|png|webp)$/;
  function photoURL(src, code) {
    if (bundled.test(src)) return onApp ? new URL(src.slice(7), location.href).href : src;
    const match = uploaded.exec(src);
    if (match && !!match[1] === (code === 'en')) return editor + (code === 'en' ? '/en' : '') + src;
  }

  const viewer = one('#photo-viewer');
  let pendingPhotos;
  viewer?.addEventListener('close', () => {
    if (pendingPhotos) updateGallery(pendingPhotos);
  });
  function updateGallery(rows) {
    const gallery = one('#photos');
    if (!gallery) return;
    if (viewer?.open) { pendingPhotos = rows; return; }
    pendingPhotos = null;
    const bar = gallery.querySelector('.thumbnails');
    const main = gallery.querySelector('.full-photo');
    const selected = bar.querySelector('[aria-current][data-picked]')?.href;
    function select(thumb) {
      gallery.hidden = !thumb;
      if (!thumb) return;
      thumb.setAttribute('aria-current','true');
      main.href = thumb.href;
      const img = main.querySelector('img');
      img.referrerPolicy = 'no-referrer';
      img.alt = thumb.firstChild.alt;
      img.src = thumb.href;
      const caption = gallery.querySelector('figcaption');
      caption.textContent = thumb.dataset.caption;
      window.linkPeople?.(caption);
    }
    const thumbs = rows.map(row => {
      const thumb = make('a'), img = make('img');
      thumb.href = photoURL(row.src, language);
      thumb.dataset.caption = row.caption;
      if (thumb.href === selected) thumb.dataset.picked = '';
      thumb.addEventListener('click',() => { thumb.dataset.picked = ''; });
      img.alt = row.alt;
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => {
        if (!bar.contains(thumb)) return;
        if (onApp && uploaded.test(row.src)) {
          navigator.serviceWorker?.controller?.postMessage({type:'broken-photo',url:thumb.href});
        }
        thumb.remove();
        if (thumb.hasAttribute('aria-current')) select(bar.firstElementChild);
      };
      img.src = thumb.href;
      thumb.append(img);
      return thumb;
    });
    bar.replaceChildren(...thumbs);
    select(thumbs.find(t => t.href === selected) || thumbs[0]);
  }

  const sales = banner?.querySelector('.alertLink').cloneNode(true);
  const agenda = [...document.querySelectorAll('header a[href$="#afisha"],footer a[href$="#afisha"]')];
  const labels = agenda.map(a => a.textContent);
  function updateEvents(rows) {
    function show(row) {
      const card = make('article');
      card.append(make('p',row.date,'date dateline'),make('h3',row.title),make('p',row.summary));
      window.linkPeople?.(card.lastElementChild);
      if (row.url) card.append(link(row,row.label || (en ? 'Details' : 'Подробнее')));
      return card;
    }
    const upcoming = rows.filter(r => r.upcoming);
    const current = upcoming.filter(isNight);
    const others = upcoming.filter(r => !isNight(r));
    otherShows?.remove();
    otherShows = null;
    if (banner && others.length) {
      otherShows = make('section','','content playbill');
      const group = make('div','','route');
      group.append(make('h2',en ? 'Upcoming performances' : 'Ближайшие показы'),...others.map(show));
      otherShows.append(group);
      banner.after(otherShows);
    }
    if (banner && night) {
      // The deadline wins even when revalidating a saved edition after midnight.
      if (night.ended()) showArchiveBanner();
      else {
        banner.hidden = !current.length;
        banner.id = current.length ? 'afisha' : '';
        document.querySelectorAll('[data-editor-anchor]').forEach(el => el.remove());
        if (!current.length && otherShows) otherShows.id = 'afisha';
        if (!current.length && !otherShows) {
          const anchor = make('span');
          anchor.id = 'afisha';
          anchor.dataset.editorAnchor = '';
          historyList.before(anchor);
        }
        agenda.forEach((a,i) => {
          a.textContent = current.length ? labels[i] :
            others.length ? (en ? 'Showtimes' : 'Афиша') : (en ? 'Archive' : 'Архив');
        });
        const alert = banner.querySelector('.alertLink');
        const buttons = current.filter(r => r.url).map(r => {
          const button = link(r,r.label || (en ? 'Tickets' : 'Билеты'));
          button.className = 'section-cta notify-cta';
          button.dataset.nightTicket = '';
          return button;
        });
        alert.replaceChildren(...(buttons.length ? buttons : sales.cloneNode(true).childNodes));
        banner.querySelector('.night-edition')?.remove();
        const info = make('div','','night-edition');
        for (const r of current) {
          info.append(make('strong',r.title),make('p',r.date),make('p',r.summary));
        }
        if (current.length) banner.querySelector('.place').append(info);
      }
    }
    const archive = rows.filter(r => !r.upcoming && !isNight(r));
    historyList.replaceChildren(historyList.querySelector('h2'),...archive.map(show));
    if (night) addNightToArchive();
  }

  // Field order follows worker/config{,-en}.json. Keep original nodes for rollback,
  // including links to creators, without replacing the clock-controlled night text.
  function textSlot(el) {
    if (!el) return () => {};
    const original = [...el.childNodes];
    return value => {
      if (value == null) el.replaceChildren(...original);
      else {
        el.textContent = value;
        if (el.tagName !== 'A') window.linkPeople?.(el);
      }
    };
  }
  function extraAfter(selector) {
    const paragraph = make('p');
    return value => {
      if (value == null) { paragraph.remove(); return; }
      paragraph.textContent = value;
      window.linkPeople?.(paragraph);
      one(selector)?.after(paragraph);
    };
  }
  const all = selector => [...document.querySelectorAll(selector)];
  function creditSlot(el) {
    const a = el?.querySelector('a');
    return textSlot(a && a.textContent === el.textContent ? a : el);
  }
  const [cast,crew] = all('#cast .roster');
  const fields = historyList ? [
    textSlot(one('.coverText .pretitle')), extraAfter('.coverText h1'),
    textSlot(one('#scenes-title')), extraAfter('#scenes-title'),
    ...all('#scenes .scene h3, #scenes .scene p').map(textSlot),
    textSlot(one('.coverText h1')), extraAfter('#history-title'),
    ...all('#history .stage-copy h3, #history .stage-copy p').map(textSlot),
    textSlot(one('#cast h3')),
    ...[...cast?.children || []].map(creditSlot),
    textSlot(all('#cast h3')[1]),
    ...[...crew?.children || []].slice(2).map(creditSlot), // Skip the fixed author credit.
    textSlot(one('#playbill-title'))
  ] : [];
  const initialTitle = document.title;
  const meta = one('meta[name=description]');
  const initialDescription = meta?.content;
  const description = one('#more .about-edition') || one('.journalHead > p');
  const intro = textSlot(description);
  const pressKit = description?.querySelector('.kit');
  function applyEditionText(data) {
    const base = data.defaults;
    const changed = data.description !== base.description;
    intro(changed ? data.description : null);
    if (changed && pressKit) description.append(make('br'),pressKit);
    if (meta) meta.content = changed ? data.description : initialDescription;
    if (!historyList) return;
    const renamed = data.title !== base.title;
    document.title = renamed ? data.title : initialTitle;
    fields.forEach((put,i) => {
      const value = data.texts[i];
      put(value !== base.texts[i] ? value : i === 10 && renamed ? data.title : null);
    });
    const sources = one('#more .sources');
    if (sources) sources.replaceChildren(...data.links.map(row => {
      const item = make('li'), a = link(row,'');
      a.append(make('span',row.title,'source-title'),make('span',row.outlet,'source-type'));
      item.append(a);
      return item;
    }));
  }

  function https(value) {
    try {
      const url = new URL(value);
      return /^https:\/\//i.test(value) && !url.username && !url.password;
    } catch { return false; }
  }
  // Reject incomplete responses before touching either the DOM or persistent storage.
  function valid(data, code) {
    const string = s => typeof s === 'string' && !!s.trim();
    const texts = d => d && string(d.title) && string(d.description) &&
      Array.isArray(d.texts) && d.texts.length === 40 && d.texts.every(string);
    const rows = (key,max,names,check) => Array.isArray(data[key]) &&
      data[key].length <= max && data[key].every(r => r && !r.hidden &&
        names.every(name => string(r[name])) && check(r));
    const optionalURL = r => r.url == null || r.url === '' || (typeof r.url === 'string' && https(r.url));
    return texts(data) && texts(data.defaults) && Number.isFinite(Date.parse(data.published)) &&
      rows('events',150,['date','title','summary'],r => (r.upcoming === undefined || typeof r.upcoming === 'boolean') &&
        (!r.label || typeof r.label === 'string') && optionalURL(r)) &&
      rows('links',50,['title','outlet','url'],r => https(r.url)) &&
      rows('photos',70,['src','alt','caption'],r => photoURL(r.src,code)) &&
      rows('press',400,['date','kind','title','outlet','summary'],r =>
        /^(19|20)\d\d(-(?:0[1-9]|1[012])(-(?:0[1-9]|[12]\d|3[01]))?)?$/.test(r.date) &&
        (r.date.length !== 10 || new Date(r.date).toISOString().startsWith(r.date)) && optionalURL(r));
  }

  const key = code => 'kashtanka:published:v1:' + code;
  function saved(code) {
    try {
      const data = JSON.parse(localStorage.getItem(key(code)));
      if (valid(data,code)) return data;
    } catch { /* Storage can be unavailable or corrupt. */ }
  }
  let rendered;
  function render(data) {
    if (!data) return;
    if (rendered?.published === data.published) {
      // A failed thumbnail can be retried after reconnecting without a new publication.
      if (historyList && all('#photos .thumbnails a').length !== data.photos.length) updateGallery(data.photos);
      return;
    }
    applyEditionText(data);
    if (list) updatePress(data.press);
    if (historyList) {
      updateEvents(data.events);
      updateGallery(data.photos);
    }
    rendered = data;
  }

  async function refresh(code) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const url = editor + (code === 'en' ? '/en' : '') + '/api/published';
      const response = await fetch(url, {credentials:'omit',referrerPolicy:'no-referrer',
        cache:'no-store',redirect:'error',signal:controller.signal});
      // 204 means no publication yet. Never erase a working edition on failure.
      if (response.status !== 200) return;
      const data = await response.json();
      if (!valid(data,code)) return;
      const previous = saved(code);
      const newest = previous && Date.parse(previous.published) > Date.parse(data.published) ? previous : data;
      if (code === language && !(Date.parse(rendered?.published) > Date.parse(newest.published))) render(newest);
      if (previous?.published !== newest.published) {
        try { localStorage.setItem(key(code),JSON.stringify(newest)); } catch { /* Quota or privacy mode. */ }
      }
      if (onApp && navigator.serviceWorker) {
        navigator.serviceWorker.ready.then(reg => reg.active?.postMessage({
          type:'published-photos',code,urls:newest.photos.filter(r => uploaded.test(r.src)).map(r => photoURL(r.src,code))
        })).catch(() => {});
      }
    } catch { /* Keep the cached or bundled edition. */ }
    finally { clearTimeout(timer); }
  }
  let running = false;
  async function sync() {
    if (running || navigator.onLine === false) return;
    running = true;
    try {
      await Promise.all(onApp ? [refresh(language),refresh(en ? 'ru' : 'en')] : [refresh(language)]);
    } finally { running = false; }
  }
  // Deferred gallery, press filters and people links must be ready for a cache hit.
  document.addEventListener('DOMContentLoaded', () => {
    render(saved(language));
    sync();
    addEventListener('online',sync);
    addEventListener('pageshow',event => { if (event.persisted) sync(); });
    document.addEventListener('visibilitychange',() => { if (!document.hidden) sync(); });
    setInterval(() => { if (!document.hidden && navigator.onLine) sync(); },300000);
  },{once:true});
})();
