// 사전점검 체크리스트: 15개 구역 + 132P 전용(침실 3·추가 욕실) + 전문 업체 기준 누락 항목
const CHECK_SEV={중대:['high','🔴 중대한 문제'],기능:['mid','🟡 작동 확인'],경미:['low','🟢 가벼운 문제']}
function _ci(id,title,how,sev,tool,core){return {id,title,how,sev,tool:tool||'일반',core:!!core}}
function _bed(prefix,cores){
 const c=n=>cores.includes(n)
 return [
  _ci(prefix+'1','방문과 문틀','문·문틀 개폐와 흠집·비틀림, 걸쇠 상태 확인','기능','일반',c(1)),
  _ci(prefix+'2','벽지와 천장','벽지 들뜸·오염, 천장 물자국·몰딩 확인','경미','일반',c(2)),
  _ci(prefix+'3','마루와 걸레받이','마루 들뜸·소리, 걸레받이 들뜸·벌어짐 확인','기능','일반',c(3)),
  _ci(prefix+'4','조명과 콘센트','조명·스위치·콘센트(충전기 꽂기) 작동 확인','기능','일반',c(4)),
  _ci(prefix+'5','붙박이장','문·서랍·선반·경첩·손잡이 상태 확인','기능','일반',c(5)),
  _ci(prefix+'6','창과 방충망','창·방충망 개폐와 잠금 확인','기능','일반',c(6)),
  _ci(prefix+'7','창틀 주변 마감','창틀 주변 마감·실리콘·누수 흔적 확인','중대','일반',c(7)),
  _ci(prefix+'8','난방 조절기','방별 난방 조절기 표시·작동 확인','기능','일반',c(8))
 ]
}
function _bath(prefix,cores){
 const c=n=>cores.includes(n)
 return [
  _ci(prefix+'1','바닥 배수와 물 고임','바닥에 물을 조금 부어 배수 방향·고임 확인','중대','일반',c(1)),
  _ci(prefix+'2','문턱과 문 하부','문턱 틈과 문 하부 물 닿음·변색 확인','경미','일반',c(2)),
  _ci(prefix+'3','바닥 타일과 줄눈','바닥 타일 들뜸·줄눈 탈락 확인','경미','일반',c(3)),
  _ci(prefix+'4','벽 타일 균열','벽 타일 균열·줄눈 벌어짐 확인','중대','일반',c(4)),
  _ci(prefix+'5','세면대 배수와 누수','세면대에 물을 받았다 빼며 하부 누수·배수 확인','중대','일반',c(5)),
  _ci(prefix+'6','수전과 샤워기','수전·샤워기·호스 연결부 누수·수압 확인','기능','일반',c(6)),
  _ci(prefix+'7','양변기 물 내림','2~3회 물 내림·물탱크 소리·물 새기 확인','기능','일반',c(7)),
  _ci(prefix+'8','도기와 실리콘','도기 흠집·실리콘 곰팡이·들뜸 확인','경미','일반',c(8)),
  _ci(prefix+'9','욕조·샤워 칸막이','칸막이 흔들림·문 개폐·실리콘 확인','기능','일반',c(9)),
  _ci(prefix+'10','환풍기','환풍기 소음·흡입·역류 방지댐퍼 확인','기능','일반',c(10)),
  _ci(prefix+'11','거울과 수납장','거울 흔들림·수납장 문·방수 마감 확인','경미','일반',c(11)),
  _ci(prefix+'12','천장과 조명','천장 물자국·조명 점등·습기 확인','기능','일반',c(12)),
  _ci(prefix+'13','수건걸이와 휴지걸이','고정 견고함·위치 확인','경미','일반',c(13)),
  _ci(prefix+'14','배수구 역경사','배수구 쪽으로 물이 흐르는지, 반대쪽 고임 확인','중대','일반',c(14)),
  _ci(prefix+'15','타일 공명(두드림)','동전으로 타일을 두드려 빈 소리(떠붙임) 확인','기능','일반',c(15)),
  _ci(prefix+'16','천장 점검구 내부','점검구를 열어 배관·보온재·누수 흔적 확인','중대','장비',c(16))
 ]
}
const CHECK_SECTIONS=[
 {id:'s01',title:'01. 방문 준비',info:'사용 가능한 설비는 시공사·동·호수마다 달라요. 방문 당일 전기·수도·가스가 들어오지 않을 수 있으니 시공사에 먼저 확인하고, 사용 가능한 설비만 간단히 메모해 두세요.',items:[
  _ci('s01-1','방문 예약과 출입 서류','방문일·시간, 신분증·계약서 지참 여부를 미리 확인','경미'),
  _ci('s01-2','계약서와 옵션표','계약서·유상 옵션 내역·평면도를 출력해 두고 대조','기능','일반',1),
  _ci('s01-3','점검 도구','수첩·펜·포스트잇, 동전(타진), 수건, 물티슈, 보조배터리 준비','경미'),
  _ci('s01-4','하자 접수 방법','시공사 하자 접수 경로와 접수 마감 기한을 미리 확인','경미')
 ]},
 {id:'s02',title:'02. 현관·복도',items:[
  _ci('s02-1','현관문 잠금 및 개폐 확인','문을 닫고 잠금장치를 2~3회 시험, 개폐 시 걸림 확인','기능','일반',1),
  _ci('s02-2','문 표면과 문틀','문·문틀 흠집, 찍힘, 도장 들뜸 확인','경미'),
  _ci('s02-3','문 닫힘과 고무 패킹','천천히 닫아 자동 잠김·패킹 밀착 확인(종이 끼워 당김)','기능','일반',1),
  _ci('s02-4','현관 바닥 타일','타일 균열·줄눈 탈락·들뜸을 발로 밟아 확인','경미'),
  _ci('s02-5','신발장 문과 서랍','모든 문·서랍 개폐와 경첩·레일 확인','기능'),
  _ci('s02-6','신발장 내부','선반·마감재 흠집, 습기·곰팡이 흔적 확인','경미'),
  _ci('s02-7','중문 레일과 손잡이','미닫이 중문 레일 청결·개폐 부드러움 확인','기능'),
  _ci('s02-8','현관 센서등','어두운 상태에서 동작·점등 시간 확인','경미'),
  _ci('s02-9','복도 벽과 바닥 경계','벽·바닥 경계 들뜸·벌어짐·오염 확인','경미'),
  _ci('s02-x1','디지털도어록(배터리·비상열쇠)','배터리 잔량·비상열쇠 보관 위치 확인, 잠금 2회 시험','기능','일반',1),
  _ci('s02-x2','통신단자함(UTP·광·인터넷)','신발장·복도 단자함을 열어 단자 수·광케이블·표시 확인','기능')
 ]},
 {id:'s03',title:'03. 거실',items:[
  _ci('s03-1','마루 들뜸과 소리','발로 골고루 밟고 이음새 부근을 눌러 들뜸·끼익 소리 확인','기능','일반',1),
  _ci('s03-2','마루 흠집과 이음새','역광에서 마루 표면 흠집·이음새 벌어짐 확인','경미'),
  _ci('s03-3','벽지 오염과 들뜸','벽지 기포·들뜸·시공 오염·이음새 확인','경미'),
  _ci('s03-4','천장 누수 흔적','천장·몰딩 주변 물자국·변색·곰팡이 확인','중대','일반',1),
  _ci('s03-5','아트월과 모서리','아트월 이음새·모서리 마감·들뜸 확인','경미'),
  _ci('s03-6','천장 몰딩과 걸레받이','몰딩·걸레받이 들뜸·벌어짐 확인','경미'),
  _ci('s03-7','커튼 박스','커튼 박스 내부 마감·전기 배선·오염 확인','경미'),
  _ci('s03-8','조명과 스위치','스위치별 점등·조명 밝기·깜빡임 확인','기능'),
  _ci('s03-9','TV 벽면 단자','TV 단자함·콘센트·랜선 연결부 확인','기능'),
  _ci('s03-x1','바닥·벽 수평/수직','구슬을 바닥에 굴리거나 레벨기로 기울기·문틀 수직 확인','중대','장비',1)
 ]},
 {id:'s04',title:'04. 거실 창호',items:[
  _ci('s04-1','창호와 방충망 작동 확인','창·방충망·블라인드 개폐와 잠금 확인','기능','일반',1),
  _ci('s04-2','유리와 창틀','유리 흠집·균열, 창틀 흠집·실리콘 확인','기능'),
  _ci('s04-3','잠금장치와 틈','잠금 후 틈새·흔들림 확인, 종이 끼워 밀폐 확인','기능'),
  _ci('s04-4','방충망과 물 빠짐 구멍','방충망 찢김과 창틀 물 빠짐 구멍 막힘 확인','경미'),
  _ci('s04-5','창 주변 누수 흔적','창틀 주변·벽지 물자국·곰팡이·단열재 노출 확인','중대','일반',1),
  _ci('s04-x1','창문 밀폐·외부 방음','창을 닫고 바람 소리·외부 소음 차단 확인','기능','일반',1),
  _ci('s04-x2','단열·결로·열교 흔적','창틀·외벽 코너 결로·변색 확인, 열화상 카메라로 단열 확인','중대','장비',1)
 ]},
 {id:'s05',title:'05. 주방·식당',items:[
  _ci('s05-1','주방 싱크대 누수 확인','수전을 틀고 5분 뒤 하부장 안쪽 누수 확인','중대','일반',1),
  _ci('s05-2','싱크볼 배수','물을 가득 받았다 빼며 배수 속도·역류 확인','기능','일반',1),
  _ci('s05-3','주방 수전과 호스','수전 회전·호스 연결부·절수 기능 확인','기능'),
  _ci('s05-4','상판과 싱크볼 테두리','상판 균열·싱크볼 테두리 실리콘 상태 확인','경미'),
  _ci('s05-5','주방 벽 타일','벽 타일 균열·줄눈·들뜸 확인','경미'),
  _ci('s05-6','상부장 문','상부장 모든 문 개폐·경첩·댐퍼 확인','기능'),
  _ci('s05-7','하부장과 서랍','서랍·문 개폐, 경첩·레일·손잡이 확인','기능'),
  _ci('s05-8','가구 안쪽 마감','상·하부장 내부 마감·냄새·습기 확인','경미'),
  _ci('s05-9','후드 조명과 흡입','후드 조명·흡입·필터 상태 확인','기능'),
  _ci('s05-10','냉장고 자리','냉장고 자리 폭·높이·전용 콘센트·물 배관 확인','기능'),
  _ci('s05-11','아일랜드 식탁','아일랜드 흔들림·마감·콘센트 확인','경미'),
  _ci('s05-12','주방 바닥과 조명','바닥 타일 들뜸·줄눈, 조명 점등 확인','경미')
 ]},
 {id:'s06',title:'06. 안방',items:_bed('s06-',[7])},
 {id:'s07',title:'07. 침실 1',items:_bed('s07-',[7])},
 {id:'s08',title:'08. 침실 2',items:_bed('s08-',[7])},
 {id:'s09',title:'09. 드레스룸·팬트리',items:[
  _ci('s09-1','수납장 문과 손잡이','수납장 문·손잡이·경첩 상태 확인','기능'),
  _ci('s09-2','옷걸이 봉과 선반','옷걸이 봉 흔들림·선반 처짐 확인','기능'),
  _ci('s09-3','서랍과 화장대','서랍·화장대 개폐와 마감 확인','기능'),
  _ci('s09-4','안쪽 벽과 환기','안쪽 벽 결로·곰팡이, 환기구·조명 확인','기능'),
  _ci('s09-5','팬트리 바닥과 조명','팬트리 바닥 마감·조명 점등 확인','경미')
 ]},
 {id:'s10',title:'10. 공용 욕실',items:_bath('s10-',[1,4,5,7,14,15,16])},
 {id:'s11',title:'11. 안방 욕실',items:_bath('s11-',[1,14,16])},
 {id:'s12',title:'12. 발코니·다용도실',items:[
  _ci('s12-1','벽과 천장','벽·천장 물자국·곰팡이·마감 확인','기능'),
  _ci('s12-2','바닥 타일과 배수','타일 들뜸·줄눈, 배수구 물 빠짐 확인','기능','일반',1),
  _ci('s12-3','세탁기 수도와 배수구','세탁기 수도·호스·배수구 누수·역류 확인','중대','일반',1),
  _ci('s12-4','세탁기·건조기 자리','자리 치수·전용 콘센트·건조기 배기 확인','기능'),
  _ci('s12-5','발코니 창과 잠금','창 개폐·잠금·방충망 확인','기능'),
  _ci('s12-6','난간과 안전 유리','난간 흔들림·유리 깨짐·안전 표시 확인','중대'),
  _ci('s12-7','실외기실 통풍구','통풍구 막힘·실외기 자리·배수 확인','기능'),
  _ci('s12-8','대피 공간','대피 공간 문·설치 품목·환기창 확인','중대')
 ]},
 {id:'s13',title:'13. 전기·환기·안전',items:[
  _ci('s13-1','콘센트 및 조명 작동 확인','휴대폰 충전기로 모든 콘센트·스위치·조명 확인','기능','일반',1),
  _ci('s13-2','분전함 표시','차단기 명칭·누전차단기 시험 버튼·표시 확인','기능','일반',1),
  _ci('s13-3','월패드 화면','화면·터치·호출·에너지 표시 확인','기능'),
  _ci('s13-4','현관 호출과 통화','경비실 호출·통화·문 열림 연동 확인','기능'),
  _ci('s13-5','일괄 소등','일괄 소등 스위치 동작 확인','경미'),
  _ci('s13-6','환기 장치','환기 모드·소음·흡입구·배기구 확인','기능'),
  _ci('s13-7','난방과 온수','난방·온수 온도를 올려 5분 뒤 발열·온수 확인','기능'),
  _ci('s13-8','감지기와 스프링클러','감지기 표시등·스프링클러 헤드 손상 확인','중대'),
  _ci('s13-9','가스 설비','가스 밸브·누설 경보기·환기 확인','중대'),
  _ci('s13-x1','인덕션·하이라이트 전용 차단기','분전함에서 인덕션 전용 차단기·용량 확인','기능','일반',1),
  _ci('s13-x2','전열교환기 필터','전열교환기 필터 오염·필터 교체 위치 확인','경미'),
  _ci('s13-x3','새집증후군·공기질(라돈·TVOC)','라돈·TVOC·포름알데히드 측정기로 공기질 확인','기능','장비')
 ]},
 {id:'s14',title:'14. 유상 옵션·가전',items:[
  _ci('s14-1','발코니 확장 범위','계약 옵션과 실제 확장 범위·창호 위치 확인','기능','일반',1),
  _ci('s14-2','시스템 에어컨','모든 실내기 냉방·난방 시운전, 실외기 위치 확인','기능','일반',1),
  _ci('s14-3','식기세척기','동작·배수·문 닫힘·누수 확인','기능'),
  _ci('s14-4','쿡탑과 오븐','점화·화력·오븐 동작·전용 차단기 확인','기능'),
  _ci('s14-5','빌트인 냉장고','냉장·냉동 온도·문 밀착·소음 확인','기능'),
  _ci('s14-6','알파룸·가변형 벽체','벽체 개폐·마감·옵션 일치 확인','기능'),
  _ci('s14-7','가구와 마감 선택','선택 옵션 색상·자재·수량을 계약서와 대조','기능','일반',1)
 ]},
 {id:'s15',title:'15. 공용부·접수 마무리',items:[
  _ci('s15-1','세대 앞 복도','복도 바닥·벽·천장 마감·오염 확인','경미'),
  _ci('s15-2','엘리베이터와 이동 경로','엘리베이터 작동·손수레 이동 경로 확인','기능'),
  _ci('s15-3','하자 위치와 사진 정리','발견 하자를 공간별로 정리하고 사진·메모 등록','기능'),
  _ci('s15-4','시공사에 별도 접수','현장 접수 외 시공사 앱·방문 접수로도 기록','기능'),
  _ci('s15-5','미확인 항목 재방문','미점검·보완 항목 재방문 일정 확인','기능'),
  _ci('s15-6','현장 퇴실','창문·수도·전원 끄고 문 잠금, 짐 확인','경미'),
  _ci('s15-x1','지하주차장','주차장 입구·배정 구획·조명·환기·균열 확인','기능'),
  _ci('s15-x2','지하창고','창고 위치·문 잠금·습기·결로·누수 확인','기능'),
  _ci('s15-x3','택배함','택배함 위치·사용 방법·잠금 확인','경미'),
  _ci('s15-x4','전기차 충전기','충전기 위치·작동·요금·주차 구획 확인','기능')
 ]},
 {id:'s16',only132:true,title:'침실 3 (132P 전용)',items:_bed('s16-',[7])},
 {id:'s17',only132:true,title:'추가 욕실 (132P 전용)',items:_bath('s17-',[1,14,16])}
]

