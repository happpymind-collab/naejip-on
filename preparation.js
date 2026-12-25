// Keep the dashboard and the finance view on one ledger, in whole won.
const toWon=v=>Math.round((Number(v)||0)*10000)
const displayWon=v=>v%10000===0?money(v/10000):won(v)
function savings(gap,now,end){
 const month=d=>Number(d.slice(0,4))*12+Number(d.slice(5,7))
 const months=end<=now?0:Math.max(1,month(end)-month(now))
 return {months,monthly:months?Math.ceil(Math.max(0,gap)/months):0}
}
function ledger(){
 const a=amounts(),c=s.calc||{},now=today(),end=c.payoff||s.end
 const payments=s.tasks.filter(t=>t.k<3),completed=payments.filter(t=>t.done)
 const total=sum(payments.map(t=>toWon(t.amount))),paid=sum(completed.map(t=>toWon(t.amount)))
 const options=toWon(s.options),optionPaid=Math.min(options,toWon(s.optionPaid))
 const manual=s.balance!=null&&!c.autoLoan&&toWon(s.balance)<=sum(completed.filter(t=>t.k===1).map(t=>toWon(t.amount)))
 const unknown=!c.autoLoan&&!manual&&completed.some(t=>t.k===1&&t.amount)
 const balance=manual?toWon(s.balance):a.principal
 const accrued=c.autoLoan?sum(a.lines.filter(l=>l.repaid).map(l=>interest(l.principal,l.rate,l.start,end<now?end:now))):null
 const cash=paid+optionPaid-balance
 const f=a.f.map(toWon),sale=f[7]-f[8]-f[9],available=(s.saleDate>s.end?0:sale)+f[5]+f[6]
 const extra=sum(f.slice(0,5)),outstanding=total-paid+options-optionPaid
 const need=outstanding+balance+extra,gap=need-available
 return {a,c,f,total,paid,options,optionPaid,balance,unknown,accrued,cash,sale,available,extra,outstanding,need,gap,...savings(gap,now,s.end)}
}
function budgetBreakdown(b){
 return pair('미납 분양대금',displayWon(b.total-b.paid))+pair('남은 옵션 비용',displayWon(b.options-b.optionPaid))+
 pair('중도금 대출 상환',b.unknown?'잔액 미입력':displayWon(b.balance))+
 pair('세금 · 이자 · 기타 비용',displayWon(b.extra))+pair('필요액 합계',displayWon(b.need))+
 '<hr>'+pair('지금 가진 현금',displayWon(b.f[5]))+pair('새로 받을 주담대 총액',displayWon(b.f[6]))+pair(s.saleDate>s.end?'입주 후 매도 · 가용액 제외':'집을 팔고 남는 돈',displayWon(b.sale))+
 pair('쓸 수 있는 돈 합계',displayWon(b.available))
}
function readiness(){
 const b=ledger(),{gap,months,monthly,c}=b
 const cell=(label,value,to)=>btn('<span>'+label+'</span><b>'+value+icon('arrow',14)+'</b>',to,'stat')
 const late=c.autoLoan?displayWon(b.a.late):'금리 설정'
 const next=s.tasks.filter(t=>!t.done&&t.k<3).sort((a,b)=>a.date.localeCompare(b.date))[0]
 const note=b.unknown?'이미 낸 중도금 중 대출 잔액을 입력하면 실제 투입액과 부족액이 더 정확해져요.':
 !b.total?'분양대금 일정을 추가해 자금 계획을 시작하세요.':
 !b.f[5]&&!b.f[6]&&!b.f[7]?'현금·신규 대출·매도 예정액이 모두 0원입니다. 가용 자금을 확인하세요.':
 next?(diff(next.date)<0?'납부 확인 필요 · ':'다음 납부 · ')+date(next.date)+'　'+esc(next.title)+'　'+displayWon(toWon(next.amount)):'등록한 분양대금 납부를 모두 마쳤습니다.'
 const target=months?'월 저축 목표':'지금 필요한 금액'
 const caption=b.unknown?'대출 잔액 확인 전 임시 계산':months?(s.end.slice(0,7)===today().slice(0,7)?'이번 달 1회':'이번 달부터 입주 전월까지 '+months+'회'):'입주 예정일 도래'
 return '<section class="card prep"><div class="row wrap">'+
 '<h2 class="flex"><span class="icon">'+icon('wallet',22)+'</span>나의 입주 준비 현황</h2><div class="flex">'+btn('납부 내역 편집','paymentEditor()','more')+btn('자금 입력','fund()','soft')+'</div></div>'+
 '<div class="goal"><div><small>'+(gap<0?'입주 시 예상 여유 자금':'입주까지 더 필요한 돈')+(b.unknown?' · 잔액 제외':'')+'</small><strong>'+displayWon(Math.abs(gap))+'</strong></div>'+
 '<div><small>'+target+'</small><strong>'+(b.unknown?'잔액 확인 필요':displayWon(months?monthly:Math.max(0,gap)))+'</strong><small>'+caption+'</small></div>'+
 btn('매도가 · 금리 바꿔보기'+icon('arrow',16),'simulate()','simulate')+'</div>'+
 '<div class="stats">'+cell('총 분양가',displayWon(b.total),'paymentEditor()')+cell('유상 옵션 총액',displayWon(b.options),'fund()')+
 cell('지금까지 투입한 내 돈',b.unknown?'잔액 확인':displayWon(b.cash),'cashDetails()')+
 cell('중도금 대출 잔액',b.unknown?'잔액 입력':displayWon(b.balance),c.autoLoan?'calculator()':'fund()')+
 cell('오늘 기준 누적 이자',b.accrued==null?'금리 설정':won(b.accrued),'calculator()')+cell('입주 시 예상 후불이자',late,'calculator()')+
 cell('집을 팔고 남는 돈',displayWon(b.sale),'fund()')+cell('입주에 쓸 수 있는 돈',displayWon(b.available),'fund()')+'</div>'+
 '<div class="row wrap action">'+btn(note,b.unknown?'fund()':!b.total?'task()':!b.f[5]&&!b.f[6]&&!b.f[7]?'fund()':'paymentEditor()','advice')+
 btn('계산 근거'+icon('arrow',15),'cashDetails()','more')+'</div></section>'
}
function cashDetails(){
 const b=ledger()
 form('내 돈과 필요 자금',pair('납부한 분양대금',displayWon(b.paid))+pair('납부한 옵션 비용',displayWon(b.optionPaid))+
 pair('차감할 대출 잔액',b.unknown?'미입력':displayWon(b.balance))+pair('투입한 자기자금',b.unknown?'잔액 확인 필요':displayWon(b.cash))+
 empty('납부 완료한 분양대금과 옵션에서 남은 중도금 대출을 뺀 금액입니다. 기지출한 이사비 등은 제외합니다.')+
 budgetBreakdown(b)+pair(b.gap<0?'예상 여유 자금':'추가 필요액',displayWon(Math.abs(b.gap)))+
 empty('월 목표는 부족액을 남은 저축 횟수로 나누고 원 단위로 올림합니다. 각 납부일에 필요한 현금은 별도로 확인하세요. 누적 이자는 납부 완료 회차의 실행일부터 어제까지 추산하며 예상 총이자에 이미 포함됩니다.')+
 (b.unknown?empty('잔액 미입력으로 상환 원금이 제외된 임시 계산입니다.'):''),()=>modal.close(),null,'닫기')
}

