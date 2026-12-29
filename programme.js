// Programme for In a Learned Society. No visitor data is sent or persisted here.
(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (ru, english) => en ? english : ru;
  const one = (s, node=document) => node.querySelector(s);
  const all = (s, node=document) => Array.from(node.querySelectorAll(s));
  const chapters = all('[data-chapter]');
  const contents = one('#contents');
  const language = one('.k-bar [hreflang]');
  const previous = one('#prev'), next = one('#next');
  const memory = one('#memory');
  const params = new URLSearchParams(location.search);
  const night = window.neuroNight;
  const show = t('В учёном обществе','In a Learned Society');
  const slot = ['2130','2250'].includes(params.get('slot')) ? params.get('slot') : '2130';

  function changePage(moveFocus) {
    const key = location.hash.slice(1);
    const index = Math.max(0,chapters.findIndex(s=>s.dataset.chapter===key));
    contents.open = false;
    chapters.forEach((s,i)=>s.hidden = i!==index);
    all('nav a',contents).forEach((a,i)=>{
      if(i===index) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    const turn = (link,i,back)=>{
      const dest = chapters[(i+chapters.length)%chapters.length];
      const arrow = document.createElement('span'), title = document.createElement('span');
      arrow.setAttribute('aria-hidden','true');
      arrow.className='arrow'; arrow.textContent=back?'←':'→';
      title.textContent=one('h2',dest).textContent;
      link.href='#'+dest.dataset.chapter;
      link.setAttribute('aria-label',title.textContent);
      link.replaceChildren(...(back ? [arrow,title] : [title,arrow]));
    };
    turn(previous,index-1,true); turn(next,index+1,false);
    if (moveFocus) {
      one('h2',chapters[index]).focus({preventScroll:true});
      window.scrollTo(0,0);
    }
    if(chapters[index].dataset.chapter==='after') draw();
    updateLanguage();
  }
  function updateLanguage() {
    const link = new URL(language.href);
    link.hash = chapters.find(s=>!s.hidden)?.dataset.chapter || 'eyes';
    const selected = one('[name=time]:checked');
    if (selected) link.searchParams.set('slot',selected.value);
    language.href=link;
  }
  // Keep the current chapter even after the shared language handler has run.
  ['focus','pointerdown','click','contextmenu'].forEach(event=>language.addEventListener(event,updateLanguage));
  window.addEventListener('hashchange',()=>changePage(true));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && contents.open){contents.open=false;one('summary',contents).focus()}
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!contents.contains(e.target)) contents.open=false;
    if(a?.dataset.memory){memory.value=a.dataset.memory;draw()}
    if(a?.getAttribute('href')?.startsWith('#') && a.hash===location.hash) changePage(true);
  });
  all('[data-eye]').forEach(button=>button.onclick=()=>{
    const eye=button.dataset.eye;
    one('#scene').classList.toggle('closeup',eye==='dog');
    all('[data-eye]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    all('[data-look]').forEach(el=>el.hidden=el.dataset.look!==eye);
  });
  function choose(group,index) {
    const buttons=all('.choose button',group);
    buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    all('[data-choice]',group).forEach((el,i)=>el.hidden=i!==index);
  }
  all('[data-picker]').forEach(group=>{
    choose(group,0);
    group.addEventListener('click',e=>{
      const button=e.target.closest('.choose button');
      if(button) choose(group,all('.choose button',group).indexOf(button));
    });
  });

  function download(blob,filename){
    const url=URL.createObjectURL(blob), el=document.createElement('a');
    el.download=filename;el.href=url;document.body.append(el);el.click();el.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  const radios = all('.times input');
  const starts = {2130:Date.parse('2027-01-29T21:30:00+03:00'),2250:Date.parse('2027-01-29T22:50:00+03:00')};
  const alarm=one('#alarm'),info=one('#calendar-info'), help=info.textContent;
  const timeText = id=>id.slice(0,2)+':'+id.slice(2);
  const stamp = ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
  one('[name=time][value="'+slot+'"]').checked=true;
  let tick;
  function recheck(){
    clearTimeout(tick);
    const now=Date.now(),past=night.ended();
    const available=radios.filter(button=>{
      button.disabled=now>=starts[button.value]||past;
      if(button.disabled)button.checked=false;
      return !button.disabled;
    });
    if(available.length && !available.some(b=>b.checked)) available[0].checked=true;
    one('.plan').hidden=!available.length;
    one('#visit-live').hidden=available.length>0||past;
    one('#visit-end').hidden=!past;
    info.textContent=help;
    if(available.length){
      const selected=one('[name=time]:checked');
      const left=starts[selected.value]-now;
      for(const opt of alarm.options)opt.disabled=Number(opt.value)*60000>=left;
      if(alarm.selectedOptions[0]?.disabled)alarm.value='0';
      tick=setTimeout(recheck,Math.max(1,Math.min(60000,...available.map(b=>starts[b.value]-now))));
    }
    if(past && one('#past-stop')){
      const template=one('#past-stop'),group=template.parentElement;
      one('.choose',group).append(one('button',template.content));
      const last=one('article',template.content);last.hidden=true;group.append(last);template.remove();
      for (const b of radios) memory.add(new Option(t('29 января 2027','29 January 2027')+' · '+timeText(b.value),b.value));
      if(memory.value==='0' && params.has('slot'))memory.value=slot;
      draw();
    }
    updateLanguage();
  }
  radios.forEach(b=>b.addEventListener('change',recheck));
  window.addEventListener('pageshow',recheck);
  document.addEventListener('visibilitychange',recheck);
  // RFC 5545 limits physical lines to 75 octets, including the continuation space.
  function fold(line) {
    let n=0, result='';
    const enc=new TextEncoder();
    for(const char of line) {
      const len=enc.encode(char).length;
      if(n+len>75){result+='\r\n ';n=1}
      n+=len;result+=char;
    }
    return result;
  }
  one('#calendar').onclick=()=>{
    const id=one('[name=time]:checked')?.value, minutes=Number(alarm.value);
    if(!id || night.ended() || Date.now()>=starts[id]){recheck();return}
    if(minutes && starts[id]-minutes*60000<=Date.now()){recheck();info.textContent=t('Время напоминания уже прошло. Выберите другой вариант.','That reminder time has passed. Select another option.');return}
    const text=s=>s.replace(/[,;\\]/g,'\\$&').replace(/\n/g,'\\n');
    const link='https://kashtanka-artist.ru/'+(en?'en/':'')+'afisha/2027-01-29-'+id+'/';
    const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kashtanka//Programme//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
      'UID:20270129-'+id+'@kashtanka-artist.ru','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(starts[id]),
      'SUMMARY:'+show+' · '+t('Нейро-ночь','Neuro Night'),
      'LOCATION:'+text(t('Новое Пространство Театра Наций, Москва, Страстной бульвар, 12, стр. 2','New Space of the Theatre of Nations, 12 Strastnoy Boulevard, Building 2, Moscow')),
      'DESCRIPTION:'+text(timeText(id)+t(' по Москве. Билет приобретается отдельно.',' Moscow time. A separate ticket is required.')),'URL:'+link];
    if(minutes)rows.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT'+minutes+'M','DESCRIPTION:'+show,'END:VALARM');
    rows.push('END:VEVENT','END:VCALENDAR','');
    download(new Blob([rows.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}),'Kashtanka-20270129-'+id+'.ics');
    info.textContent=t('Сохраните событие из файла .ics в своём календаре.','Save the event from the .ics file in your calendar.');
  };

  const canvas=one('#postcard'), ctx=canvas.getContext('2d'),photo=one('#scene img');
  const recipient=one('#recipient'),note=one('#impression'),save=one('#save'),status=one('#card-status');
  function draw(){
    const who=recipient.value.trim().replace(/\s+/g,' ');
    const personal=note.value.trim().replace(/\s+/g,' ');
    const when=memory.value==='0'?'':memory.selectedOptions[0].textContent;
    const subject=t('Впечатления о спектакле «В учёном обществе»','Thoughts on In a Learned Society');
    one('#feedback').href='mailto:treplev.robot@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent([when,personal].filter(Boolean).join('\n\n'));
    if(!photo.naturalWidth||!ctx)return;
    const font=(size,bold=true)=>ctx.font=(bold?'700 ':'400 ')+size+'px Manrope, sans-serif';
    const fit=(s,y,size,width=1048)=>{
      font(size);
      while (size>20&&ctx.measureText(s).width>width)font(--size);
      ctx.fillText(s,76,y,width);
    };
    ctx.fillStyle='#241918';ctx.fillRect(0,0,1200,1500);
    ctx.drawImage(photo,0,0,1200,800);
    ctx.fillStyle='#ffb59e';fit(when||t('ПОСЛЕ ЗАНАВЕСА','AFTER THE CURTAIN'),892,34);
    ctx.fillStyle='#fff3ed';fit(who || show,1006,76);
    const msg=personal||t('Я запомнила стук своих лап. А ещё тишину в зале, когда мы с Жоржем посмотрели друг на друга.','I remember the tap of my paws. And how quiet the room went when Georges and I looked at each other.');
    function wrap(size){
      font(size,false);
      const result=[];let line='';
      for(const word of msg.split(' ')){
        if(line&&ctx.measureText(line+' '+word).width>1040){result.push(line);line=''}
        if(line)line+=' ';
        for(const ch of word){
          if(ctx.measureText(line+ch).width>1040){result.push(line);line=''}
          line+=ch;
        }
      }
      if(line)result.push(line);
      return result;
    }
    let size=48, lines=wrap(size);
    while(lines.length>4&&size>20) lines=wrap(--size);
    lines.forEach((s,i)=>ctx.fillText(s,76,1102+i*61));
    ctx.fillStyle='#ffb59e';fit(personal?t('Из зала · «В учёном обществе»','From the audience · In a Learned Society'):t('Твоя Каштанка','Yours, Kashtanka'),1370,39);
    ctx.fillStyle='#dfc8c0';font(28,false);ctx.fillText('kashtanka-artist.ru',76,1440);
    ctx.textAlign='right';ctx.fillText(t('Фото · © AZ','Photo · © AZ'),1124,1440);ctx.textAlign='left';
    canvas.setAttribute('aria-label',[who,when,msg].filter(Boolean).join('. '));
    save.disabled=false;
  }
  [recipient,note,memory].forEach(field=>field.addEventListener('input',draw));
  one('#clear').onclick=()=>{recipient.value='';note.value='';memory.value='0';status.textContent='';draw();recipient.focus()};
  photo.addEventListener('load',draw);
  photo.addEventListener('error',()=>status.textContent=t('Не удалось открыть фотографию.','The photograph could not be loaded.'));
  document.fonts.ready.then(draw);
  save.onclick=async()=>{
    await document.fonts.ready; draw();
    const fail=()=>status.textContent=t('Сохраните изображение долгим нажатием.','Press and hold the image to save it.');
    try {canvas.toBlob(blob=>blob?download(blob,'Kashtanka.png'):fail(),'image/png')} catch {fail()}
  };
  changePage(false);
  recheck();night.onEnd(recheck);
})();