// 기존 6개 항목(제목만 있던 체크)의 완료 상태를 새 항목 ID로 옮긴다.
const CHECK_LEGACY={
 '현관문 잠금 및 개폐 확인':['s02-1'],
 '거실 바닥 들뜸과 벽지 오염 확인':['s03-1','s03-3'],
 '주방 싱크대 누수 확인':['s05-1'],
 '욕실 배수 및 타일 균열 확인':['s10-1','s10-4'],
 '창호와 방충망 작동 확인':['s04-1'],
 '콘센트 및 조명 작동 확인':['s13-1']
}
function migrateChecklist(v){
 if(!v.checkStates)v.checkStates={}
 if(v.checklistVersion)return v
 const custom=[]
 for(const [i,x] of (v.checks||[]).entries()){
  if(!x||typeof x.title!=='string')continue
  const ids=CHECK_LEGACY[x.title.trim()]
  if(ids){if(x.done)ids.forEach(id=>v.checkStates[id]='d');continue}
  const id=x.id||('c'+i.toString(36)+Math.abs(Array.from(x.title).reduce((h,ch)=>(h*31+ch.charCodeAt(0))|0,7)).toString(36))
  if(x.done)v.checkStates[id]='d';else if(x.na)v.checkStates[id]='n'
  custom.push({id,title:x.title})
 }
 v.checks=custom
 v.checklistVersion=1
 return v
}

