// Simplified rectangular zones traced from the published expanded layouts.
// Units here are drawing coordinates. No construction dimensions were published.
const layouts={
'59':[
['거실',70,120,146,195],['안방',146,120,218,186],['침실1',4,120,70,195],['침실2',159,4,218,69],
['주방·식당',94,4,159,94],['다용도실',69,4,94,44],['현관',40,60,94,94],['욕실1',4,60,40,120],['욕실2',181,69,218,120],
['복도',40,94,181,120],['수납',159,69,181,94],['발코니',146,186,183,222],['실외기실',183,186,218,222]],
'84A':[
['거실',125,128,218,201],['안방',218,94,295,168],['침실1',67,128,125,201],['침실2',5,128,67,201],
['주방·식당',144,5,213,94],['다용도실',213,5,247,42],['드레스룸',247,5,295,94],['욕실2',213,42,247,94],
['욕실1',5,72,41,128],['현관',41,72,75,101],['팬트리',75,72,144,101],['복도',41,101,144,128],['통로',144,94,218,128],
['발코니',218,168,254,201],['실외기실',254,168,295,201]],
'84B':[
['거실',25,208,118,286],['식당',44,170,118,208],['안방',118,183,190,254],['침실1',23,58,92,118],['침실2',23,4,92,58],
['주방·식당',5,118,92,170],['다용도실',5,170,44,208],['욕실1',118,29,151,77],['팬트리',92,4,118,40],['복도',92,40,118,170],
['현관',118,77,151,135],['욕실2',118,135,151,183],['드레스룸',151,135,190,183],['발코니',118,254,153,286],['실외기실',153,254,190,286]],
'84C':[
['거실',24,220,115,294],['식당',44,180,115,220],['안방',115,192,184,261],['침실1',21,73,89,130],['침실2',21,4,89,73],
['주방·식당',4,130,89,180],['다용도실',4,180,44,220],['욕실1',115,41,149,88],['팬트리',89,4,149,29],['복도',89,29,115,180],
['현관',115,88,149,143],['욕실2',115,143,149,192],['드레스룸',149,143,184,192],['발코니',115,261,148,294],['실외기실',148,261,184,294]],
'101A':[
['거실',82,119,176,194],['안방',5,93,82,163],['침실1',176,119,236,194],['침실2',236,119,295,194],
['주방·식당',82,5,147,93],['다용도실',147,5,194,47],['욕실1',147,47,194,93],['욕실2',47,5,82,66],['드레스룸',5,5,47,93],['팬트리',47,66,82,93],
['알파룸',194,16,243,93],['현관',243,56,295,93],['복도',82,93,295,119],['발코니',41,163,82,194],['실외기실',5,163,41,194]],
'101B':[
['거실',19,191,101,277],['안방',142,191,200,249],['침실1',17,56,80,106],['침실2',17,4,80,56],
['주방·식당',4,106,80,151],['다용도실',4,151,40,191],['식당',40,151,101,191],['복도',80,34,101,151],
['욕실1',101,56,138,97],['현관',101,97,138,130],['팬트리',101,130,123,191],['욕실2',123,157,160,191],['드레스룸',160,157,200,191],
['통로',101,191,142,207],['알파룸',101,207,142,277],['발코니',142,249,171,277],['실외기실',171,249,200,277]],
'132P':[
['거실',17,146,99,213],['안방',17,34,84,89],['침실1',294,142,348,192],['침실2',248,165,294,213],['침실3',202,165,248,213],
['주방·식당',4,89,84,146],['다용도실',4,146,17,159],['드레스룸1',17,4,111,34],['욕실2',84,34,111,111],
['팬트리',84,111,131,146],['현관',131,120,206,146],['욕실1',206,120,240,146],['가족실',240,96,294,165],
['욕실3',294,96,318,142],['드레스룸2',318,96,348,142],['복도',99,146,240,165],
['테라스1',240,72,348,96],['테라스2',99,165,202,213],['발코니',294,192,322,213],['실외기실',322,192,348,213]]
}
const floorTypes=['59','84A','84B','84C','101A','101B','132P']
let chosenType='',space=0,mode='2D',disposePlan=()=>{}
function floorInfo(){
 const type=chosenType||s.homeType?.split(' ')[0]||'84A'
 const rooms=layouts[type],area=homes[type==='84B'?'84B · 1호':type][0]
 const width=Math.max(...rooms.map(r=>r[3])),depth=Math.max(...rooms.map(r=>r[4]))
 const indoor=rooms.filter(r=>!/^테라스|발코니|실외기실/.test(r[0]))
 const scale=Math.sqrt(area/sum(indoor.map(([,x,y,u,v])=>(u-x)*(v-y))))
 return {type,rooms,area,width,depth,scale,index:floorTypes.indexOf(type)+9}
}
function dimensions(info,i){
 const [name,x,y,u,v]=info.rooms[i],real=s.roomSizes?.[info.type]?.[name]
 const round=n=>Math.round(n*info.scale*10)*100
 return {name,w:real?.w||round(u-x),d:real?.d||round(v-y),real:!!real,note:real?.note||''}
}
function chooseFloor(type){chosenType=type;space=0;render()}
function switchView(v){mode=v;render()}
function setRoom(i){space=i;render()}
function measure(){
 const info=floorInfo(),d=dimensions(info,space)
 function storeSize(size){
  s.roomSizes??={};s.roomSizes[info.type]??={}
  if(size)s.roomSizes[info.type][d.name]=size
  else delete s.roomSizes[info.type][d.name]
  save()
 }
 form(info.type+' · '+d.name+' 실측',empty('도면을 바라본 방향에서 벽 안쪽 가로와 세로를 mm로 입력하세요. 실측은 치수표에 반영되고 모형의 비율은 유지됩니다.')+
 '<div class="fields">'+['w','d'].map((k,i)=>field((i?'세로':'가로')+' (mm)',k,d.real?d[k]:'','number','required min="1" max="99999"')).join('')+'</div>'+field('메모 (선택)','note',d.note,'text','maxlength="120"'),
 v=>storeSize({w:+v.w,d:+v.d,note:v.note}),d.real?()=>storeSize(null):null)
}
function floorPage(){
 const info=floorInfo(),{type,area,rooms,index}=info,d=dimensions(info,space)
 const unit=(s.homeType||'').split(' ')[0]
 return '<div role="note" class="measureWarning"><b>추정 치수입니다.</b> 가구·가전 주문 전 반드시 현장 실측을 확인하세요.</div><section class="card floor"><div class="row wrap"><h2>소사역 롯데캐슬 더 뉴엘</h2><small>확장형 · 전용 '+area+'㎡</small></div>'+
 '<div class="tabs">'+floorTypes.map(t=>btn(t+(unit===t?' · 우리 집':''),"chooseFloor('"+t+"')",t===type?'soft':'')).join('')+'</div>'+
 '<div class="floorGrid"><div><div class="row wrap"><h2>'+type+'형</h2><div class="tabs">'+['2D','3D','원본'].map(v=>btn(v,"switchView('"+v+"')",v===mode?'soft':'')).join('')+'</div></div>'+
 '<div id="stage" class="view'+mode+'">'+(mode==='2D'?flatPlan(info):mode==='원본'?sourcePlan(info):'')+'</div>'+
 (mode==='3D'?'<div class="row wrap controls"><button id="furnish">'+(furniture?'가구 숨기기':'가구 보기')+'</button><button id="heightBtn">'+(tall?'낮은 벽':'높은 벽')+'</button><div class="flex"><button id="minus">−</button><button id="plus">＋</button><button id="reset">초기화</button></div></div>':planTools())+
 '<p class="muted">'+(mode==='원본'?'분양 당시 자료입니다. 세대 구조, 옵션 안내, 동별 위치를 따로 볼 수 있습니다.':'벽과 창호, 문 방향, 가구는 참고용입니다. 실제 옵션과 좌우 대칭 여부는 원본과 현장에서 확인하세요.')+'</p></div>'+
 '<aside><div class="box"><div class="row"><h2>'+d.name+'</h2><span class="pill '+(d.real?'green':'orange')+'">'+(d.real?'직접 실측':'비율 추정')+'</span></div><div class="amount">'+d.w.toLocaleString()+' × '+d.d.toLocaleString()+' mm</div><small>가로 × 세로'+(d.real?'':' · 가구 주문 전 실측 필수')+'</small><p class="grow">'+esc(d.note)+'</p>'+btn(d.real?'실측 수정':'실측값 입력','measure()','primary')+'</div>'+
 '<h3>공간별 치수 <small>mm</small></h3><div class="roomList">'+rooms.map((r,i)=>{let m=dimensions(info,i);return btn(m.name+'<span>'+(m.real?'실측 ':'약 ')+m.w+' × '+m.d+'</span>','setRoom('+i+')',space===i?'green':'')}).join('')+'</div></aside></div>'+
 '<details><summary>추정 방법과 도면 출처</summary><p>축척과 실내 치수가 없는 확장형 도면입니다. 표시한 실내 사각형의 면적 합계를 전용면적에 맞춰 100mm 단위로 반올림했습니다. 확장 면적과 벽 두께, 꺾인 공간 때문에 실제와 다를 수 있습니다. 3D 벽은 내부가 보이도록 낮춰 표현했고 가구는 배치 예시입니다.</p><a href="https://moneyinfoblog.co.kr/%EC%86%8C%EC%82%AC%EC%97%AD-%EB%A1%AF%EB%8D%B0%EC%BA%90%EC%8A%AC-%EB%8D%94-%EB%89%B4%EC%97%98-%EC%B2%AD%EC%95%BD%EC%A0%95%EB%B3%B4/" target="_blank" rel="noopener">분양 안내에 실린 타입별 평면도 ↗</a>　<a href="https://www.lottecastle.co.kr/APT/AT00401/'+(14605+index-9)+'/plane/view.do" target="_blank" rel="noopener">롯데캐슬 공식 안내 ↗</a></details></section>'
}





