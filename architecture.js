// Draw both views from the same wall runs and openings. Coordinates follow the source sheet.
const communal=n=>/^(거실|거실 입구|주방·식당|식당|가족실|복도|통로)$/.test(n)
function surface(n){
 if(/욕실/.test(n))return 'bath'
 if(/현관|다용도|실외기|발코니|테라스/.test(n))return 'tile'
 if(/팬트리|수납/.test(n))return 'linen'
 return communal(n)?'oak':'cream'
}
function architecture(info){
 const {rooms,scale}=info,edges=new Map(),segments=[]
 function add(v,p,l,r,i,side){
  const key=v+':'+p
  if(!edges.has(key))edges.set(key,[])
  edges.get(key).push({v,p,l,r,i,side})
 }
 rooms.forEach(([,x,y,X,Y],i)=>{
  add(false,y,x,X,i,1);add(false,Y,x,X,i,-1);add(true,x,y,Y,i,1);add(true,X,y,Y,i,-1)
 })
 for(const group of edges.values()){
  const pts=[...new Set(group.flatMap(e=>[e.l,e.r]))].sort((a,b)=>a-b)
  for(let j=1;j<pts.length;j++){
   const l=pts[j-1],r=pts[j],adj=group.filter(e=>e.l<=l&&e.r>=r)
   if(!adj.length)continue
   const {v,p,side,i}=adj[0],k=adj[1]?.i,a=rooms[i][0],b=rooms[k]?.[0]
   segments.push({v,p,l,r,len:r-l,i,k,a,b,side,outer:k==null,kind:'wall'})
  }
 }
 const roots=rooms.map((_,i)=>i)
 function join(i,k){
  if(roots[i]===roots[k])return false
  const old=roots[k],to=roots[i]
  roots.forEach((r,j)=>{if(r===old)roots[j]=to});return true
 }
 const score=e=>{
  const n=e.a+e.b
  if(communal(e.a)&&communal(e.b))return 1000
    if(/안방/.test(n)&&/통로|복도|^식당|안방식당/.test(n))return 290; if(/안방/.test(n)&&/거실|주방/.test(n))return 275
  if(/욕실2/.test(n)&&/드레스/.test(n))return 254
  if(/현관/.test(n)&&/욕실1/.test(n))return 28
  if(/안방/.test(n)&&/욕실2|드레스|발코니/.test(n))return 210
  if(/실외기/.test(n)&&/발코니/.test(n))return 240
  if(/다용도/.test(n)&&/주방/.test(n))return 210
  if(/테라스/.test(n)&&/욕실|드레스/.test(n))return -1
  if(/욕실3/.test(n)&&/침실1/.test(n))return 190
  if(/테라스/.test(n)&&/거실|가족실/.test(n))return 200
  if(/현관/.test(n)&&/복도/.test(n))return 200
  if(/복도|통로/.test(n))return 145
  if(communal(e.a)||communal(e.b))return 105
  if(/욕실1/.test(n)&&/현관/.test(n))return 140
  return 10
 }
 const openings=segments.filter(e=>!e.outer&&e.len>=10).sort((a,b)=>score(b)-score(a)||b.len-a.len)
 for(const e of openings){
  const {a,b,i,k}=e
  if(communal(a)&&communal(b)){join(i,k);e.kind='open';continue}
  if(!join(i,k))continue
  e.kind=/욕실/.test(a+b)?'door':/테라스|발코니|드레스|팬트리|수납|현관/.test(a+b)?'slide':'door'
  if(communal(a)||/현관|드레스|발코니/.test(a)&&/욕실|실외기/.test(b))e.side*=-1
 }
 const entry=segments.filter(e=>e.outer&&e.a==='현관').sort((a,b)=>b.len-a.len)[0]
 if(entry){entry.kind='door';entry.side*=-1;entry.entry=true}
 for(const [i,[name]] of rooms.entries()){
  if(!/거실|안방|침실|알파룸|주방|다용도|발코니|가족실|드레스/.test(name))continue
  const rank=e=>e.len+(!e.v&&e.side===-1?18:0)
  const win=segments.filter(e=>e.outer&&e.i===i&&e.len>=21).sort((a,b)=>rank(b)-rank(a))[0]
  if(win)win.kind='window'
 }
 for(const e of segments){
  const d=e.kind==='window'?e.len*.72:e.kind==='slide'?Math.min(e.len*.78,1.4/scale):Math.min(.87/scale,e.len*.77)
  let u=.5
  if(e.kind==='door'&&e.len>d+8&&!e.entry)u=e.v?.22:.78;if(e.v&&/욕실/.test(e.a+e.b))u=.84
  e.start=e.l+(e.len-d)*u;e.end=e.start+d
  e.thick=e.outer?2.55:1.68
 }
 return segments
}
function materials(){
 let seed=42
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const wood=(id,base)=>{
  let planks=''
  for(let row=0;row<12;row++){
   const y=row*2.5,off=rand()*20
   for(let j=-1;j<3;j++){
    const x=off+20*j
    planks+='<rect x="'+x+'" y="'+y+'" width="20" height="2.5" fill="'+(rand()<.5?'#ffffff':'#7f4819')+'" opacity="'+(.025+rand()*.055)+'" stroke="#885125" stroke-width=".12"/>'
    for(let k=0;k<4;k++)planks+='<path d="M'+(x+rand()*4)+' '+(y+rand()*2.5)+' q6 -.24 14 0" stroke="#fff" stroke-width=".12" opacity=".24" fill="none"/>'
   }
  }
  return '<pattern id="'+id+'" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="'+base+'"/>'+planks+'</pattern>'
 }
 const tile=(id,col)=>'<pattern id="'+id+'" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="'+col+'" stroke="#aab7ba" stroke-width=".21"/></pattern>'
 return '<defs>'+wood('oak','#e1a55e')+wood('cream','#faebc4')+tile('bath','#e5f2f3')+tile('tile','#efeeeb')+tile('linen','#f7f3eb')+
 '<filter id="inset" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="1.9"/></filter>'+dimMarkers()+'</defs>'
}
// Arrow heads for the dimension lines: solid = drawing / measured, soft = estimated ("약").
function dimMarkers(){
 const heads=[['dimArrow','#0f4c43',10,'M0 .8 L10 5 L0 9.2 L2.6 5 Z'],['dimArrowRev','#0f4c43',0,'M10 .8 L0 5 L10 9.2 L7.4 5 Z'],['dimArrowA','#3f8b80',10,'M0 .8 L10 5 L0 9.2 L2.6 5 Z'],['dimArrowARev','#3f8b80',0,'M10 .8 L0 5 L10 9.2 L7.4 5 Z']]
 return heads.map(([id,color,refX,d])=>'<marker id="'+id+'" viewBox="0 0 10 10" refX="'+refX+'" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto" markerUnits="userSpaceOnUse"><path d="'+d+'" fill="'+color+'"/></marker>').join('')
}
function textW(t,fs){let s=0;for(const ch of t){const c=ch.codePointAt(0);s+=c>0x2E7F?fs*.98:ch===' '?fs*.3:fs*.58}return s}
// Horizontal and vertical double-headed arrows along the room's inner walls, with pill-backed labels.
function dimensionSVG(m,x,y,u,v){
 const w=u-x,h=v-y,min=Math.min(w,h)
 if(min<20)return null
 const fs=Math.max(3.6,Math.min(8.4,min*.12)),pad=Math.max(3,Math.min(6,min*.075))
 const solid='#0f4c43',soft='#3f8b80',pillH=fs*1.55,padX=fs*.42,sw=.85
 let body='',left=x+2,bottom=v-2
 const hy=v-pad,hx1=x+pad,hx2=u-pad,cx=(x+u)/2
 const hText=dimText(m.w,m.approxW,m.real),hApprox=m.approxW&&!m.real
 const hw=textW(hText,fs)+padX*2
 if(hx2-hx1>hw+5){
  const col=hApprox?soft:solid
  body+='<line x1="'+hx1+'" y1="'+hy+'" x2="'+hx2+'" y2="'+hy+'" stroke="'+col+'" stroke-width="'+sw+'"'+(hApprox?' stroke-dasharray="2.3 1.5"':'')+' marker-start="url(#dimArrow'+(hApprox?'ARev':'Rev')+')" marker-end="url(#dimArrow'+(hApprox?'A':'')+')"/>'
  body+='<rect x="'+(cx-hw/2)+'" y="'+(hy-pillH/2)+'" width="'+hw+'" height="'+pillH+'" rx="'+(pillH*.3)+'" fill="#fff" fill-opacity=".9" stroke="'+col+'" stroke-opacity=".3" stroke-width=".32"/>'
  body+='<text x="'+cx+'" y="'+hy+'" text-anchor="middle" dominant-baseline="central" font-size="'+fs+'" fill="'+col+'"'+(hApprox?' font-style="italic"':'')+'>'+hText+'</text>'
  bottom=hy-pillH/2-1.4
 }
 const vx=x+pad,vy1=y+pad,vy2=v-pad,cy=(y+v)/2
 const vText=dimText(m.d,m.approxD,m.real),vApprox=m.approxD&&!m.real
 const vw=textW(vText,fs)+padX*2
 if(vy2-vy1>pillH+6){
  const col=vApprox?soft:solid
  body+='<line x1="'+vx+'" y1="'+vy1+'" x2="'+vx+'" y2="'+vy2+'" stroke="'+col+'" stroke-width="'+sw+'"'+(vApprox?' stroke-dasharray="2.3 1.5"':'')+' marker-start="url(#dimArrow'+(vApprox?'ARev':'Rev')+')" marker-end="url(#dimArrow'+(vApprox?'A':'')+')"/>'
  const lx=vx+fs*.4
  body+='<rect x="'+lx+'" y="'+(cy-pillH/2)+'" width="'+vw+'" height="'+pillH+'" rx="'+(pillH*.3)+'" fill="#fff" fill-opacity=".9" stroke="'+col+'" stroke-opacity=".3" stroke-width=".32"/>'
  body+='<text x="'+(lx+padX)+'" y="'+cy+'" text-anchor="start" dominant-baseline="central" font-size="'+fs+'" fill="'+col+'"'+(vApprox?' font-style="italic"':'')+'>'+vText+'</text>'
  left=lx+vw+1.8
 }
 return {svg:'<g class="planSize dimPlan" pointer-events="none">'+body+'</g>',left,right:u-2,top:y+2,bottom}
}
function wallSVG(e){
 if(e.kind==='open')return ''
 const {l,r,p,side,v,kind,start,end,thick:t}=e
 const line=(x,X,y=0,color='#242428',w=t)=>'<path d="M'+x+' '+y+'H'+X+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="square"/>'
 let content=''
 if(kind==='wall')content=line(l,r)
 else{
  const d=end-start
  content=line(l,start)+line(end,r)
  if(kind==='door'){
   content+='<g transform="translate('+start+' 0) scale(1 '+side+')"><path d="M0 0V'+d+' A'+d+' '+d+' 0 0 0 '+d+' 0" fill="#ffffff" fill-opacity=".57" stroke="#807d74" stroke-width=".35"/><rect x="-.45" y="0" width=".9" height="'+d+'" fill="#fff" stroke="#535353" stroke-width=".32"/></g>'
  }else{
   content+=line(start,end,0,'#fafafa',t)+line(start,end,-t*.5,'#535655',.35)+line(start,end,t*.5,'#535655',.35)+line(start,(start+end)/2+.9,-.22,'#8a9897',.44)+line((start+end)/2-.9,end,.22,'#8a9897',.44)
  }
 }
 return '<g transform="'+(v?'matrix(0 1 1 0 '+p+' 0)':'translate(0 '+p+')')+'">'+content+'</g>'
}
function fixtureSVG([n,x,y,u,v],edges){
 const w=u-x,h=v-y
 let items=''
 const rect=(a,b,c,d,r=0,fill='#fff')=>'<rect x="'+a+'" y="'+b+'" width="'+c+'" height="'+d+'" rx="'+r+'" fill="'+fill+'"/>'
 const circle=(a,b,r)=>'<circle cx="'+a+'" cy="'+b+'" r="'+r+'"/>'
 if(n==='주방·식당'){
  items=rect(1,1,w-2,10)+rect(1,11,10,h-23)+rect(1,h-12,w*.64,10)+rect(w*.48,2.5,13,7,1.8,'#e3e7e5')+circle(w*.48+10,6,1)+rect(2.5,15,7,13,1,'#efefed')+circle(6,18.5,2.1)+circle(6,24,2.5)
 }else if(n.startsWith('욕실')){
  items=rect(1.2,1.2,w-2.4,Math.min(14,h*.28),.6)+rect(3,2.7,w-6,Math.min(10,h*.2),4,'#f9faf8')+circle(w-7,6,1)
  items+=rect(1.4,h*.43,4,8,1)+rect(5,h*.43,8,8,4)+rect(1.4,h-13,8,11,1)+rect(2.4,h-11.5,5.8,8,2.5)
 }else if(n.startsWith('드레스')){
  items=rect(w-11,1,10,h-2,0,'#fffcf3')+rect(1,1,w-12,9,0,'#fffcf3')
  for(let a=3;a<h-3;a+=3)items+='<path d="M'+(w-10)+' '+a+'l8 1" opacity=".45"/>'
 }else if(n==='팬트리'||n==='현관'){
  items=rect(1,1,Math.min(8,w*.22),h-2,0,'#f9f8f6')
 }else if(n==='실외기실'){
  items=rect(3,3,w-6,h-6)+ '<path d="M3 3L'+(w-3)+' '+(h-3)+'M3 '+(h-3)+'L'+(w-3)+' 3"/>'
 }
 const mirror=n.startsWith('욕실')&&edges.some(e=>e.kind==='door'&&e.v&&e.p===x&&(e.a===n||e.b===n));return '<g transform="translate('+(mirror?u:x)+' '+y+') scale('+(mirror?-1:1)+' 1)" stroke="#85817c" stroke-width=".42" fill="white">'+items+'</g>'
}
function flatPlan(info){
 const {rooms,width,depth}=info
 const parts=architecture(info)
 let floor='',labels='',targets='',dims=''
 rooms.forEach((room,i)=>{
  const [n,x,y,u,v]=room,w=u-x,h=v-y
  const rect='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'
  floor+=rect+' fill="url(#'+surface(n)+')"/>'
  if(!communal(n))floor+='<g clip-path="url(#room'+i+')"><clipPath id="room'+i+'">'+rect+'/</clipPath>'+rect+' stroke="#6e441c" stroke-width="5" fill="none" opacity=".24" filter="url(#inset)"/></g>'
  const m=dimensions(info,i),marked=markRoom(m,i)
  const dim=marked?dimensionSVG(m,x,y,u,v):null
  let tx=(x+u)/2,ty=(y+v)/2,size
  if(dim){
   dims+=dim.svg
   const aw=dim.right-dim.left,ah=dim.bottom-dim.top
   size=Math.max(2.8,Math.min(7.2,aw/Math.max(1,n.length*.98),ah*.55))
   tx=(dim.left+dim.right)/2;ty=Math.max(dim.top+size*.55,Math.min(dim.bottom-size*.55,(y+v)/2))
   if(aw<6||ah<5||aw<n.length*2.6)size=0
  }else{
   size=Math.min(6.3,(w-4)/n.length,h*.32)
   if(/욕실/.test(n)){tx+=w*(parts.some(e=>e.kind==='door'&&e.v&&e.p===x&&(e.a===n||e.b===n))?-.14:.14);ty-=h*.12;size=Math.min(size,4.3)}
   if(/주방/.test(n)){tx+=w*.09;size=5.2}
   if(n==='현관')tx+=3
  }
  if(size>0&&!/복도|통로|거실 입구/.test(n))labels+='<text text-anchor="middle" dominant-baseline="central" x="'+tx+'" y="'+ty+'" font-size="'+size+'" fill="#302a23" stroke="#fff" stroke-opacity=".6" stroke-width=".85" paint-order="stroke">'+n+'</text>'
  targets+=rect+' class="roomHit" onclick="setRoom('+i+')" fill="transparent"><title>'+n+'</title></rect>'
 })
 return '<svg class="flatPlan" viewBox="-4 -10 '+(width+12)+' '+(depth+25)+'">'+materials()+floor+rooms.map(room=>fixtureSVG(room,parts)).join('')+parts.map(wallSVG).join('')+dims+labels+targets+'</svg>'
}

