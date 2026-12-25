function apartment(T,group,info,box,mats,resources){
 const {width,depth,rooms,scale}=info
 const X=x=>(x-width/2)*scale,Z=z=>(z-depth/2)*scale
 const plaster='#fff9ef',edge='#524d47',wood='#ad7b51',white='#fffaf2',glass='#bbdbe1',brass='#c39256'
 const cyl=new T.CylinderGeometry(1,1,1,32),sphere=new T.SphereGeometry(1,16,12)
 resources.push(cyl,sphere)
 function round(x,z,w,d,y,h,color,ball=false){
  const obj=box(x,z,w/2,d/2,y,h,color)
  obj.geometry=ball?sphere:cyl
  if(ball)obj.scale.y=h/2
  return obj
 }
 const tex={}
 function material(name){
  const key=surface(name)
  if(tex[key])return tex[key]
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d')
  const tile=['tile','bath'].includes(key)
  let seed=12
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const height=tile?128:32
  for(let y=0;y<512;y+=height){
   for(let x=tile?0:-rnd()*256;x<512;x+=tile?128:256){
    const w=tile?128:256
    g.fillStyle={tile:'#cdc8bf',bath:'#b9d1d2',oak:'#dba467',cream:'#ead0a2',linen:'#d6cfc2'}[key]
    g.fillRect(x,y,w,height)
    g.fillStyle='rgba(110,70,30,'+rnd()*.12+')';g.fillRect(x,y,w,height)
    g.strokeStyle=tile?'#eeeee7':'#ad814d';g.lineWidth=tile?2:.75;g.strokeRect(x,y,w,height)
    if(!tile)for(let k=0;k<25;k++){
     g.strokeStyle=rnd()>.5?'#fff3d73b':'#96743930';g.beginPath();const a=x+rnd()*70,b=y+rnd()*height
     g.moveTo(a,b);g.quadraticCurveTo(a+80,b+rnd()*6-3,a+160,b);g.stroke()
    }
   }
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  resources.push(map)
  return tex[key]=map
 }
 for(const e of architecture(info)){
  if(e.kind==='open')continue
  const {v,p,l,r,start,end,kind}=e
  const th=e.outer?.15:.105
  const ht=tall?2.32:e.outer?1.12:.96
  function piece(a,b,y,h,c,t=th){
   const length=(b-a)*scale
   if(length<.001)return
   return box(X(v?p:(a+b)/2),Z(v?(a+b)/2:p),v?t:length,v?length:t,y,h,c)
  }
  function wall(a,b){
   piece(a,b,0,ht,plaster);piece(a,b,ht,.025,edge,th+.006)
   piece(a,b,.01,.075,'#b3a28d',th+.016)
  }
  if(kind==='wall'){wall(l,r);continue}
  wall(l,start);wall(end,r)
  if(kind==='door'){
   for(const u of [start,end])piece(u-.5,u+.5,0,Math.min(2.08,ht),wood,th+.025)
   const length=(end-start)*scale
   const leaf=Math.min(2,ht*.86)
   const pos=(a,b)=>[X(v?p:start)+a*(v?1:0)+b*(v?0:1),Z(v?start:p)+a*(v?0:1)+b*(v?1:0)]
   const [x,z]=pos(length*.5*e.side,0)
   box(x,z,v?length:.042,v?.042:length,.02,leaf,'#c89e72')
   const [kx,kz]=pos(length*.83*e.side,.04)
   round(kx,kz,.065,.065,leaf*.5,.07,brass,true)
   if(tall)piece(start,end,2.08,.24,plaster)
  }else{
   const frame=kind==='window'?'#647477':'#b79a77',sill=kind==='window'?.24:.03
   piece(start,end,0,sill,plaster)
   const pane=piece(start,end,sill,ht-sill,glass,.024)
   pane.material.transparent=true;pane.material.opacity=.34;pane.castShadow=false
   for(const u of [start,(start+end)/2,end])piece(u-.48,u+.48,sill,ht-sill,frame,.058)
   piece(start,end,ht,.035,frame,.072);piece(start,end,sill,.042,frame,.08)
  }
 }
 rooms.forEach(([n,l,t,r,b],i)=>{
  const x=X(l),z=Z(t),w=(r-l)*scale,d=(b-t)*scale
  const cx=x+w/2,cz=z+d/2
  box(cx,cz,w,d,-.22,.21,'#787877')
  const map=material(n).clone();resources.push(map)
  map.repeat.set(w/2.4,d/2.4);map.needsUpdate=true
  const ground=box(cx,cz,w,d,-.01,.01,'floor'+i)
  ground.material.map=map;ground.material.color.set('#ffffff')
  const B=(a,b,u,v,y,h,c)=>box(x+w*a,z+d*b,w*u,d*v,y,h,c)
  const R=(a,b,u,v,y,h,c,ball=false)=>round(x+w*a,z+d*b,w*u,d*v,y,h,c,ball)
  function plant(a,b){
   R(a,b,.092,.092,0,.27,'#bc7f5b')
   for(let i=0;i<7;i++){
    const v=i*2.399
    const leaf=round(x+w*a+.105*Math.cos(v),z+d*b+.105*Math.sin(v),.175,.155,.2,.36+.05*(i%4),['#427054','#75a557','#547e49'][i%3],true)
    leaf.rotation.z=.55*Math.cos(v);leaf.rotation.x=.55*Math.sin(v)
   }
  }
  if(/주방/.test(n)){
   B(.5,.125,.91,.19,0,.77,wood);B(.5,.125,.93,.2,.77,.05,white)
   B(.14,.49,.18,.56,0,.77,wood);B(.14,.49,.2,.57,.77,.05,white)
   B(.54,.125,.26,.12,.82,.018,'#9ba9a8');B(.54,.125,.22,.095,.838,.01,'#708181')
   B(.14,.43,.14,.17,.82,.02,'#373e40')
   for(let k=1;k<6;k++)B(k/6,.222,.008,.012,.09,.64,'#795438')
   if(furniture){
    B(.56,.66,.38,.32,.66,.055,wood)
    for(let a of [.43,.69])for(let b of [.55,.77]){
     B(a,b,.023,.023,0,.66,edge)
     B(a,b<.6?.41:.9,.14,.115,.03,.39,'#718c80')
    }
   }
  }else if(/^욕실/.test(n)){
   B(.5,.21,.8,.32,0,.42,white);R(.5,.21,.69,.24,.42,.02,'#c5dfe4')
   B(.2,.62,.21,.23,0,.46,white);R(.39,.62,.31,.195,.035,.32,white);R(.39,.62,.245,.13,.355,.014,'#bdd6d7')
   R(.76,.84,.3,.17,0,.68,white);R(.76,.84,.23,.13,.68,.018,'#b4d2d7')
  }else if(/드레스|팬트리/.test(n)){
   B(.8,.5,.31,.87,0,1.03,'#e8d6bb')
   for(let k=1;k<5;k++)B(.641,.067+k*.216,.01,.009,.02,1.02,'#998671')
  }else if(furniture&&/침실|안방/.test(n)){
   const size=n==='안방'?.58:.45
   B(.43,.49,size+.16,.82,.01,.018,'#d2b899')
   B(.43,.51,size,.67,.03,.23,wood);B(.43,.51,size,.66,.26,.155,white)
   B(.43,.18,size+.035,.045,.02,.68,'#a58363')
   B(.43,.60,size+.02,.48,.415,.075,i%2?'#adc4c4':'#c79c7e')
   B(.43,.43,size+.024,.09,.49,.03,i%2?'#d6e4e1':'#f0d2bc')
   for(let a of [-1,1])R(.43+size*.235*a,.275,size*.44,.16,.405,.14,white,true)
   B(.84,.24,.15,.16,0,.35,wood);R(.84,.24,.08,.08,.35,.16,white)
  }else if(furniture&&n==='거실'){
   B(.5,.52,.63,.69,.005,.02,'#efe5d1')
   B(.24,.52,.235,.68,.03,.24,'#566f69');B(.135,.52,.07,.69,.26,.43,'#64877f')
   for(let j=0;j<3;j++){
    B(.265,.297+j*.221,.186,.212,.27,.13,'#91b1a5')
    B(.19,.297+j*.221,.07,.21,.37,.27,'#80a198').rotation.z=.16
   }
   for(let a of [.19,.85])B(.24,a,.23,.046,.26,.27,'#739187')
   R(.55,.53,.235,.28,.27,.06,wood);R(.55,.53,.12,.15,.025,.25,edge)
   B(.89,.53,.106,.63,.02,.26,wood);B(.92,.53,.02,.52,.28,.76,'#29343b')
   plant(.84,.125)
  }else if(furniture&&/알파룸/.test(n)){B(.48,.15,.78,.2,0,.72,wood);R(.5,.39,.27,.2,.02,.41,edge)}
 })
}

