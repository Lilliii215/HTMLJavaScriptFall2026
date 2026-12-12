function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
function hit(a,b){return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;}
function drawImageFit(ctx,img,x,y,w,h){if(img.complete && img.naturalWidth) ctx.drawImage(img,x,y,w,h);}