let checkMode='core',checkFilter='all',checkSev='',checkQuery='',checkPreview132=false,lastBulk=null,checkToastTimer=null
function checkShow132(){return checkPreview132||String(s?.homeType||'').startsWith('132')}
function checkSections(){return CHECK_SECTIONS.filter(sec=>!sec.only132||checkShow132())}
function checkAllItems(){const a=[];checkSections().forEach(sec=>sec.items.forEach(it=>a.push(it)));return a}
function cCustom(){return s.checks||[]}
function cState(id){return s.checkStates?.[id]||''}
function checkSet(id,v,onSuccess){
 if(!s.checkStates)s.checkStates={}
 if(v)s.checkStates[id]=v;else delete s.checkStates[id]
 save(onSuccess)
}
function checkToggle(id,on){const newlyDone=on&&cState(id)!=='d';checkSet(id,on?'d':'',newlyDone?()=>trackEvent('check_done'):null)}
function checkNa(id){checkSet(id,cState(id)==='n'?'':'n')}
function checkSetMode(m){checkMode=m;drawCheck()}
function checkSetFilter(f){checkFilter=f;drawCheck()}
function checkSetSev(v){checkSev=checkSev===v?'':v;drawCheck()}
function checkSearch(v){checkQuery=v;const l=$('checkList');if(l)l.innerHTML=checkListHtml()}
function togglePreview132(){checkPreview132=!checkPreview132;render()}
function checkStats(){
 const items=checkAllItems(),custom=cCustom()
 let done=0,na=0,core=0,coreDone=0
 items.forEach(it=>{const st=cState(it.id);if(st==='d'){done++;if(it.core)coreDone++}else if(st==='n'){na++;if(it.core)coreDone++}if(it.core)core++})
 custom.forEach(x=>{const st=cState(x.id);if(st==='d')done++;else if(st==='n')na++})
 return {total:items.length+custom.length,core,coreDone,done,na}
}
function checkBadges(it){
 const [c,l]=CHECK_SEV[it.sev]||[]
 return (l?'<span class="cb '+c+'">'+l+'</span>':'')+(it.tool==='장비'?'<span class="cb tool">측정 도구 필요</span>':'')
}
function checkItemHtml(it,custom=false){
 const st=cState(it.id),done=st==='d',na=st==='n'
 return '<div class="ci'+(done?' ok':'')+(na?' na':'')+'">'+
  '<label class="ciTick"><input type="checkbox" '+(done?'checked ':'')+'onchange="checkToggle(\''+it.id+'\',this.checked)" aria-label="'+esc(it.title)+' 완료"></label>'+
  '<div class="ciMain"><div class="ciT"><b>'+esc(it.title)+'</b>'+(custom?'':' '+checkBadges(it))+'</div>'+
  (it.how?'<div class="ciH">'+esc(it.how)+'</div>':'')+'</div>'+
  '<button type="button" class="ciNa'+(na?' on':'')+'" aria-pressed="'+na+'" onclick="checkNa(\''+it.id+'\')">해당 없음</button>'+
  (custom?'<button type="button" class="ciEdit" aria-label="수정" onclick="checkEdit('+it._i+')">'+icon('edit',15)+'</button>':'')+
 '</div>'
}
function checkMatch(it,sec){
 if(checkMode==='core'&&!it.core)return false
 if(checkSev==='장비'){if(it.tool!=='장비')return false}
 else if(checkSev&&it.sev!==checkSev)return false
 const st=cState(it.id)
 if(checkFilter==='todo'&&st)return false
 if(checkFilter==='done'&&st!=='d')return false
 if(checkFilter==='na'&&st!=='n')return false
 const q=checkQuery.trim().toLowerCase()
 if(q&&!(it.title.toLowerCase().includes(q)||(it.how||'').toLowerCase().includes(q)||sec.title.toLowerCase().includes(q)))return false
 return true
}
function checkSectionHtml(sec,items){
 const d=sec.items.filter(it=>cState(it.id)==='d').length,n=sec.items.filter(it=>cState(it.id)==='n').length,p=d+n,pct=sec.items.length?Math.round(100*p/sec.items.length):0
 return '<section class="csec">'+
  '<div class="csecHead"><div class="grow"><h3>'+esc(sec.title)+'</h3><div class="csecMeta">'+p+' / '+sec.items.length+' 확인 · 완료 '+d+(n?' · 해당 없음 '+n:'')+'<span class="cbar"><i style="width:'+pct+'%"></i></span></div></div>'+
  '<button type="button" class="bulk" onclick="checkBulk(\''+sec.id+'\')">이 구역 모두 완료</button></div>'+
  (sec.info?'<div class="cinfo">'+esc(sec.info)+'</div>':'')+
  '<div class="citems">'+items.map(it=>checkItemHtml(it)).join('')+'</div></section>'
}
function checkListHtml(){
 let html='',shown=0
 for(const sec of checkSections()){
  const items=sec.items.filter(it=>checkMatch(it,sec))
  if(!items.length)continue
  shown+=items.length;html+=checkSectionHtml(sec,items)
 }
 if(checkSev===''){
  const q=checkQuery.trim().toLowerCase()
  const list=cCustom().map((x,i)=>Object.assign({},x,{_i:i})).filter(x=>{
   const st=cState(x.id)
   if(checkFilter==='todo'&&st)return false
   if(checkFilter==='done'&&st!=='d')return false
   if(checkFilter==='na'&&st!=='n')return false
   return !q||x.title.toLowerCase().includes(q)
  })
  if(list.length){
   shown+=list.length
   html+='<section class="csec"><div class="csecHead"><div class="grow"><h3>내가 추가한 항목</h3><div class="csecMeta">'+list.length+'개</div></div>'+btn('+ 항목 추가','checkEdit()','soft')+'</div><div class="citems">'+list.map(x=>checkItemHtml(x,true)).join('')+'</div></section>'
  }
 }
 if(!shown)return '<div class="box muted" style="margin-top:10px">조건에 맞는 점검 항목이 없어요.'+(checkMode==='core'?' <button type="button" class="teal" onclick="checkSetMode(\'all\')">전체 항목 보기</button>':'')+'</div>'
 return '<div class="checkShown">표시 '+shown+'개</div>'+html
}
function checkCardInner(){
 const st=checkStats(),proc=st.done+st.na,pct=st.total?Math.round(100*proc/st.total):0
 const chip=(on,label,fn)=>'<button type="button" class="'+(on?'on':'')+'" onclick="'+fn+'">'+label+'</button>'
 const is132=s?.homeType&&String(s.homeType).startsWith('132')
 return '<div class="row"><h2 class="flex"><span class="icon">'+icon('check',22)+'</span>사전점검 체크리스트 <small>완료 '+st.done+(st.na?' · 해당 없음 '+st.na:'')+' / '+st.total+'</small></h2><div class="flex">'+btn('+ 항목 추가','checkEdit()','more')+'</div></div>'+
  '<div class="checkTools">'+
   '<div class="seg">'+chip(checkMode==='core','필수 점검 '+st.core,'checkSetMode(\'core\')')+chip(checkMode==='all','전체 항목 '+st.total,'checkSetMode(\'all\')')+'</div>'+
   (is132?'<span class="pill">132P · 침실 3·욕실 3 포함</span>':'<button type="button" class="ckMin" onclick="togglePreview132()">'+(checkShow132()?'132P 항목 숨기기':'132P 항목 보기')+'</button>')+
   btn('CSV 저장','checkCSV()','ckMin')+
  '</div>'+
  '<div class="checkFilters">'+
   '<input type="search" class="checkSearch" placeholder="항목·점검 방법 검색" aria-label="점검 항목 검색" value="'+esc(checkQuery)+'" oninput="checkSearch(this.value)">'+
   '<div class="chips">'+[['all','전체'],['todo','미점검'],['done','완료'],['na','해당 없음']].map(([k,l])=>chip(checkFilter===k,l,'checkSetFilter(\''+k+'\')')).join('')+'</div>'+
   '<div class="chips">'+chip(checkSev==='','등급 전체','checkSetSev(\'\')')+['중대','기능','경미'].map(k=>chip(checkSev===k,CHECK_SEV[k][1],'checkSetSev(\''+k+'\')')).join('')+chip(checkSev==='장비','🔧 측정 도구 필요','checkSetSev(\'장비\')')+'</div>'+
  '</div>'+
  '<div class="checkProg" aria-label="전체 진행률"><i style="width:'+pct+'%"></i></div>'+
  '<div id="checkList">'+checkListHtml()+'</div>'
}
function drawCheck(){const c=$('checkCard');if(c)c.innerHTML=checkCardInner()}
function checklistPage(){
 return '<div class="checkWrap">'+
  '<section class="card checkCard" id="checkCard">'+checkCardInner()+'</section>'+
  '<aside class="checkAside">'+issues()+'<div class="box muted">항목을 완료로 바꾸면 체크 상태가 이 브라우저에 자동 저장돼요. 하자 사진과 보수 상태는 오른쪽 하자 기록에서 관리합니다.</div></aside>'+
 '</div>'
}
function checkHomeCard(){
 const st=checkStats(),proc=st.done+st.na,pct=st.total?Math.round(100*proc/st.total):0
 const todoCore=checkAllItems().filter(it=>it.core&&cState(it.id)!=='d'&&cState(it.id)!=='n').sort((a,b)=>['중대','기능','경미'].indexOf(a.sev)-['중대','기능','경미'].indexOf(b.sev)).slice(0,3)
 return '<section class="card"><div class="row"><h2 class="flex"><span class="icon">'+icon('check',22)+'</span>사전점검 체크리스트 <small>완료 '+st.done+(st.na?' · 해당 없음 '+st.na:'')+' / '+st.total+'</small></h2>'+more(3)+'</div>'+
  '<div class="checkProg"><i style="width:'+pct+'%"></i></div>'+
  (todoCore.length?todoCore.map(it=>'<div class="row homeCi"><b>'+esc(it.title)+'</b>'+checkBadges(it)+'</div>').join(''):'<div class="box muted">필수 점검 항목을 모두 확인했어요.</div>')+
  '<div class="row" style="margin-top:12px"><span class="muted">필수 점검 '+st.coreDone+' / '+st.core+' 확인</span>'+btn('사전점검 열기'+icon('arrow',15),'go(3)','soft')+'</div></section>'
}
function checkBulk(sid){
 const sec=checkSections().find(x=>x.id===sid);if(!sec)return
 const targets=sec.items.filter(it=>checkMode==='all'||it.core)
 const ids=targets.filter(it=>{const st=cState(it.id);return st!=='d'&&st!=='n'}).map(it=>it.id)
 if(!ids.length){checkToast('이 구역은 이미 모두 확인했어요.');return}
 if(!s.checkStates)s.checkStates={}
 const prev={};ids.forEach(id=>{prev[id]=s.checkStates[id]||'';s.checkStates[id]='d'})
 lastBulk={ids,prev}
 save(()=>trackEvent('check_done',{bulk:true}))
 checkToast(sec.title+' · '+ids.length+'개 완료',true)
}
function undoBulk(){
 if(!lastBulk)return
 for(const id of lastBulk.ids){if(lastBulk.prev[id])s.checkStates[id]=lastBulk.prev[id];else delete s.checkStates[id]}
 lastBulk=null
 save()
 checkToast('되돌렸어요.')
}
function checkToast(msg,undo){
 let t=$('checkToast');if(t)t.remove()
 t=document.createElement('div');t.id='checkToast';t.className='checkToast'
 t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button" onclick="undoBulk()">되돌리기</button>':'')
 document.body.append(t)
 clearTimeout(checkToastTimer);checkToastTimer=setTimeout(()=>t.remove(),9000)
}
function checkCSV(){
 const rows=[['구역','항목','등급','장비','상태','점검 방법']]
 checkSections().forEach(sec=>sec.items.forEach(it=>{
  const st=cState(it.id)
  rows.push([sec.title,it.title,it.sev,it.tool==='장비'?'장비 필요':'일반',st==='d'?'완료':st==='n'?'해당 없음':'미점검',it.how])
 }))
 cCustom().forEach(x=>{const st=cState(x.id);rows.push(['내가 추가한 항목',x.title,'','',st==='d'?'완료':st==='n'?'해당 없음':'미점검',''])})
 const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='내집 온 사전점검-'+today()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
