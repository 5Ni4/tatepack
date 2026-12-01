import {layout} from './layout.mjs';
const $=id=>document.getElementById(id);
const assets=[],max=12,canvas=$('canvas'),ctx=canvas.getContext('2d');
let busy=false;
const shareButton=$('share');
shareButton.hidden=typeof navigator.canShare!=='function'||typeof navigator.share!=='function';
function setStatus(t){$('status').textContent=t}
function draw(){
 const out=layout(assets,{ratio:$('ratio').value,gap:+$('gap').value});
 canvas.hidden=!out;$('empty').hidden=!!out;
 $('save').disabled=shareButton.disabled=!out||busy;
 $('size').textContent=out?`${out.width} × ${out.height}`:'';
 if(!out){canvas.width=1;canvas.height=1;return}
 canvas.width=out.width;canvas.height=out.height;
 ctx.fillStyle=$('bg').value;ctx.fillRect(0,0,out.width,out.height);
 ctx.imageSmoothingQuality='high';
 out.rects.forEach((r,i)=>ctx.drawImage(assets[i].img,r.x,r.y,r.width,r.height));
}
function rows(focusIndex=-1,focusAction='down'){
 $('list').replaceChildren(...assets.map((a,i)=>{
  const row=document.createElement('li'),photo=document.createElement('img'),label=document.createElement('span'),buttons=document.createElement('div');
  photo.src=a.url;photo.alt='';label.textContent=`${i+1}. ${a.name}`;
  for(const [action,glyph,desc,disabled] of [['up','↑','上へ',i===0],['down','↓','下へ',i===assets.length-1],['remove','×','削除',false]]){
   const b=document.createElement('button');b.type='button';b.textContent=glyph;b.dataset.action=action;b.disabled=disabled;b.setAttribute('aria-label',`${a.name}を${desc}`);
   b.onclick=()=>{let next=i;if(action==='remove'){URL.revokeObjectURL(a.url);assets.splice(i,1);next=Math.min(i,assets.length-1)}else{next=i+(action==='up'?-1:1);[assets[i],assets[next]]=[assets[next],assets[i]]} rows(next,action);draw();setStatus(assets.length?`${assets.length}枚`:'画像なし')};
   buttons.append(b);
  }
  row.append(photo,label,buttons);return row;
 }));
 const target=$('list').children[focusIndex];if(target)(target.querySelector(`button[data-action="${focusAction}"]:enabled`)??target.querySelector('button:enabled'))?.focus();else if(focusIndex===-1&&focusAction==='remove')$('files').focus();
}
async function add(files){
 if(busy||!files.length)return;
 if(assets.length>=max){setStatus('最大12枚です。入れ替える場合は先に画像を削除してください。');return}
 busy=true;draw();setStatus('画像を読み込み中…');
 let failed=0,skipped=0;
 try{for(const f of files){
  if(assets.length>=max){skipped++;continue}
  if(f.size>30*1024*1024||!(f.type.startsWith('image/')||/\.(png|jpe?g|webp|avif|gif|heic|heif|bmp)$/i.test(f.name))){failed++;continue}
  const url=URL.createObjectURL(f),img=new Image();
  const ready=new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject});
  img.src=url;
  try{await ready;if(!img.naturalWidth||!img.naturalHeight)throw new Error();assets.push({name:f.name,url,img,width:img.naturalWidth,height:img.naturalHeight});}
  catch{URL.revokeObjectURL(url);failed++}
 }} finally{
  busy=false;rows();draw();setStatus(`${assets.length}枚${failed? ` · ${failed}枚を読み込めませんでした。JPEG/PNGなどでお試しください（1枚30MBまで）。`:''}${skipped?' · 最大12枚まで。残りの画像は追加されていません。':''}`);
 }
}
$('files').onchange=e=>{add([...e.target.files]);e.target.value=''};
for(const ev of ['dragenter','dragover'])$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.add('over')});
for(const ev of ['dragleave','drop'])$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.remove('over');if(ev==='drop')add([...e.dataTransfer.files])});
for(const id of ['ratio','gap','bg'])$(id).onchange=draw;
const filename='tatepack.png';
let shareFile=null,generation=0;
function refreshShare(){const current=++generation;shareFile=null;
 if(!canvas.hidden&&!shareButton.hidden)canvas.toBlob(blob=>{if(blob&&current===generation)shareFile=new File([blob],filename,{type:'image/png'})},'image/png');
}
const baseDraw=draw;draw=()=>{baseDraw();refreshShare()};
function download(blob){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
$('save').onclick=()=>canvas.toBlob(blob=>{if(blob)download(blob);else setStatus('保存できませんでした。枚数を減らして試してください。')},'image/png');
shareButton.onclick=async()=>{if(!shareFile){setStatus('画像を準備中です。少し待ってもう一度お試しください。');return}if(!navigator.canShare({files:[shareFile]})){download(shareFile);return}try{await navigator.share({files:[shareFile]})}catch(e){if(e.name!=='AbortError')download(shareFile)}};
draw();
