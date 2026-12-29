(() => {
  'use strict';
  const one = s => document.querySelector(s);
  const form=one('form.tools'), q=one('#q'), kind=one('#kind'), year=one('#year');
  if (!form || !q || !kind || !year) return;
  const en=document.documentElement.lang==='en';
  const t=(ru,eng)=>en?eng:ru;
  const site='https://kashtanka-artist.ru';
  const key='kashtanka-artist.ru.press.v1';
  const lang=one(en?'a[hreflang=ru]':'a[hreflang=en]');
  const original=lang?.href;
  const params=new URLSearchParams(location.search);
  const norm=v=>v.toLowerCase().replaceAll('ё','е').replaceAll('ë','e').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const storageNote=t('Сохранено только до закрытия страницы. Хранилище браузера недоступно.',
    'Browser storage is unavailable. Bookmarks will last until you leave this page.');
  // A public source URL identifies the same article across locales, edits and reordering.
  function articleKey(card) {
    const href=card.querySelector('h2 a[href]')?.href;
    if (!href) return card.dataset.pressKey || null;
    let n=2166136261;
    for (const ch of href) n=Math.imul(n^ch.charCodeAt(0),16777619);
    return (n>>>0).toString(36);
  }
  const valid=id=>typeof id==='string' && /^[a-z0-9]{1,10}$/.test(id);
  function read(value) {
    try {
      const ids=JSON.parse(value);
      if(Array.isArray(ids))return new Set(ids.filter(valid));
    } catch {}
    return new Set();
  }
  let saved=new Set(),volatile=false,rows=[];
  try {saved=read(localStorage.getItem(key))} catch {volatile=true}
  const toolbar=document.createElement('div');
  toolbar.className='shelf-tools relay-row';
  toolbar.setAttribute('role','group');
  toolbar.setAttribute('aria-label',t('Подборки прессы','Reading lists'));
  const note=document.createElement('div');
  note.className='shelf-note'; note.setAttribute('role','status');
  form.after(toolbar,note);
  function addButton(handler) {
    const b=document.createElement('button');
    b.type='button'; b.className='relay-action'; b.onclick=handler;
    toolbar.append(b); return b;
  }
  let mode,received;
  function fromHash() {
    const list=location.hash.match(/^#read=([a-z0-9.]{1,1400})$/);
    received=new Set(list?list[1].split('.').filter(valid):[]);
    mode=received.size?'received':location.hash==='#saved'?'saved':'all';
  }
  fromHash();
  const filter=addButton(()=>{
    mode=mode==='saved'?'all':'saved';
    if (mode!=='saved' && received.size) mode='received';
    update();
  });
  filter.classList.add('shelf-filter');
  const exit=addButton(()=>{mode='all';received.clear();update()});
  exit.textContent=t('Все публикации','All articles');
  const share=addButton(()=>{
    const ids=Array.from(new Set(rows.filter(r=>!r.node.hidden && saved.has(r.id)).map(r=>r.id)));
    if (ids.length && window.showReadingList) {
      window.showReadingList(t('Подборка прессы','Reading list'),site+(en?'/en/':'/')+'press/#read='+ids.join('.'),
        t('В ссылке только выбранные публикации ('+ids.length+'). У получателя они откроются отдельно от его закладок.',
          'Only the selected articles ('+ids.length+') are included. They open separately from the recipient’s bookmarks.'));
    }
  });
  function bind() {
    rows=[...document.querySelectorAll('.pressList article')].map(node=>{
      node.querySelector('.shelf-save')?.remove();
      const index=norm([node.textContent,node.dataset.translation||'',node.dataset.year].join(' '));
      const id=articleKey(node);
      const title=node.querySelector('h2')?.textContent.trim()||'';
      if (!valid(id)) return {node,index,id:null};
      const b=document.createElement('button');
      b.className='shelf-save relay-action'; b.type='button';
      b.innerHTML='<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M4 2h12v17l-6-4-6 4Z"/></svg><span></span>';
      node.lastElementChild.append(b);
      b.onclick=()=>{
        const next=rows.find(r=>!r.node.hidden && r.id!==id && r.b)?.b;
        if (saved.has(id)) saved.delete(id); else saved.add(id);
        try {localStorage.setItem(key,JSON.stringify([...saved]));volatile=false} catch {volatile=true}
        update();
        if(node.hidden)(next||filter).focus({preventScroll:true});
      };
      return {node,index,id,b,title};
    });
  }
  for(const f of [q,kind,year])f.value=params.get(f.id)||'';
  const position=Number(params.get('filter'));
  if(Number.isInteger(position)&&position>0&&position<kind.length)kind.selectedIndex=position;
  let managed=['#saved','#read='].some(p=>location.hash.startsWith(p));
  function writeState() {
    const here=new URL(location.href);
    here.searchParams.delete('filter');
    for(const f of [q,kind,year])f.value?here.searchParams.set(f.id,f.value):here.searchParams.delete(f.id);
    if(mode!=='all'||managed)here.hash=mode==='received'?'read='+[...received].join('.'):mode==='saved'?'saved':'';
    managed=mode!=='all';
    if(/^https?:$/.test(here.protocol) && here.href!==location.href)try{history.replaceState(history.state,'',here)}catch{}
    switchLanguage();
  }
  function switchLanguage() {
    if (!original) return;
    const target=new URL(original);
    for (const f of [q,year])f.value?target.searchParams.set(f.id,f.value):target.searchParams.delete(f.id);
    if(kind.selectedIndex>0)target.searchParams.set('filter',String(kind.selectedIndex));
    else target.searchParams.delete('filter');
    target.hash=mode==='saved'?'saved':mode==='received'?'read='+[...received].join('.'):'';
    lang.href=target.href;
  }
  const empty=one('#empty'), emptyTitle=empty.querySelector('h2'), emptyHelp=empty.querySelector('p');
  const noMatches=[emptyTitle.textContent,emptyHelp.textContent];
  function update() {
    const words=norm(q.value).split(' ').filter(Boolean).map(w=>w.length>4?w.replace(/(ый|ий|ая|ое|ого|ому|ые|ых|ой|ую|ом|ем|ами|ах|ях|а|ы|я|е|у|ю|и)$/,''):w);
    let total=0,count=0,bookmarks=0,selected=0;
    for (const {node,index,id,b,title} of rows) {
      const kept=saved.has(id);
      if(kept) bookmarks++;
      if(b) {
        const label=kept?t('В закладках','Saved'):t('На потом','Read later');
        b.setAttribute('aria-pressed',String(kept));
        b.setAttribute('aria-label',label+' · '+title);
        b.lastElementChild.textContent=label;
      }
      const include=mode==='all'||(mode==='saved'?kept:received.has(id));
      if (include)total++;
      node.hidden=!include||!!((kind.value&&kind.value!==node.dataset.kind)||(year.value&&year.value!==node.dataset.year)||!words.every(w=>index.includes(w)));
      if(!node.hidden){count++;if(kept)selected++}
    }
    filter.textContent=t('Мои закладки','Bookmarks')+' · '+bookmarks;
    filter.setAttribute('aria-pressed',String(mode==='saved'));
    exit.hidden=mode==='all';
    share.hidden=mode!=='saved'||!selected||!window.showReadingList||selected>120;
    share.textContent=t('Поделиться','Share')+' · '+selected;
    one('#matches').textContent=count===total?t('Материалов · ','Articles · ')+count:
      t('Найдено ','Found ')+count+t(' из ',' of ')+total;
    note.textContent=[volatile?storageNote:'',
      mode==='received'?t('Вам прислали подборку. Нажмите «На потом», чтобы добавить статью в свои закладки.',
        'Shared reading list. Choose Read later to add an article to your bookmarks.'):'',
      mode==='received'&&total<received.size?t('Некоторых публикаций больше нет в списке.','Some articles are no longer listed.'):'',
      mode==='saved'&&bookmarks?t('Закладки хранятся в этом браузере. В подборку попадут только видимые статьи.',
        'Bookmarks stay in this browser. Only visible articles are shared.'):'',
      mode==='saved'&&selected>120?t('Сократите подборку с помощью фильтров.','Use filters to narrow the selection.'):''
    ].filter(Boolean).join(' ');
    empty.hidden=count!==0;
    const msg=mode==='saved'&&!total?[t('Пока нет закладок','No bookmarks yet'),t('Откройте все публикации и нажмите «На потом».','Open all articles and choose Read later.')]:
      mode==='received'&&!total?[t('Подборка недоступна','Reading list unavailable'),t('Посмотрите все публикации.','Browse all articles instead.')]:noMatches;
    emptyTitle.textContent=msg[0];emptyHelp.textContent=msg[1];
    writeState();
  }
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',update);
  form.addEventListener('reset',e=>{e.preventDefault();q.value=kind.value=year.value='';update()});
  document.addEventListener('press:updated',()=>{bind();update()});
  ['focus','pointerdown','click','contextmenu'].forEach(event=>lang?.addEventListener(event,switchLanguage));
  window.addEventListener('hashchange',()=>{fromHash();update()});
  window.addEventListener('storage',e=>{
    if(!volatile && (e.key===key || e.key===null)){saved=read(e.newValue);update()}
  });
  bind();update();
})();
