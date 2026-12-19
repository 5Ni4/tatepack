import {layout} from './layout.mjs';
import {renderBackground} from './background.mjs';
const $=id=>document.getElementById(id);
const assets=[],max=12,canvas=$('canvas'),ctx=canvas.getContext('2d');
let busy=false,rendered=null,picking=false,pattern='solid';
const bg=$('bg'),customColor=$('custom-color'),pick=$('pick-color'),pickHelp=$('pick-help');
const pixel=document.createElement('canvas');
pixel.width=pixel.height=1;
const sample=pixel.getContext('2d',{willReadFrequently:true});
function stopPicking(restoreFocus=false){
 picking=false;pick.setAttribute('aria-pressed','false');
 canvas.classList.remove('sampling');canvas.tabIndex=-1;
 pickHelp.textContent=assets.length?'プレビューの画像をタップして背景色を選べます。':'画像を追加すると、プレビューから色を選べます。';
 if(restoreFocus&&!pick.disabled)pick.focus({preventScroll:true});
}
function setCustom(value){
 customColor.value=value;bg.value='custom';draw();
}
pick.onclick=()=>{
 if(picking){stopPicking();return}
 if(!rendered||busy)return;
 picking=true;pick.setAttribute('aria-pressed','true');
 canvas.classList.add('sampling');canvas.tabIndex=0;
 pickHelp.textContent='プレビューで使いたい画像の色を選んでください。';
 setStatus('プレビューの画像をタップ。Escでキャンセル。');
 if(matchMedia('(max-width: 650px)').matches)canvas.scrollIntoView({block:'center'});
 canvas.focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&picking){stopPicking(true);setStatus('色の選択をキャンセルしました。')}
});
canvas.addEventListener('click',e=>{
 if(!picking||!rendered)return;
 const box=canvas.getBoundingClientRect();
 const x=(e.clientX-box.left)*canvas.width/box.width;
 const y=(e.clientY-box.top)*canvas.height/box.height;
 const i=rendered.rects.findIndex(r=>x>=r.x&&y>=r.y&&x<r.x+r.width&&y<r.y+r.height);
 if(i<0){setStatus('余白ではなく、画像の中を選んでください。');return}
 const r=rendered.rects[i],a=assets[i];
 const sx=Math.floor((x-r.x)*a.width/r.width),sy=Math.floor((y-r.y)*a.height/r.height);
 sample.clearRect(0,0,1,1);
 sample.drawImage(a.img,sx,sy,1,1,0,0,1,1);
 const [red,green,blue,alpha]=sample.getImageData(0,0,1,1).data;
 if(!alpha){setStatus('透けていない場所の色を選んでください。');return}
 const hex='#'+[red,green,blue].map(n=>n.toString(16).padStart(2,'0')).join('');
 stopPicking();setCustom(hex);setStatus(`背景を ${hex.toUpperCase()} に変更しました。`);
});
customColor.oninput=()=>{if(picking)stopPicking();setCustom(customColor.value)};
bg.onchange=()=>{if(picking)stopPicking();draw()};
const patternButtons=[...document.querySelectorAll('[data-pattern]')];
patternButtons.forEach(button=>button.onclick=()=>{
 if(picking)stopPicking();
 pattern=button.dataset.pattern;
 patternButtons.forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
 draw();
});
const shareButton=$('share');
shareButton.hidden=typeof navigator.canShare!=='function'||typeof navigator.share!=='function';
function setStatus(t){$('status').textContent=t}
function draw(){
 const out=rendered=layout(assets,{ratio:$('ratio').value,gap:+$('gap').value});
 pick.disabled=!out||busy;if(!picking||pick.disabled)stopPicking();
 canvas.hidden=!out;$('empty').hidden=!!out;
 $('save').disabled=shareButton.disabled=!out||busy;
 $('size').textContent=out?`${out.width} × ${out.height}`:'';
 if(!out){canvas.width=1;canvas.height=1;return}
 canvas.width=out.width;canvas.height=out.height;
 renderBackground(ctx,out.width,out.height,bg.value==='custom'?customColor.value:bg.value,pattern);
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
for(const id of ['ratio','gap'])$(id).onchange=draw;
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