let sourceSection=0,furniture=true,tall=false
// 고화질 공식 단독 평면도(760×881) 안 세대 평면 영역 [left,top,w,h]. 옵션은 이미지 전체를 쓴다.
const planFrames={'59':[222,212,383,368],'84A':[195,248,500,338],'84B':[228,176,315,452],'84C':[228,168,300,455],'101A':[168,246,472,318],'101B':[205,118,345,459],'132P':[85,192,570,320]}
// 분양 페이지 전체 캡처(800×1350): [동별 위치, 전체]
const pageFrames=[[120,100,560,425],[0,0,800,1350]]
function sourceSpec(info){
 if(sourceSection<2){
  const f=sourceSection===0?planFrames[info.type]:[0,0,760,881]
  return {src:'plans/'+info.index+'.jpg?v=hq',nw:760,left:f[0],top:f[1],w:f[2],h:f[3]}
 }
 const f=pageFrames[sourceSection-2]
 return {src:'plans/'+info.index+'-page.jpg',nw:800,left:f[0],top:f[1],w:f[2],h:f[3]}
}
function sourcePlan(info){
 const spec=sourceSpec(info)
 return '<div id="sourceBox"><img alt="'+info.type+'형 확장형 분양 평면도" src="'+spec.src+'" draggable="false"></div>'
}
function planTools(){
 return '<div class="row wrap controls"><div class="flex wrap">'+(mode==='원본'?['세대 평면','옵션','동별 위치','전체'].map((s,i)=>btn(s,'sourceSection='+i+';render()',i===sourceSection?'active':'')).join(''): '<small>공간을 선택하면 치수를 확인할 수 있어요.</small>')+'</div><div class="flex"><button id="minus">−</button><button id="plus">＋</button><button id="reset">맞춤</button></div></div>'
}
function mountPaper(stage){
 const info=floorInfo(),original=mode==='원본'
 const sheet=original?$('sourceBox'):stage.querySelector('svg')
 const spec=original?sourceSpec(info):{nw:info.width+12,left:0,top:0,w:info.width+12,h:info.depth+25}
 const {left,top,w,h,nw}=spec
 let factor=1,drag=null,dragEnded=0,touchAt=0,tap={t:0,x:0,y:0}
 // Zoomed in = the sheet overflows the scrolling stage in either direction.
 const pannable=()=>stage.scrollWidth>stage.clientWidth+1||stage.scrollHeight>stage.clientHeight+1
 function fit(){
  const ratio=Math.min(stage.clientWidth/w,stage.clientHeight/h)*factor
  sheet.style.width=w*ratio+'px';sheet.style.height=h*ratio+'px'
  sheet.style.margin=''+Math.max(0,(stage.clientHeight-h*ratio)/2)+'px auto 0'
  if(original){
   const image=sheet.firstChild
   image.style.cssText='width:'+nw*ratio+'px;left:'+(-left*ratio)+'px;top:'+(-top*ratio)+'px'
  }
  stage.classList.toggle('canPan',pannable())
 }
 function change(n){
  let x=(stage.scrollLeft+stage.clientWidth/2)/stage.scrollWidth,y=(stage.scrollTop+stage.clientHeight/2)/stage.scrollHeight
  factor=Math.min(5,Math.max(1,n));fit()
  stage.scrollTo(x*stage.scrollWidth-stage.clientWidth/2,y*stage.scrollHeight-stage.clientHeight/2)
 }
 const toggle=()=>change(factor===1?2.4:1)
 $('minus').onclick=()=>change(factor/1.4);$('plus').onclick=()=>change(factor*1.4);$('reset').onclick=()=>change(1)
 if(original)sheet.ondblclick=()=>{if(Date.now()-dragEnded<350||Date.now()-touchAt<600)return;toggle()}
 // Drag to pan: move the stage's own scroll position, so the browser clamps it at the sheet edges.
 stage.ondragstart=e=>e.preventDefault()
 function down(e){
  if(e.pointerType==='mouse'&&e.button!==0||!e.isPrimary)return
  drag={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY,l:stage.scrollLeft,t:stage.scrollTop,moved:false,pan:pannable()}
 }
 function move(e){
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved){
   if(!drag.pan||dx*dx+dy*dy<25)return // under 5px stays a click / double-tap
   drag.moved=true;stage.classList.add('dragging')
   try{stage.setPointerCapture(e.pointerId)}catch{}
  }
  e.preventDefault()
  stage.scrollLeft=drag.l-dx;stage.scrollTop=drag.t-dy
 }
 function up(e){
  if(!drag||e.pointerId!==drag.id)return
  const d=drag;drag=null;stage.classList.remove('dragging')
  if(e.type==='pointercancel')return
  if(d.moved){dragEnded=Date.now();return}
  if(d.type==='touch'){
   touchAt=Date.now()
   if(touchAt-tap.t<350&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<30){tap.t=0;toggle()}
   else tap={t:touchAt,x:e.clientX,y:e.clientY}
  }
 }
 stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up)
 // A drag that ends over a room must not also select it.
 stage.addEventListener('click',e=>{if(Date.now()-dragEnded<120){e.stopPropagation();e.preventDefault()}},true)
 const observer=new ResizeObserver(fit);observer.observe(stage);fit()
 disposePlan=()=>{observer.disconnect();stage.removeEventListener('pointerdown',down);stage.removeEventListener('pointermove',move);stage.removeEventListener('pointerup',up);stage.removeEventListener('pointercancel',up);disposePlan=()=>{}}
}


