const exampleEnd='2027-08-31'
const homeCounts=['1주택','일시적 2주택','2주택','3주택','4주택 이상']
const regions=['비조정대상지역','조정대상지역']
const areaBands=['85㎡ 이하','85㎡ 초과']
function koreanWon(v){
 const value=Math.round(v),a=Math.abs(value)
 if(!a)return '0원'
 const pieces=[Math.floor(a/1e12),Math.floor(a/1e8)%10000,Math.floor(a/1e4)%10000,a%10000]
 return (value<0?'-':'')+pieces.map((n,i)=>n?n.toLocaleString('ko-KR')+['조','억','만',''][i]:'').filter(Boolean).join(' ')+(a%10000?'원':' 원')
}
function defaultTax(){return {autoTax:true,area:84.6246,homes:0,regulated:false,adjust:0}}
function updatePlan(v){
 if(v.planVersion===2)return v
 const old=v.end
 const legacy=v.demo&&v.name==='소사역 롯데캐슬'&&diff(old)-diff(v.start)===730&&
  v.tasks.some(t=>t.title==='분양 계약금'&&t.date===v.start)&&
  v.tasks.some(t=>t.title==='입주 및 이사'&&t.date===old)
 if(legacy){
  v.end=exampleEnd
  for(const t of v.tasks)if(t.date===old&&['분양 잔금','입주 및 이사'].includes(t.title))t.date=exampleEnd
  if(v.calc?.cut===plusDays(old,-20))v.calc.cut=plusDays(exampleEnd,-20)
  v.name=complexName
 }
 const oldCalc=v.calc||{}
 const untouchedTax=legacy&&v.fund[0]===2000&&oldCalc.autoTax==null
 const auto=untouchedTax||(oldCalc.autoTax??!v.fund[0])
 v.calc={...defaultTax(),...oldCalc,autoTax:auto,area:Number(oldCalc.area)||homes[v.homeType]?.[0]||84.6246}
 v.planVersion=2
 return v
}
function taxEditor(c){
 const controls=select('우리 가구가 가진 집 수 (새 집 포함)','homeCount',homeCounts,homeCounts[c.homes||0])+
 select('새 집이 있는 지역의 규제 여부','region',regions,regions[c.regulated?1:0])+
 select('실제 집 내부 면적 (전용면적)','band',areaBands,areaBands[+(c.area>85)])+
 dec('세금 계산에 별도로 더하거나 뺄 금액 (만원)','adjust',c.adjust??0,-9999999)
 return '<fieldset class="taxSettings" id="taxControls"><div class="fields">'+controls+'</div>'+
 '<small>취득세는 집을 살 때 내는 세금입니다. 세금 대상 옵션 비용은 자금 입력에서 선택하세요. 이미 선택한 비용은 다시 더하지 마세요. 소사역 롯데캐슬 101·132형을 공고 가격으로 등록하면 부가세를 미리 뺍니다.</small>'+
 '<div id="taxResult"></div><small>개인이 집을 살 때의 예상 세금입니다. 기존 집을 정해진 기간에 파는 등 요건을 충족하는 일시적 2주택을 가정합니다. 주택 수를 계산하는 기준일과 규제 지역 여부를 확인하세요. 세금이 줄거나 추가되는 예외에 해당하면 직접 입력하세요. <a href="https://etax.seoul.go.kr/jsp/AcqutaxCalcAction.view?gnb_id=0610" target="_blank" rel="noopener">세율 보기 ↗</a></small></fieldset>'+
 '<div id="manualTax">'+num('취득세와 관련 세금 총액','taxInput',s.fund[0])+'</div>'
}
function taxSummary(c){
 return c.autoTax?[homeCounts[c.homes||0],regions[c.regulated?1:0],areaBands[+(c.area>85)]].join(' · '):'직접 입력'
}
function toolsRow(){
 return '<div class="reportTools">'+btn('요약 공유','shareModal()','soft')+btn('백업 및 복원','backup()','soft')+btn('엑셀용 CSV 저장','exportCSV()')+btn('인쇄 / PDF 저장','printReport()')+'</div>'
}
function reportRows(){
 const b=ledger(),p=purchaseCosts(b),a=b.a
 const rows=[['분양가',b.total],['중도금 이자',p.interest],['취득 관련 세금',p.tax],['유상 옵션 총액',b.options],['이사·인테리어 등',p.other],['추가 비용 합계',p.extra],['예상 총비용',p.all]]
 if(b.c.autoTax)rows.push(['세금 계산 기준',a.base],['취득세',a.tax.tax],['지방교육세',a.tax.edu],['농어촌특별세',a.tax.rural])
 if(b.c.autoLoan)rows.push(['입주할 때 낼 중도금 이자',a.late],['직접 낼 이자',a.direct])
 rows.push(['납부한 분양대금',b.paid],['아직 안 낸 분양대금',b.total-b.paid],['남은 옵션 비용',b.options-b.optionPaid],['중도금 대출 잔액',b.unknown?null:b.balance],['앞으로 필요한 돈',b.need],['지금 가진 현금',b.f[5]],['새 주택담보대출',b.f[6]],['집을 팔고 남는 돈',b.sale],['입주일까지 쓸 수 있는 돈',b.available],[b.gap<0?'예상 여유 자금':'추가 필요 자금',Math.abs(b.gap)],['월 저축 목표',b.months&&!b.unknown?b.monthly:null])
 return {b,rows,notes:[s.demo?'예시 데이터':'개인 입력값 기준',taxSummary(b.c),b.months?'저축 '+b.months+'회':'입주일 도래',b.unknown?'대출 잔액 제외':'',b.a.pendingInterest?'미정 대출 이자 제외 · 임시 계산':'',moveDateUnconfirmed()?'입주일 미정 · 예상 기준일 계산':'',s.saleDate>s.end?'입주 후 매도대금 제외':''].filter(Boolean).join(' · ')}
}
function exportCSV(){
 const {b,rows,notes}=reportRows()
 const data=[['내집 온 자금 요약표',s.name],['작성일',today()],[moveDateUnconfirmed()?'입주일 미정 · 계산 기준일':'입주 예정일',s.end],['계산 조건',notes],['항목','금액(원)','한글 금액','분양가 대비'],...rows.map(([name,v])=>[name,v??'',v==null?'확인 필요':won(v),v==null?'':percentOf(v,b.total)])]
 const cell=v=>typeof v==='number'?String(v):'"'+(/^[\s]*[=+@-]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"'
 const blob=new Blob(['\uFEFF',data.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='내집 온 자금 요약표 '+today()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function printReport(){
 const {b,rows,notes}=reportRows()
 $('paperReport')?.remove()
 const paper=document.createElement('article')
 paper.id='paperReport'
 paper.innerHTML='<h1>내집 온 · 자금 요약표</h1><h2>'+esc(s.name)+'</h2><p>'+(moveDateUnconfirmed()?'입주일 미정 · 계산 기준일 ':'입주 예정일 ')+date(s.end)+'　 작성일 '+date(today())+'</p><p>'+esc(notes)+'</p><table><thead><tr><th>항목</th><th>한글 금액</th><th>금액(원)</th><th>분양가 대비</th></tr></thead><tbody>'+rows.map(([n,v])=>'<tr><td>'+n+'</td><td>'+(v==null?'확인 필요':won(v))+'</td><td>'+(v==null?'—':v.toLocaleString('ko-KR'))+'</td><td>'+(v==null?'—':percentOf(v,b.total))+'</td></tr>').join('')+'</tbody></table><p>입력한 값으로 계산한 예상액입니다. 대출 원금은 총비용에 중복으로 더하지 않습니다.</p>'
 document.body.append(paper)
 window.addEventListener('afterprint',()=>paper.remove(),{once:true})
 window.print()
}
