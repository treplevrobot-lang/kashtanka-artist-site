for(const img of document.querySelectorAll('.portrait img')){
 function hide(){img.hidden=true}
 if(img.complete&&!img.naturalWidth)hide();else img.addEventListener('error',hide);
 }