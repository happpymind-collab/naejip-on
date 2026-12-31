// Phase 1: Existing local data is the source of truth. Blank task date = TBD.
function moveDateUnconfirmed(plan=s){return plan.endUnconfirmed===true||(plan.endUnconfirmed==null&&(plan.demo||plan.end===exampleEnd))}
function taskDateLabel(d){return d?date(d):'미정'}
function sortTaskDates(a,b){return (a.date||'9999-12-31').localeCompare(b.date||'9999-12-31')||a.i-b.i}
function scheduleRows(){return s.tasks.map((t,i)=>({...t,i})).sort(sortTaskDates)}
function hero(){
 const list=scheduleRows(),done=list.filter(t=>t.done).length,total=list.length,pct=total?Math.round(100*done/total):0,unconfirmed=moveDateUnconfirmed();
 const info=unconfirmed?'정확한 입주일 미정 · 계산 기준 '+date(s.end):'입주 예정일 '+date(s.end);
 return '<section class="hero phaseHero">'+art().replace('0 0 620 250',innerWidth<=720?'280 0 360 250':'0 0 620 250')+'<h2>'+esc(s.name)+'</h2><div class="big">'+(unconfirmed?'예상 '+dd(s.end):dd(s.end))+'</div><p>'+icon('cal',16)+'　'+info+'</p><div class="track"><div class="row" style="gap:3px">등록 일정 완료 <b class="teal">'+done+' / '+total+' · '+pct+'%</b></div><div class="progress" role="progressbar" aria-label="등록 일정 완료율" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><div style="width:'+pct+'%"></div></div></div>'+btn('입주일 설정','settings()','line phaseDateBtn')+'</section>';
}
function nextStep(b){
 let tasks=scheduleRows().filter(t=>!t.done),late=tasks.find(t=>t.date&&t.date<today()),soon=tasks.find(t=>t.date&&diff(t.date)<=30),pending=tasks.find(t=>!t.date&&t.k===7);
 if(late)return {title:'지난 일정 확인',note:late.title+' · '+taskDateLabel(late.date),action:'task('+late.i+')'};
 if(s.demo)return {title:'내 계약 정보 등록',note:'예시가 아닌 실제 계약서로 시작하세요.',action:'contract()'};
 if(!b.total)return {title:'분양대금 입력',note:'계약금·중도금·잔금을 등록하세요.',action:'paymentEditor()'};
 if(b.unknown||b.a?.pendingInterest)return {title:'대출 정보 확인',note:b.a?.pendingInterest?'대출받는 날짜와 금리를 확인해 주세요.':'이미 낸 중도금 중 앞으로 갚을 대출 금액을 입력하세요.',action:b.a?.pendingInterest?'calculator()':'fund()'};
 if(!s.fund.slice(5,8).some(Number))return {title:'나의 입주 자금 입력',note:'현금·대출·기존 집 매도 계획을 확인해 보세요.',action:'fund()'};
 if(soon)return {title:soon.title,note:taskDateLabel(soon.date)+' · '+dd(soon.date),action:'task('+soon.i+')'};
 if(b.gap>0&&pending)return {title:'대출 상담 일정 정하기',note:'입주까지 더 필요한 돈을 확인하고 상담 날짜를 등록하세요.',action:'task('+pending.i+')'};
 if(b.gap>0)return {title:'더 필요한 돈 마련 계획',note:'집을 파는 날짜나 대출 조건을 바꿔 비교해 보세요.',action:'simulate()'};
 const ch=checkStats();if(diff(s.end)<=90&&ch.coreDone<ch.core)return {title:'필수 사전점검 준비',note:'필수 '+ch.coreDone+' / '+ch.core+'개 확인',action:'go(3)'};
 if(tasks.some(t=>!t.date)){const t=tasks.find(t=>!t.date);return {title:'미정 일정 확인',note:t.title+' · 날짜를 알게 되면 등록하세요.',action:'task('+t.i+')'}};
 if(quoteStats().confirmed<QUOTE_CATS.length)return {title:'입주 업체 견적 비교',note:'같은 조건으로 비교하고 필요한 업체만 확정하세요.',action:'go(6)'};
 if(tasks.length){const t=tasks[0];return {title:t.title,note:taskDateLabel(t.date),action:'task('+t.i+')'}};
 return {title:'입주 준비 현황 점검',note:'변경된 일정과 자금을 확인하세요.',action:'go(1)'};
}
function phaseDashboard(){
 const b=ledger(),ch=checkStats(),q=quoteStats(),n=nextStep(b),plan=moveDateUnconfirmed();
 const tile=(label,detail,action,iconName)=>btn('<span class="phaseTileIcon">'+icon(iconName,20)+'</span><span><b>'+label+'</b><small>'+detail+'</small></span>'+icon('arrow',15),action,'phaseTile');
 return '<section class="card phaseQuick"><div class="row wrap"><div><small>지금 할 일</small><h2>'+esc(n.title)+'</h2><p class="muted">'+esc(n.note)+'</p></div>'+btn('확인하기',n.action,'primary')+'</div><div class="phaseGrid">'+
 tile('자금 계산',b.unknown||b.a?.pendingInterest?'입력 확인 필요':b.gap>0?'추가 필요 '+displayWon(b.gap):'예상 여유 '+displayWon(Math.abs(b.gap)),'go(2)','wallet')+
 tile('평면도',s.homeType?esc(s.homeType)+' · 치수 확인':'7개 평형 보기','go(5)','home')+
 tile('견적 비교',q.count+'곳 등록 · '+q.confirmed+'곳 확정','go(6)','phone')+
 tile('사전점검','필수 '+ch.coreDone+' / '+ch.core+'개 확인','go(3)','check')+'</div>'+(plan?'<p class="phaseInfo">정확한 입주일은 아직 정해지지 않았습니다. 비용과 남은 날짜는 입력한 예상 입주일을 기준으로 계산합니다.</p>':'')+'</section>';
}
function schedule(home=false){
 let list=scheduleRows().filter(t=>home?!t.done:filter===0||filter===1&&!t.done||filter===2&&t.done||filter===3&&t.k<3||filter===4&&!t.date),pending=s.tasks.filter(t=>!t.date&&!t.done).length;
 return '<section class="card phaseSchedule">'+head('cal',home?'다가오는 일정':'전체 일정',home?more(1):btn('납부 내역 편집','paymentEditor()','soft'))+
 (home?'':'<div class="phaseMoveDate"><div><small>입주 예정일</small><b>'+(moveDateUnconfirmed()?'미정 · 예상 '+date(s.end):date(s.end))+'</b></div>'+btn('입주일 설정','settings()','line')+'</div><div class="tabs">'+['전체','예정','완료','분양대금','날짜 미정'].map((t,i)=>btn(t+(i===4&&pending?' '+pending:''),'filter='+i+';render()',filter===i?'soft':'')).join('')+'</div><p class="muted">날짜가 아직 확정되지 않았으면 비워 두세요. 날짜 미정 일정은 목록 끝에 표시됩니다.</p>')+
 '<div>'+ (list.slice(0,home?3:undefined).map(t=>'<div class="item">'+(home?'':'<input type="checkbox" aria-label="'+esc(t.title)+' 완료" '+(t.done?'checked':'')+' onchange="s.tasks['+t.i+'].done=this.checked;save()">')+
 '<button class="flex grow phaseScheduleItem" style="text-align:left" onclick="task('+t.i+')"><span class="date">'+(t.date?Number(t.date.slice(5,7))+'월<b>'+t.date.slice(8)+'</b>':'<b>미정</b>')+'</span><span class="grow"><b class="'+(t.done?'done':'')+'">'+esc(t.title)+'</b><small>'+(home?'':taskDateLabel(t.date)+' · ')+categories[t.k]+(t.k<3?' · '+money(t.amount):'')+'</small></span><span class="pill '+(t.done?'':!t.date?'':diff(t.date)<=7?'orange':t.k===4?'blue':'green')+'">'+(t.done?'완료':!t.date?'미정':diff(t.date)<0?'확인 필요':dd(t.date))+'</span></button></div>').join('')||empty('등록한 일정이 없습니다.'))+'</div>'+(!home?'<div class="phaseScheduleActions">'+btn('+ 일정 추가','task()','primary')+btn('대출 상담 추가','task(-1,7)','line')+btn('사전점검 추가','task(-1,4)','line')+btn('입주 일정 추가','task(-1,8)','line')+'</div>':'')+'</section>';
}
function task(i=-1,kind=6){
 let t=s.tasks[i]||{k:kind,date:'',title:kind===7?'대출 상담':kind===4?'입주 사전점검':kind===8?'입주 및 이사':''};
 edit('tasks',i,'일정',field('일정명','title',t.title)+select('분류','type',categories,categories[t.k])+field('날짜 (미정이면 비워 두세요)','date',t.date||'','date','')+'<div id="amt">'+dec('분양대금 (만원)','amount',t.amount||0)+'</div>'+tick('완료 · 분양대금은 납부 완료로 반영',t.done),d=>{
  let k=categories.indexOf(d.type),u={...t,title:d.title.trim(),k,date:d.date||'',amount:k<3?+d.amount||0:0,done:!!d.done};
  if(k!==1){delete u.loan;delete u.draw;delete u.rate}else if(u.loan>u.amount)throw Error('중도금 납부 금액보다 대출받은 금액이 큽니다. 이자·취득세 설정에서 해당 회차의 대출받은 금액을 바꿔 주세요.');
  return u;
 });
 let el=modal.querySelector('select');el.onchange=()=>{$('amt').hidden=el.selectedIndex>=3;$('amt').querySelector('input').disabled=el.selectedIndex>=3};el.onchange();
}
