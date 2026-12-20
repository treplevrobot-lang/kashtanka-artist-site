(() => {
  const button=document.querySelector('#afisha .notify-cta');
  if(button) {
    const row=button.previousElementSibling, en=document.documentElement.lang==='en';
    fetch('https://robot-kashtanka-teatr.devotedsnipe8.chatgpt.site/api/requests/showtime',{credentials:'omit',referrerPolicy:'no-referrer'})
      .then(r=>r.ok?r.json():null).then(data=>{
        if(!row||!/^([01]\d|2[0-3]):[0-5]\d$/.test(data?.start))return;
        row.textContent=row.textContent.replace(en?'The start time will be announced later.':'Время начала уточняется.',en?'Starts at '+data.start+' Moscow time.':'Начало в '+data.start+' по Москве.');
      }).catch(()=>{});
  }
  if (navigator.doNotTrack==='1'||navigator.globalPrivacyControl||window.top!==self) return;
  const url='https://robot-kashtanka-teatr.devotedsnipe8.chatgpt.site/api/requests/count';
  const count=metric=>fetch(url,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',mode:'no-cors',keepalive:true,body:metric}).catch(()=>{});
  function start(){
    if(document.visibilityState!=='visible') return;
    document.removeEventListener('visibilitychange',start);
    count('view');
    document.addEventListener('click',e=>{
      if(!e.isTrusted)return;
      const a=e.target.closest('a');
      if(a?.matches('.notify-cta')) count('notify');
      if(a?.matches('.hero-cta')) count('talk');
    });
  }
  document.addEventListener('visibilitychange',start);
  start();
})();
