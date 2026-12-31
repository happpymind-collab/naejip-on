function purchaseCosts(b){
 const interest=b.f[1],tax=b.f[0],other=sum(b.f.slice(2,5))
 const extra=interest+tax+b.options+other
 return {interest,tax,other,extra,all:b.total+extra,missingInterest:!b.c.autoLoan&&!interest,missingTax:!b.c.autoTax&&!tax}
}
function percentOf(n,base){
 return base?(100*n/base).toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%':'—'
}
function costOverview(){
 const b=ledger(),p=purchaseCosts(b),tax=b.a.tax
 const ratio=v=>percentOf(v,b.total)
 const missing=[b.a.pendingInterest?'대출받는 날짜·금리를 몰라 일부 이자 제외': '',p.missingInterest?'중도금 이자':'',p.missingTax?'취득 관련 세금':''].filter(Boolean)
 const row=(name,value,color,action,missingValue=false)=>btn(
  '<span><i class="dot" style="background:'+color+'"></i>'+name+'</span><b>'+(missingValue?'금액 확인':displayWon(value))+'</b><strong>'+(missingValue?'—':ratio(value))+'</strong>'+icon('arrow',14),action,'costRow')
 const pieces=[[p.interest,'#008976'],[p.tax,'#477ac0'],[b.options,'#e5a23f'],[p.other,'#9c90c7']]
 return '<section class="card costPanel"><div class="row wrap">'+
 '<h2 class="flex"><span class="icon">'+icon('wallet',22)+'</span>분양가에 얼마나 더 들까요?</h2>'+btn('이자·취득세 설정','calculator()','soft')+'</div>'+
 '<div class="costLayout"><div class="costHero"><small>분양가 '+displayWon(b.total)+'</small><h3>분양가 외 추가 비용</h3><strong>'+displayWon(p.extra)+'</strong>'+
 (b.total?'<span class="costRatio">분양가의 '+ratio(p.extra)+'</span>':btn('분양대금 입력','paymentEditor()','soft'))+
 (p.extra?'<div class="costBar">'+pieces.map(([n,color])=>'<i style="width:'+100*n/p.extra+'%;background:'+color+'"></i>').join('')+'</div>':'')+
 '<div class="row wrap"><span>예상 총비용</span><b>'+displayWon(p.all)+'</b></div></div>'+
 '<div><div class="costRow muted"><span>항목</span><span>예상 비용</span><span>분양가 대비</span></div>'+
 row('중도금 대출 이자',p.interest,pieces[0][1],'calculator()',p.missingInterest)+
 row('취득세 등 세금',p.tax,pieces[1][1],'calculator()',p.missingTax)+
 row('추가 선택 옵션 비용',b.options,pieces[2][1],'fund()')+
 row('이사·인테리어 등',p.other,pieces[3][1],'fund()')+
 '<div class="costRow emphasis"><span>이자와 세금 합계</span><b>'+displayWon(p.interest+p.tax)+'</b><strong>'+ratio(p.interest+p.tax)+'</strong></div></div></div>'+
 (missing.length?'<p class="costWarning">'+missing.join(' · ')+' · 확인이 필요합니다. 누락된 금액은 계산 설정 또는 자금 입력에서 확인하세요.</p>':'')+
 '<details><summary>이자와 세금 자세히 보기</summary><div class="fields"><div><h3>중도금 대출 이자</h3>'+
 (b.c.autoLoan?pair('입주할 때 한꺼번에 낼 이자',won(b.a.late))+pair('그 이후 은행에 직접 낼 이자',won(b.a.direct))+
 '<small>입주 때 낼 이자는 '+date(plusDays(b.c.cut||s.end,-1))+'까지, 전체 대출 이자는 대출을 갚기 전날까지의 예상 금액입니다.</small>':pair('직접 입력한 이자',won(p.interest)))+
 '</div><div><h3>취득 관련 세금</h3>'+(b.c.autoTax?'<small>'+taxSummary(b.c)+'</small>'+pair('세금 계산 기준',won(b.a.base))+pair('취득세 ('+tax.rate+'%)',won(tax.tax))+pair('지방교육세',won(tax.edu))+pair('농어촌특별세',won(tax.rural)):pair('직접 입력한 세금',won(p.tax)))+
 '</div></div></details><p class="muted">'+(b.c.autoTax?'취득세 자동 계산 · '+taxSummary(b.c):'취득세 직접 입력')+'<br>옵션은 이미 낸 금액까지, 이사·인테리어 등은 앞으로 낼 금액만 포함합니다. 분양가에 포함된 대출 원금은 다시 더하지 않습니다.</p>'+
 '<div class="whatIf">'+presets(false)+'</div></section>'
}
const scenarios=['중도금 금리 1%p 상승','집값 5천만 원 하락','집 팔리는 시기 3개월 지연','새 주택대출 1억 원 감소']
function presets(inDialog){
 return scenarios.map((label,i)=>btn(label,inDialog?'applyPreset('+i+')':'simulate('+i+')','scenarioBtn')).join('')
}
function shiftSale(d,months=3){
 const x=new Date(d+'T00:00:00Z'),day=x.getUTCDate()
 x.setUTCDate(1);x.setUTCMonth(x.getUTCMonth()+months)
 x.setUTCDate(Math.min(day,new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)).getUTCDate()))
 return x.toISOString().slice(0,10)
}
function simulate(index=-1){
 const b=ledger(),p=purchaseCosts(b),auto=b.c.autoLoan&&b.a.lines.length&&!b.a.pendingInterest,now=today(),end=b.c.payoff||s.end
 const initialDate=s.saleDate||s.end
 const values=[1,5000,3,10000],steps=[.1,500,1,1000]
 const labels=['중도금 금리 변동','집값 하락액','집 팔리는 시기 지연','새 주택담보대출 감소액']
 const units=['%p','만원','개월','만원']
 const active=new Set()
 form('입주 자금 비교','<p class="muted">조건을 눌러 숫자를 바꿔 보세요. 여러 조건을 함께 적용해도 원래 계획은 그대로 유지됩니다.</p>'+
 '<div class="whatIf">'+presets(true)+'</div><div class="row adjustHeader"><small>선택한 조건</small>'+btn('모두 초기화','applyPreset(-1)','teal')+'</div><div id="adjustments"></div><p class="teal" id="presetNote"></p><div id="scenario" aria-live="polite"></div>'+
 '<details id="exactPlan"><summary>판매가·날짜·대출 총액 직접 입력</summary>'+
 '<div class="fields">'+dec('기존 집 예상 판매가 (만원)','sale',s.fund[7],0,999999999)+
 field('집을 판 돈이 들어오는 날','receive',initialDate,'date','required min="1900-01-01" max="9999-12-31"')+
 dec('새로 받을 주택담보대출 총액 (만원)','mortgage',s.fund[6],0,999999999)+
 (auto?dec('오늘부터 중도금 금리 변동 (%p)','change',0,-Math.min(...b.a.lines.map(l=>l.rate)),100):'<small>계산 설정에서 중도금 이자 자동 계산을 켜면 금리 변동도 비교할 수 있어요.</small>')+
 '</div></details><p class="muted">기존 집 대출, 돌려줄 보증금, 집을 팔 때 드는 비용은 집을 판 돈이 들어오는 날 정리한다고 가정합니다. 새 주택담보대출은 입주일까지 받는 조건입니다.</p>'+
 (b.a.pendingInterest?empty('일부 대출 이자를 뺀 임시 계산입니다. 대출받는 날짜와 금리를 확인해 주세요.'):b.unknown?empty('대출 잔액이 빠진 임시 계산입니다.'):''),()=>modal.close(),null,'닫기')
 modal.classList.add('wide')
 const formEl=modal.querySelector('form'),fields=formEl.elements
 function preview(){
  const d=Object.fromEntries(new FormData(formEl))
  if(!formEl.checkValidity())return $('scenario').innerHTML=empty('입력 범위를 확인하세요.')
  let delta=0
  if(auto)for(const l of b.a.lines){
   const start=l.start>now?l.start:now
   delta+=interest(l.principal,l.rate+Number(d.change),start,end)-interest(l.principal,l.rate,start,end)
  }
  const proceeds=toWon(d.sale)-b.f[8]-b.f[9],later=d.receive>s.end
  const gap=b.need+delta-b.f[5]-toWon(d.mortgage)-(later?0:proceeds)
  const plan=savings(gap,now,s.end)
  const diff=gap-b.gap
  $('scenario').innerHTML='<div class="box">'+pair('이자와 세금 합계',displayWon(p.interest+delta+p.tax)+' · '+percentOf(p.interest+delta+p.tax,b.total))+
    (auto?pair('중도금 이자 변화',(delta>0?'+':'')+won(delta)):'')+
    pair('입주일까지 집을 팔고 남는 돈',displayWon(later?0:proceeds))+
    pair(gap<0?'입주일 예상 여유 자금':'입주일까지 더 필요한 돈',displayWon(Math.abs(gap)))+
    pair('기존 계획과 비교',diff?displayWon(Math.abs(diff))+(diff>0?' 더 필요':' 절약'):'변동 없음')+
    (plan.months?pair('매달 모아야 할 돈',displayWon(plan.monthly)):'')+
    (later?pair('매도 정산 후 '+(gap-proceeds>0?'부족액':'여유액'),displayWon(Math.abs(gap-proceeds))):pair('기존 집을 최소 얼마에 팔아야 하나요?',displayWon(Math.max(0,gap+toWon(d.sale)))))+'</div>'
 }
 const target=[fields.change,fields.sale,fields.receive,fields.mortgage]
 const base=[0,s.fund[7],initialDate,s.fund[6]]
 const limits=[100,999999999,1200,999999999]
 function refreshButtons(){
  const captions=['중도금 금리 '+(values[0]>0?'+':'')+values[0]+'%p','집값 '+money(values[1])+' 하락','집 팔리는 시기 '+values[2]+'개월 지연','새 주택대출 '+money(values[3])+' 감소']
  modal.querySelectorAll('.scenarioBtn').forEach((el,j)=>{
   el.setAttribute('aria-pressed',active.has(j))
   el.textContent=captions[j]
  })
 }
 function calculate(){
  const notes=[]
  for(const i of active){
   if(i===0&&!auto){notes.push('금리 비교는 이자·취득세 설정에서 중도금 이자 자동 계산을 켜야 적용됩니다.');continue}
   const input=$('delta'+i)
   if(!input.validity.valid){
    $('presetNote').textContent=''
    $('scenario').innerHTML=empty(i===2?'지연 기간을 0~1,200 사이의 정수로 입력하세요.':'입력 범위를 확인하세요.')
    return
   }
   const value=input.valueAsNumber
   values[i]=value
   if(i===0)target[i].value=value
   else if(i===2){
    fields.receive.value=shiftSale(initialDate,value)
    notes.push((s.saleDate?'잔금일 ':'입주일 기준 ')+date(initialDate)+' → '+date(fields.receive.value))
    if(!Number(fields.sale.value))notes.push('판매가가 0원입니다. 아래 직접 입력에서 판매가를 확인하세요.')
   }else{
    const reduced=Math.max(0,base[i]-value)
    target[i].value=reduced
    syncMoney(target[i])
    if(value>base[i])notes.push(labels[i]+'이 원래 금액보다 커서 0원으로 비교합니다.')
    $('hint'+i).textContent=money(value)+' · 변경 후 '+money(reduced)
   }
  }
  refreshButtons()
  $('presetNote').textContent=notes.join(' ')
  preview()
 }
 function editors(){
  $('adjustments').innerHTML=[...active].map(i=>{
   if(i===0&&!auto)return ''
   const min=i===0?fields.change.min:0
   return '<div class="adjustLine"><label for="delta'+i+'">'+labels[i]+'</label><div class="stepControls">'+
    btn('−','stepDelta('+i+',-1)','line')+
    '<span class="moneyInput"><input id="delta'+i+'" type="number" required inputmode="'+(i===0?'decimal':'numeric')+'" min="'+min+'" max="'+limits[i]+'" step="'+(i===0?'any':'1')+'" value="'+values[i]+'"><span>'+units[i]+'</span></span>'+
    btn('＋','stepDelta('+i+',1)','line')+'</div><small id="hint'+i+'"></small></div>'
  }).join('')||(!active.size?'<small>원래 계획과 비교하려면 위 조건을 선택하세요.</small>':'')
  calculate()
 }
 window.stepDelta=(i,dir)=>{
  const el=$('delta'+i)
  el.value=Math.max(+el.min,Math.min(+el.max,Number((Number(el.value)+dir*steps[i]).toFixed(4))))
  calculate()
 }
 window.applyPreset=i=>{
  if(i===-1){
   active.clear();values.splice(0,4,1,5000,3,10000);formEl.reset()
   formEl.querySelectorAll('.moneyInput input').forEach(syncMoney)
  }else if(active.has(i)){
   active.delete(i)
   if(target[i]){target[i].value=base[i];syncMoney(target[i])}
  }else active.add(i)
  editors()
 }
 formEl.oninput=e=>{
  const i=target.indexOf(e.target)
  if(i!==-1&&active.delete(i))editors()
  else calculate()
 }
 applyPreset(index)
}



