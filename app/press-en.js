(()=>{
const form=document.querySelector('.tools'),q=document.querySelector('#q'),kind=document.querySelector('#kind'),year=document.querySelector('#year');
const norm=v=>v.toLowerCase().replaceAll('ë','e').replace(/[^a-zà-ž0-9]+/g,' ').trim();
const all=Array.from(document.querySelectorAll('.pressList article')).map(node=>({node,index:norm(node.textContent+' '+node.dataset.year)}));
const params=new URLSearchParams(location.search);
for (const f of [q,kind,year]) f.value=params.get(f.id)||'';
function update(){
 const words=norm(q.value).split(' ');
 let n=0;
 for(const {node,index} of all){
   node.hidden=!!((kind.value&&kind.value!==node.dataset.kind)||(year.value&&year.value!==node.dataset.year)||!words.every(w=>index.includes(w)));
   if(!node.hidden)n++;
 }
 document.querySelector('#matches').textContent=n===all.length?'Items · '+n:'Found '+n+' of '+all.length;
 document.querySelector('#empty').hidden=n!==0;
 const u=new URL(location.href);
 for(const f of [q,kind,year]) f.value?u.searchParams.set(f.id,f.value):u.searchParams.delete(f.id);
 history.replaceState(null,'',u);
}
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',update);
form.addEventListener('reset',event=>{event.preventDefault();q.value=kind.value=year.value='';update()});update();
})();
