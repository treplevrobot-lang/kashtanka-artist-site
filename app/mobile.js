(()=>{
 const setup=document.getElementById('setup'),dialog=document.getElementById('install');
 if(!window.Android){
  setup.hidden=!!navigator.standalone;
  setup.onclick=()=>dialog.showModal();
 }
 if(/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
 const tabs=document.querySelectorAll('.dock a');
 const mark=i=>tabs.forEach((a,j)=>i===j?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const scenes=document.querySelector('#scenes');
 if(scenes){
  function track(){const r=scenes.getBoundingClientRect();mark(r.top<innerHeight*.45&&r.bottom>innerHeight*.35?1:0)}
  addEventListener('scroll',track,{passive:true});track()
 }
 window.backFromAndroid=()=>{let d=document.querySelector('dialog[open]');if(!d)return false;d.close();return true};
})();
