let orbit={angle:.34,pitch:.94,zoom:1}
function mountModel(){
 const stage=$('stage')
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
 const tags=[]
 rooms.forEach(([name,x,y,u,v],i)=>{
  const m=dimensions(info,i)
  if(!markRoom(m,i))return
  const el=document.createElement('span')
  el.className='planSize modelSize'
  el.textContent=name+'\n'+labelSize(m)
  stage.append(el)
  tags.push({i,el,point:new T.Vector3((x+u-width)*scale/2,.55,(y+v-depth)*scale/2)})
 })
 tags.sort((a,b)=>Number(b.i===space)-Number(a.i===space))
 function projectTags(){
  const w=stage.clientWidth,h=stage.clientHeight,placed=[]
  for(const {el,point} of tags){
   const p=point.clone().project(cam)
   const x=(1+p.x)*w/2,y=(1-p.y)*h/2
   const a=el.offsetWidth/2,b=el.offsetHeight/2
   const left=Math.max(a,Math.min(w-a,x)),top=Math.max(b,Math.min(h-b,y))
   const hide=x<0||y<0||x>w||y>h||placed.some(r=>Math.abs(left-r.left)<a+r.a+2&&Math.abs(top-r.top)<b+r.b+2)
   el.style.visibility=hide?'hidden':'visible'
   if(hide)continue
   placed.push({left,top,a,b})
   el.style.left=left+'px';el.style.top=top+'px'
  }
 }
 function draw(){
  const a=orbit.angle,p=orbit.pitch
  const ratio=stage.clientWidth/stage.clientHeight
  const size=.55*Math.max((Math.abs(width*Math.cos(a))+Math.abs(depth*Math.sin(a)))*scale/ratio,(Math.abs(width*Math.sin(a))+Math.abs(depth*Math.cos(a)))*scale*Math.sin(p)+(tall?2.5:1.45)*Math.cos(p))/orbit.zoom
  cam.left=-size*ratio;cam.right=size*ratio;cam.top=size;cam.bottom=-size
  cam.position.set(32*Math.sin(a)*Math.cos(p),32*Math.sin(p),32*Math.cos(a)*Math.cos(p))
  cam.lookAt(0,.35,0);cam.updateProjectionMatrix()
  renderer.render(scene,cam)
  projectTags()
 }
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
 disposePlan=()=>{resize.disconnect();daylight.shadow.dispose();cube.dispose();resources.forEach(r=>r.dispose());mats.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();disposePlan=()=>{}}
}



