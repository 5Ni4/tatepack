// Match the five ぴたかべ styles, drawing them beneath the source images.
export function patternColor(hex) {
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const linear=rgb.map(n=>{const c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});
 const target=.2126*linear[0]+.7152*linear[1]+.0722*linear[2]<.28?255:0;
 return '#'+rgb.map(n=>Math.round(n*.86+target*.14).toString(16).padStart(2,'0')).join('');
}
export function renderBackground(ctx,width,height,color,pattern='solid') {
 ctx.fillStyle=color;
 ctx.fillRect(0,0,width,height);
 if(!['stripes','diagonal','stars','dots'].includes(pattern))return;
 ctx.save();
 ctx.fillStyle=ctx.strokeStyle=patternColor(color);
 const unit=Math.max(1/4,width/1179);
 if(pattern==='stripes'||pattern==='diagonal'){
  const offset=pattern==='diagonal'?height:0, step=72*unit;
  ctx.lineWidth=3*unit;
  ctx.beginPath();
  for(let x=-Math.ceil(offset/step)*step;x<=width;x+=step){
   ctx.moveTo(x,0);ctx.lineTo(x+offset,height);
  }
  ctx.stroke();
 }else{
  const spacing=(pattern==='stars'?128:88)*unit;
  for(let row=0,y=spacing/2;y<height;row++,y+=spacing){
   for(let x=spacing/2+(row%2)*spacing/2;x<width;x+=spacing){
    ctx.beginPath();
    if(pattern==='dots')ctx.arc(x,y,6*unit,0,Math.PI*2);
    else{
     for(let i=0;i<10;i++){
      const theta=-Math.PI/2+i*Math.PI/5,r=(i%2?5:12)*unit;
      ctx[i===0?'moveTo':'lineTo'](x+Math.cos(theta)*r,y+Math.sin(theta)*r);
     }
     ctx.closePath();
    }
    ctx.fill();
   }
  }
 }
 ctx.restore();
}
