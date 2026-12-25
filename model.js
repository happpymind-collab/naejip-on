let orbit={angle:.34,pitch:.94,zoom:1}
let modelSizeSync=null
// Called from togglePlanSizes() so 3D arrows/labels follow the toggle without re-rendering the page.
function updateModelSizes(){if(modelSizeSync)modelSizeSync()}
function mountModel(){
 const stage=$('stage')
 modelSizeSync=null
 if(!stage)return; if(mode!=='3D')return mountPaper(stage); furnish.onclick=()=>{furniture=!furniture;render()}; heightBtn.onclick=()=>{tall=!tall;render()}
 const info=floorInfo(),{width,depth,scale,rooms}=info
 let renderer
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}
 catch{stage.innerHTML=empty('이 브라우저에서 3D를 시작하지 못했습니다. 그래픽 가속을 지원하는 Chrome에서 열어 주세요.')+flatPlan(floorInfo());return}
 const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,200)
 const canvas=renderer.domElement
 stage.append(canvas)
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;const daylight=new T.DirectionalLight(0xfff5e5,1.4);daylight.castShadow=true;daylight.shadow.mapSize.set(1024,1024);Object.assign(daylight.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.2,far:40});daylight.shadow.camera.updateProjectionMatrix();daylight.shadow.bias=-.0004;daylight.shadow.normalBias=.018
 daylight.position.set(-6,12,5)
 scene.add(daylight,new T.HemisphereLight(0xfffbf4,0xd8e6ef,1.56))
 const cube=new T.BoxGeometry(),mats=new Map()
 const group=new T.Group()
 scene.add(group)
 function box(x,z,w,d,y,h,color){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color:color.startsWith('floor')?'#ffffff':color,roughness:.9}))
  const mesh=new T.Mesh(cube,mats.get(color))
  mesh.scale.set(w,h,d);mesh.position.set(x,y+h/2,z)
  mesh.castShadow=h>.05;mesh.receiveShadow=true;group.add(mesh);return mesh
 }
 const resources=[];apartment(T,group,info,box,mats,resources)
 // Floor-level double-headed dimension arrows (↔ / ↕) with dashed lines for estimated values.
 const dimGroup=new T.Group()
 dimGroup.visible=showPlanSizes
 scene.add(dimGroup)
 const dimSolid=new T.LineBasicMaterial({color:0x0f4c43,depthTest:false,transparent:true,opacity:.96})
 const dimDashed=new T.LineDashedMaterial({color:0x3f8b80,depthTest:false,dashSize:.12,gapSize:.08})
 const coneSolid=new T.MeshBasicMaterial({color:0x0f4c43,depthTest:false})
 const coneApprox=new T.MeshBasicMaterial({color:0x3f8b80,depthTest:false})
 const coneGeo=new T.ConeGeometry(.07,.2,8)
 resources.push(dimSolid,dimDashed,coneSolid,coneApprox,coneGeo)
 const dimY=.085
 const X=x=>(x-width/2)*scale,Z=z=>(z-depth/2)*scale
 function cone(bx,bz,dx,dz,approx){
  const c=new T.Mesh(coneGeo,approx?coneApprox:coneSolid)
  c.position.set(bx+dx*.1,dimY,bz+dz*.1)
  if(dx===1)c.rotation.z=-Math.PI/2
  else if(dx===-1)c.rotation.z=Math.PI/2
  else if(dz===1)c.rotation.x=Math.PI/2
  else c.rotation.x=-Math.PI/2
  c.renderOrder=8;dimGroup.add(c)
 }
 function dimLine(a,b,approx){
  const geom=new T.BufferGeometry().setFromPoints([a,b])
  const line=new T.Line(geom,approx?dimDashed:dimSolid)
  if(approx)line.computeLineDistances()
  line.renderOrder=7;dimGroup.add(line)
 }
 const labels=[]
 rooms.forEach(([name,x,y,u,v],i)=>{
  const m=dimensions(info,i)
  if(!markRoom(m,i))return
  const el=document.createElement('span')
  el.className='planSize modelSize'
  el.textContent=name
  stage.append(el)
  labels.push({el,kind:'room',points:[new T.Vector3((x+u-width)*scale/2,.55,(y+v-depth)*scale/2)]})
  const pad=Math.min(5.5,Math.max(3,Math.min(u-x,v-y)*.07))
  function dimTag(text,pts,approx){
   const tag=document.createElement('span')
   tag.className='planSize modelSize modelDim'+(approx?' approx':'')
   tag.textContent=text
   stage.append(tag)
   labels.push({el:tag,kind:'dim',points:pts.map(([px,pz])=>new T.Vector3(px,dimY,pz))})
  }
  const hx1=X(x+pad),hx2=X(u-pad),hz=Z(v-pad),hA=m.approxW&&!m.real
  if(hx2-hx1>.3){
   dimLine(new T.Vector3(hx1,dimY,hz),new T.Vector3(hx2,dimY,hz),hA)
   cone(hx2,hz,1,0,hA);cone(hx1,hz,-1,0,hA)
   dimTag(dimText(m.w,m.approxW,m.real),[[(hx1+hx2)/2,hz],[(hx1*2+hx2)/3,hz],[(hx1+hx2*2)/3,hz],[(hx1+hx2)/2,Z(y+pad)]],hA)
  }
  const vx=X(x+pad),vz1=Z(y+pad),vz2=Z(v-pad),vA=m.approxD&&!m.real
  if(vz2-vz1>.3){
   dimLine(new T.Vector3(vx,dimY,vz1),new T.Vector3(vx,dimY,vz2),vA)
   cone(vx,vz2,0,1,vA);cone(vx,vz1,0,-1,vA)
   dimTag(dimText(m.d,m.approxD,m.real),[[vx,(vz1+vz2)/2],[vx,vz1+(vz2-vz1)*.28],[vx,vz1+(vz2-vz1)*.72],[X(u-pad),(vz1+vz2)/2]],vA)
  }
 })
 labels.sort((a,b)=>Number(a.kind==='dim')-Number(b.kind==='dim'))
 function projectTags(){
  const w=stage.clientWidth,h=stage.clientHeight,placed=[]
  for(const {el,points} of labels){
   if(!showPlanSizes){el.style.visibility='hidden';continue}
   const a=el.offsetWidth/2,b=el.offsetHeight/2
   let pick=null
   for(const point of points){
    const p=point.clone().project(cam)
    const x=(1+p.x)*w/2,y=(1-p.y)*h/2
    const left=Math.max(a,Math.min(w-a,x)),top=Math.max(b,Math.min(h-b,y))
    const hide=x<0||y<0||x>w||y>h||placed.some(r=>Math.abs(left-r.left)<a+r.a+2&&Math.abs(top-r.top)<b+r.b+2)
    if(!hide){pick={left,top};break}
   }
   el.style.visibility=pick?'visible':'hidden'
   if(!pick)continue
   placed.push({left:pick.left,top:pick.top,a,b})
   el.style.left=pick.left+'px';el.style.top=pick.top+'px'
  }
 }
 function draw(){
  const a=orbit.angle,p=orbit.pitch
  const ratio=stage.clientWidth/stage.clientHeight
  const size=.55*Math.max((Math.abs(width*Math.cos(a))+Math.abs(depth*Math.sin(a)))*scale/ratio,(Math.abs(width*Math.sin(a))+Math.abs(depth*Math.cos(a)))*scale*Math.sin(p)+(tall?2.5:1.45)*Math.cos(p))/orbit.zoom
  cam.left=-size*ratio;cam.right=size*ratio;cam.top=size;cam.bottom=-size
  cam.position.set(32*Math.sin(a)*Math.cos(p),32*Math.sin(p),32*Math.cos(a)*Math.cos(p))
  cam.lookAt(0,.35,0);cam.updateProjectionMatrix()
  dimGroup.visible=showPlanSizes
  renderer.render(scene,cam)
  projectTags()
 }
 modelSizeSync=()=>draw()
 const resize=new ResizeObserver(()=>{
  if(stage.clientWidth&&stage.clientHeight){renderer.setSize(stage.clientWidth,stage.clientHeight);draw()}
 })
 resize.observe(stage)
 const points=new Map()
 const distance=()=>{const [a,b]=[...points.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 function zoom(factor){orbit.zoom=Math.min(3,Math.max(.55,orbit.zoom*factor));draw()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e)}
 canvas.onpointermove=e=>{
  const last=points.get(e.pointerId);if(!last)return
  const dist=points.size===2?distance():0
  points.set(e.pointerId,e)
  if(dist)return zoom(distance()/dist)
  orbit.angle-=(e.x-last.x)*.009
  orbit.pitch=Math.max(.2,Math.min(1.56,orbit.pitch+(e.y-last.y)*.009))
  draw()
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>points.delete(e.pointerId)
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))}
 $('plus').onclick=()=>zoom(1.18);$('minus').onclick=()=>zoom(1/1.18)
 $('reset').onclick=()=>{orbit={angle:.34,pitch:.94,zoom:1};draw()}
 disposePlan=()=>{modelSizeSync=null;resize.disconnect();daylight.shadow.dispose();cube.dispose();resources.forEach(r=>r.dispose&&r.dispose());mats.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();disposePlan=()=>{}}
}
