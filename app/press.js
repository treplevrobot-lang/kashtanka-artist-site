(() => {
 const form=document.querySelector('.tools'), q=document.querySelector('#q'), kind=document.querySelector('#kind'), year=document.querySelector('#year');
 const en=document.documentElement.lang==='en';
 const norm=v=>v.toLowerCase().replaceAll('ё','е').replaceAll('ë','e').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const entries=()=>Array.from(document.querySelectorAll('.pressList article')).map(node=>({
   node,index:norm([node.innerText||node.textContent,node.dataset.translation||'',node.dataset.year].join(' '))
 }));
 let all=entries();
 const params=new URLSearchParams(location.search);
 for (const f of [q,kind,year]) f.value=params.get(f.id)||'';
 const index=Number(params.get('filter'));
 if(Number.isInteger(index)&&index>0&&index<kind.length)kind.selectedIndex=index;
 function update(){
   const words=norm(q.value).split(' ').filter(Boolean).map(w=>w.length>4?w.replace(/(ый|ий|ая|ое|ого|ому|ые|ых|ой|ую|ом|ем|ами|ах|ях|а|ы|я|е|у|ю|и)$/,''):w);
   let n=0;
   for(const {node,index} of all){
     node.hidden=!!((kind.value&&kind.value!==node.dataset.kind)||(year.value&&year.value!==node.dataset.year)||!words.every(w=>index.includes(w)));
     if(!node.hidden)n++;
   }
   document.querySelector('#matches').textContent=n===all.length?(en?'Articles · ':'Материалов · ')+n:(en?'Found '+n+' of ':'Найдено '+n+' из ')+all.length;
   document.querySelector('#empty').hidden=n!==0;
   const u=new URL(location.href); u.searchParams.delete('filter');
   for(const f of [q,kind,year]) f.value?u.searchParams.set(f.id,f.value):u.searchParams.delete(f.id);
   if (location.protocol.startsWith('http')) history.replaceState(null,'',u);
 }
 form.addEventListener('submit',e=>e.preventDefault());
 form.addEventListener('input',update);
 form.addEventListener('reset',e=>{e.preventDefault();q.value=kind.value=year.value='';update()});
 document.addEventListener('press:updated',()=>{all=entries();update()});
 update();
})();
