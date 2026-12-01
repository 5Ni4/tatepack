export function layout(images,{width=1440,gap=16,ratio='fit'}={}) {
 if(!images.length) return null;
 const aspects=images.map(({width:w,height:h})=>h/w);
 const sum=aspects.reduce((a,b)=>a+b,0);
 const target=ratio==='fit'?null:Number(ratio.split(':')[1])/Number(ratio.split(':')[0]);
 const baseH=target?Math.round(width*target):Math.max(Math.round(width*1.25),Math.ceil(width*sum+gap*(images.length-1)));
 const scale=Math.min(1,4096/Math.max(width,baseH),Math.sqrt(12000000/(width*baseH)));
 const w=Math.max(1,Math.floor(width*scale)),h=Math.max(1,Math.floor(baseH*scale));
 const g=Math.min(gap*scale,h/(2*images.length));
 const avail=h-g*(images.length-1);
 const rowW=Math.min(w,avail/sum);
 const used=aspects.reduce((n,a)=>n+rowW*a,0)+g*(images.length-1);
 let y=(h-used)/2;
 const rects=aspects.map(a=>{const height=rowW*a;const rect={x:(w-rowW)/2,y,width:rowW,height}; y+=height+g;return rect});
 return {width:w,height:h,rects};
}
