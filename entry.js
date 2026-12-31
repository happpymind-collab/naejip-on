function paymentEditor(){
 const rows=s.tasks.filter(t=>t.k<3).map(t=>({...t}))
 function row(t,i){
  return '<div class="payment">'+field('일정명','title'+i,t.title)+select('구분','kind'+i,categories.slice(0,3),categories[t.k])+
  field('납부일 (미정은 공란)','date'+i,t.date||'','date','')+dec('금액 (만원)','amt'+i,t.amount)+
  '<label class="check"><input type="checkbox" name="paid'+i+'" '+(t.done?'checked':'')+'>완료</label></div>'
 }
 form('분양대금 한 번에 편집','<p class="muted">계약서에 맞춰 회차별 날짜와 금액을 바꾸고 실제로 납부한 항목만 체크하세요. 삭제는 일정 관리에서 할 수 있어요.</p>'+
 '<div class="row wrap">'+btn('오늘까지 모두 체크','markPast()','soft')+btn('체크 해제','markPast(false)','more')+'</div>'+
 '<div id="payments">'+rows.map(row).join('')+'</div><div class="row wrap">'+btn('+ 회차 추가','appendPayment()','line')+'<b id="totalPayments"></b></div>',()=>{
  const updated=read()
  if(updated.some(t=>!t.title))return alert('일정명을 입력하세요.')
  if(updated.some(t=>t.k===1&&t.loan>t.amount))return alert('중도금 납부 금액보다 대출받은 금액이 큽니다. 이자·취득세 설정에서 해당 회차의 대출받은 금액을 바꿔 주세요.')
  s.tasks=[...updated,...s.tasks.filter(t=>t.k>=3)];save(()=>trackEvent('calc_done',{source:'payments'}))
 })
 modal.classList.add('wide')
 const formEl=modal.querySelector('form')
 function read(){
  const d=Object.fromEntries(new FormData(formEl))
  return rows.map((t,i)=>{
   const k=categories.indexOf(d['kind'+i])
   const u={...t,title:d['title'+i].trim(),date:d['date'+i],amount:+d['amt'+i],done:!!d['paid'+i],k}
   if(k!==1){delete u.loan;delete u.draw;delete u.rate}
   return u
  })
 }
 function preview(){
  const all=read()
  $('totalPayments').textContent='납부 '+displayWon(sum(all.filter(t=>t.done).map(t=>toWon(t.amount))))+' / 총 '+displayWon(sum(all.map(t=>toWon(t.amount))))
 }
 window.markPast=(on=true)=>{
  rows.forEach((_,i)=>{const d=formEl.elements['date'+i].value;formEl.elements['paid'+i].checked=on&&d&&d<=today()})
  preview()
 }
 window.appendPayment=()=>{
  const t={k:1,title:'중도금 '+(read().filter(t=>t.k===1).length+1)+'차',date:'',amount:0}
  $('payments').insertAdjacentHTML('beforeend',row(t,rows.length));rows.push(t);preview()
 }
 formEl.oninput=preview;preview()
}
function budgetForm(){
 const auto=s.calc?.autoLoan
 const help={6:'입주 시 받을 주택담보대출 전체 금액입니다. 중도금 대출을 갚는 데 쓸 돈도 포함하세요.',8:'지금 집의 대출을 갚을 돈과 세입자에게 돌려줄 보증금을 합쳐 주세요.',9:'중개수수료·양도세·말소비용 등을 합쳐 주세요.'}
 const items=['발코니 확장','시스템 에어컨','그 밖의 옵션']
 const optionFields=items.map((name,i)=>{
  const value=s.taxOptions?.[i]||0
  return '<div><label class="check"><input type="checkbox" name="include'+i+'" '+(value?'checked':'')+'>'+name+'</label><div id="taxItem'+i+'">'+dec(name+' (만원)','taxOption'+i,value||'',0,9999999,false)+'</div></div>'
 }).join('')
 function inputs(indices){
  return '<div class="fields">'+indices.map(i=>{
   const name=[...costs,...sources][i]
   return i===0&&s.calc?.autoTax||i===1&&auto?'<label>'+name+' (자동)<br><span id="autoCost'+i+'">'+won(amounts().f[i]*10000)+'</span></label>':'<div>'+num(name,'n'+i,s.fund[i])+(help[i]?'<small>'+help[i]+'</small>':'')+'</div>'
  }).join('')+'</div>'
 }
 form('입주 자금 입력','<p class="muted">만원 단위로 적어 주세요. 1억 원은 10000을 입력하면 됩니다.</p>'+
 '<h3>입주에 쓸 돈</h3>'+inputs([5,6])+
 '<h3>지금 집을 팔면 얼마가 남나요?</h3><small>팔 계획이 없으면 세 칸 모두 0으로 두세요.</small>'+inputs([7,8,9])+field('집을 판 돈이 들어오는 날 (비워 두면 입주일)','saleDate',s.saleDate||'','date','')+
 '<div class="box" id="salePreview" aria-live="polite"></div>'+
 '<h3>추가 옵션과 중도금 대출</h3><small>분양가에 포함되지 않은 옵션만 적어 주세요.</small><div class="fields">'+dec('추가로 선택한 옵션의 전체 비용 (발코니 확장·에어컨 등)','options',s.options??0)+dec('옵션 비용 중 이미 낸 돈','optionPaid',s.optionPaid??0)+
 (auto?'<label>갚아야 할 중도금 대출 (자동)<br>'+displayWon(amounts().principal)+'</label>':dec('갚아야 할 중도금 대출','balance',s.balance??'',0,9999999,false))+
 '</div><small>'+(auto?'이미 낸 중도금 중 대출로 낸 금액입니다. 다르면 자금 관리의 이자·취득세 설정에서 대출 금액을 바꿔 주세요.':'중도금 대출이 없으면 0을 입력하세요.')+'</small>'+
 '<details '+(s.taxOptions?.some(Number)?'open':'')+'><summary>취득세 계산에 옵션 비용 포함하기</summary><p class="muted">위 옵션 중 집을 살 때 내는 세금(취득세)이 붙는 항목만 골라 계약서의 부가세를 뺀 금액(공급가액)을 적어 주세요. 이미 낸 금액도 포함하세요. 옵션 비용은 한 번만 더합니다.</p>'+
 (Number(s.calc?.adjust)?'<p class="danger">계산 설정에서 직접 조정한 금액은 '+money(Number(s.calc.adjust))+'입니다. 이미 더한 옵션은 다시 선택하지 마세요.</p>':'')+
 optionFields+'<div class="box" id="optionPreview"></div></details>'+
 '<h3>앞으로 더 낼 비용</h3><small>이미 낸 돈은 빼고 적어 주세요.</small>'+inputs([0,1,2,3,4]),d=>{
  if(+d.optionPaid>+d.options)return alert('옵션 비용 중 이미 낸 돈은 유상 옵션 총액을 넘을 수 없습니다.')
  const selected=selectedOptions()
  if(sum(selected.map(toWon))>toWon(d.options))return alert('취득세에 포함할 금액이 유상 옵션 총액보다 큽니다.')
  if(!auto&&toWon(d.balance)>sum(s.tasks.filter(t=>t.done&&t.k===1).map(t=>toWon(t.amount))))return alert('갚아야 할 중도금 대출이 이미 낸 중도금보다 큽니다. 먼저 납부 내역과 대출 금액을 확인하세요.')
  s.saleDate=d.saleDate;s.options=+d.options;s.optionPaid=+d.optionPaid;s.taxOptions=selected
  if(!auto)s.balance=d.balance===''?null:+d.balance
  s.fund=s.fund.map((v,i)=>d['n'+i]==null?v:+d['n'+i]);save(()=>trackEvent('calc_done',{source:'budget'}))
 })
 modal.classList.add('wide')
 const formEl=modal.querySelector('form')
 function selectedOptions(){
  return items.map((_,i)=>{
   const active=formEl.elements['include'+i].checked,el=formEl.elements['taxOption'+i]
   $('taxItem'+i).hidden=!active
   el.disabled=!active
   el.required=active
   el.min='0.0001'
   return active?Number(el.value):0
  })
 }
 function updateSale(){
  const selected=selectedOptions(),included=sum(selected.map(toWon))
  let message='취득세 계산에 더할 금액 '+displayWon(included)
  if(s.calc?.autoTax){
   const estimate=amounts(s.calc,s.tasks,selected).tax.total
   $('autoCost0').textContent=won(estimate)
   message+='<br>예상 취득세와 관련 세금 '+won(estimate)
  }else message+='<br>현재 세금을 직접 입력하고 있습니다. 자금 관리 → 계산 설정에서 취득세 자동 계산을 켜면 반영됩니다.'
  $('optionPreview').innerHTML=message
  const amount=i=>toWon(formEl.elements['n'+i].value)
  const net=amount(7)-amount(8)-amount(9)
  $('salePreview').innerHTML=pair(net<0?'집을 팔 때 더 필요한 돈':'집을 팔고 남는 돈',displayWon(Math.abs(net)))+
    pair('입주까지 쓸 수 있는 돈',displayWon((formEl.elements.saleDate.value>s.end?0:net)+amount(5)+amount(6)))+(formEl.elements.saleDate.value>s.end?'<small>집을 판 돈이 입주일 이후에 들어오므로 입주까지 쓸 돈에서는 뺐습니다.</small>':'')
 }
 formEl.oninput=updateSale
 updateSale()
}


