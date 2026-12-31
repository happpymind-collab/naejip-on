// 단일 JSON 백업. 기존 IndexedDB plan + localStorage 견적 수첩.
// plan key 2 = 복원 도중 브라우저 종료 시 원래 견적 데이터를 되돌릴 복구 journal.
// 기존 데이터 자체를 다른 저장소로 이전하지 않는다.
const BACKUP_FORMAT='naejip-on-backup'
const BACKUP_VERSION=2
const BACKUP_JOURNAL_KEY=2
let backupBusy=false
const backupObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const backupNumber=v=>typeof v==='number'&&Number.isFinite(v)
// HTML number inputs previously persisted calculation rate/adjust as decimal strings.
// A genuinely empty/absent optional value remains unknown; never coerce booleans,
// whitespace, hex, arrays or objects into a plausible calculation number.
const backupCalcNumber=v=>backupNumber(v)||typeof v==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(v)&&Number.isFinite(Number(v))
const backupUnset=v=>v==null||v===''
const backupWon=v=>Math.round(Number(v??0)*10000)
const backupMoney=v=>backupNumber(v)&&v>=0&&Number.isSafeInteger(backupWon(v))
const backupId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v)
const backupDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
const backupOptionalDate=v=>v==null||v===''||backupDate(v)
const backupAssert=(condition,message)=>{if(!condition)throw new Error(message)}
function backupSafeTree(v,depth=0){
 backupAssert(depth<=40,'백업 파일 구조가 너무 복잡합니다.')
 if(v===null||typeof v==='string'||typeof v==='boolean'||backupNumber(v))return
 backupAssert(v&&typeof v==='object','올바르지 않은 데이터입니다.')
 for(const key of Object.keys(v)){
  backupAssert(!['__proto__','constructor','prototype'].includes(key),'안전하지 않은 데이터 항목입니다.')
  backupSafeTree(v[key],depth+1)
 }
}
function validateBackupPlan(v){
 backupAssert(backupObj(v)&&typeof v.name==='string'&&v.name.trim(),'단지명 정보가 올바르지 않습니다.')
 backupAssert(backupDate(v.start)&&backupDate(v.end)&&v.end>v.start,'입주 기간이 올바르지 않습니다.')
 backupAssert(v.endUnconfirmed==null||typeof v.endUnconfirmed==='boolean','입주 일정 상태가 올바르지 않습니다.')
 backupAssert(v.homeType==null||v.homeType===''||typeof v.homeType==='string'&&['59','84A','84B','84C','101A','101B','132P'].includes(v.homeType.split(' ')[0]),'평면 유형이 올바르지 않습니다.')
 backupAssert(v.unit==null||typeof v.unit==='string','동·호수 정보가 올바르지 않습니다.')
 backupAssert(backupUnset(v.floor)||backupCalcNumber(v.floor)&&Number.isSafeInteger(Number(v.floor))&&Number(v.floor)>0,'층 정보가 올바르지 않습니다.')
 backupAssert(v.checklistVersion==null||v.checklistVersion===1,'지원하지 않는 점검 데이터 버전입니다.')
 backupAssert(v.demo==null||typeof v.demo==='boolean','예시 데이터 표시가 올바르지 않습니다.')
 backupAssert(v.planVersion==null||[1,2].includes(v.planVersion),'지원하지 않는 입주 데이터 버전입니다.')
 backupAssert(Array.isArray(v.fund)&&v.fund.length===10&&v.fund.every(x=>Number.isSafeInteger(x)&&backupMoney(x)),'자금 정보가 올바르지 않습니다.')
 for(const k of ['tasks','issues','checks','vendors'])backupAssert(Array.isArray(v[k])&&v[k].every(x=>backupObj(x)&&typeof x.title==='string'),k+' 데이터가 올바르지 않습니다.')
 backupAssert(v.tasks.every(t=>backupOptionalDate(t.date)&&backupMoney(t.amount)&&Number.isInteger(t.k)&&t.k>=0&&t.k<categories.length),'일정 정보가 올바르지 않습니다.')
 for(const t of v.tasks){
  backupAssert(t.done==null||typeof t.done==='boolean','일정 완료 상태가 올바르지 않습니다.')
  backupAssert(backupUnset(t.loan)||backupMoney(t.loan),'중도금 대출 원금이 올바르지 않습니다.')
  backupAssert(backupUnset(t.rate)||backupNumber(t.rate)&&t.rate>=0&&t.rate<=100,'중도금 연 금리가 올바르지 않습니다.')
  if(t.k===1&&!backupUnset(t.loan))backupAssert(backupWon(t.loan)<=backupWon(t.amount),'중도금 대출 원금이 납부 예정액보다 큽니다.')
  // Empty optional legacy fields are equivalent to a not-entered value; keep
  // nullish defaults in amounts() instead of treating the empty string as zero.
  if(t.loan==='')t.loan=null
  if(t.rate==='')t.rate=null
  backupAssert(backupOptionalDate(t.draw),'대출 실행일이 올바르지 않습니다.')
  if(t.date==null)t.date=''
 }
 backupAssert(v.issues.every(x=>!x.photo||typeof x.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(x.photo)),'하자 사진 형식이 올바르지 않습니다.')
 backupAssert(v.checks.every(x=>x.id==null||backupId(x.id)),'점검 항목 ID 형식이 올바르지 않습니다.')
 if(v.checkStates!=null)backupAssert(backupObj(v.checkStates)&&Object.entries(v.checkStates).every(([k,x])=>backupId(k)&&['d','n',''].includes(x)),'점검 상태가 올바르지 않습니다.')
 backupAssert(v.calc==null||backupObj(v.calc),'계산 설정이 올바르지 않습니다.')
 if(v.calc) {
  const c=v.calc
  for(const key of ['autoTax','autoLoan','regulated'])backupAssert(c[key]==null||typeof c[key]==='boolean','자동 계산 또는 지역 설정이 올바르지 않습니다.')
  backupAssert(backupUnset(c.rate)||backupCalcNumber(c.rate)&&Number(c.rate)>=0&&Number(c.rate)<=100,'자동 계산 연 금리가 올바르지 않습니다.')
  backupAssert(backupUnset(c.adjust)||backupCalcNumber(c.adjust)&&Number.isSafeInteger(backupWon(c.adjust)),'취득세 조정 금액이 올바르지 않습니다.')
  backupAssert(backupUnset(c.area)||backupCalcNumber(c.area)&&Number(c.area)>0,'전용면적이 올바르지 않습니다.')
  backupAssert(!c.autoTax||!backupUnset(c.area)||v.planVersion!==2,'자동 취득세 계산에 필요한 면적이 없습니다.')
  for(const key of ['cut','payoff'])backupAssert(backupOptionalDate(c[key]),'계산 설정 날짜가 올바르지 않습니다.')
  backupAssert(c.homes==null||Number.isInteger(c.homes)&&c.homes>=0&&c.homes<=4,'주택 수 설정이 올바르지 않습니다.')
  if(c.autoLoan)for(const t of v.tasks.filter(t=>t.k===1)){
   const draw=t.draw||t.date,principal=t.loan??t.amount,payoff=c.payoff||v.end
   backupAssert(!draw||!principal||draw<payoff,'상환일이 중도금 대출 실행일보다 빠르거나 같습니다.')
  }
 }
 if(v.roomSizes!=null)backupAssert(backupObj(v.roomSizes)&&Object.values(v.roomSizes).every(rooms=>backupObj(rooms)&&Object.values(rooms).every(dim=>backupObj(dim)&&backupNumber(dim.w)&&dim.w>0&&backupNumber(dim.d)&&dim.d>0&&(dim.note==null||typeof dim.note==='string'))),'실측 정보가 올바르지 않습니다.')
 backupAssert(backupOptionalDate(v.saleDate),'기존 집 매도일이 올바르지 않습니다.')
 for(const key of ['options','optionPaid','balance'])backupAssert(v[key]==null||backupMoney(v[key]),'추가 비용 정보가 올바르지 않습니다.')
 const optionTotal=backupWon(v.options),optionPaid=backupWon(v.optionPaid)
 backupAssert(optionPaid<=optionTotal,'이미 낸 옵션금이 옵션 총액보다 큽니다.')
 if(v.taxOptions!=null){
  backupAssert(Array.isArray(v.taxOptions)&&v.taxOptions.length<=3&&v.taxOptions.every(backupMoney),'옵션 비용 정보가 올바르지 않습니다.')
  backupAssert(v.taxOptions.reduce((a,x)=>a+backupWon(x),0)<=optionTotal,'취득세에 포함한 옵션비가 옵션 총액보다 큽니다.')
 }
 if(v.balance!=null&&!v.calc?.autoLoan){
  const paidMid=v.tasks.filter(t=>t.k===1&&t.done).reduce((a,t)=>a+backupWon(t.amount),0)
  backupAssert(Number.isSafeInteger(paidMid)&&backupWon(v.balance)<=paidMid,'수기 대출 잔액이 납부 완료한 중도금보다 큽니다.')
 }
 return v
}
function validateBackupQuotes(qs){
 backupAssert(Array.isArray(qs),'견적 파일 형식이 올바르지 않습니다.')
 const ids=new Set(), confirmed=new Set()
 return qs.map(q=>{
  backupAssert(backupObj(q)&&backupId(q.id)&&!ids.has(q.id),'견적 ID가 잘못되었거나 중복되었습니다.')
  backupAssert(QUOTE_CATS.includes(q.cat)&&typeof q.name==='string'&&q.name.trim()&&q.name.length<=60,'견적 업체 정보가 올바르지 않습니다.')
  backupAssert(backupNumber(q.amount)&&q.amount>=0&&typeof q.memo==='string'&&q.memo.length<=400&&typeof q.contact==='string'&&q.contact.length<=40&&typeof q.confirmed==='boolean'&&backupNumber(q.created),'견적 내용이 올바르지 않습니다.')
  backupAssert(!q.confirmed||!confirmed.has(q.cat),'같은 카테고리에서 여러 업체가 확정되었습니다.')
  ids.add(q.id);if(q.confirmed)confirmed.add(q.cat)
  return {...q}
 })
}
function parseBackup(raw){
 const v=JSON.parse(raw)
 backupSafeTree(v)
 backupAssert(backupObj(v),'내집 온 백업 파일이 아닙니다.')
 const full=Object.hasOwn(v,'format')||Object.hasOwn(v,'version')&&Object.hasOwn(v,'plan')
 if(full)backupAssert(v.format===BACKUP_FORMAT&&v.version===BACKUP_VERSION&&Object.hasOwn(v,'quotes'),'지원하지 않는 백업 버전입니다.')
 const plan=validateBackupPlan(full?v.plan:v)
 const incomingQuotes=full?validateBackupQuotes(v.quotes):null
 const migrated=migrateChecklist(updatePlan(plan))
 validateBackupPlan(migrated)
 return {plan:migrated,quotes:incomingQuotes,legacy:!full}
}
function backupReadJournal(){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('plan','readonly')
  const req=tx.objectStore('plan').get(BACKUP_JOURNAL_KEY)
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
  tx.onabort=()=>reject(tx.error||new Error('저장소 읽기 실패'))
 })
}
function backupTx(write){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('plan','readwrite')
  tx.oncomplete=()=>resolve()
  tx.onabort=()=>reject(tx.error||new Error('저장소 쓰기 실패'))
  try{write(tx.objectStore('plan'))}catch(e){try{tx.abort()}catch{};reject(e)}
 })
}
function backupWriteRaw(raw){
 if(raw===null)localStorage.removeItem(QUOTE_KEY)
 else localStorage.setItem(QUOTE_KEY,raw)
}
async function recoverBackupRestore(){
 const journal=await backupReadJournal()
 if(!journal)return
 backupAssert(journal.format===BACKUP_FORMAT&&(journal.oldRaw===null||typeof journal.oldRaw==='string'),'복구 기록이 올바르지 않습니다.')
 // 최초 plan 데이터는 아직 수정되지 않았으므로 견적만 원래 값으로 돌린다.
 backupWriteRaw(journal.oldRaw)
 await backupTx(os=>os.delete(BACKUP_JOURNAL_KEY))
 loadQuotes()
}
async function restoreBackup(bundle){
 backupAssert(!backupBusy,'복원 작업이 이미 진행 중입니다.')
 backupBusy=true
 let journalWritten=false
 try{
  // 구형 백업에는 견적 값이 없으므로 현재 견적을 손대지 않는다.
  if(bundle.legacy){
   await backupTx(os=>os.put(bundle.plan,1))
  }else{
   const oldRaw=localStorage.getItem(QUOTE_KEY)
   backupAssert(!(await backupReadJournal()),'복구할 기록이 남아 있습니다. 새로고침 후 다시 시도하세요.')
   await backupTx(os=>os.put({format:BACKUP_FORMAT,oldRaw},BACKUP_JOURNAL_KEY))
   journalWritten=true
   backupWriteRaw(JSON.stringify(bundle.quotes))
   // plan과 복구 기록 삭제를 같은 IDB transaction에서 처리하여 절반 복원 방지.
   await backupTx(os=>{os.put(bundle.plan,1);os.delete(BACKUP_JOURNAL_KEY)})
   journalWritten=false
  }
  s=bundle.plan
  if(!bundle.legacy)loadQuotes()
  page=0;filter=0
 }catch(e){
  if(journalWritten){
   try{await recoverBackupRestore()}catch{
    throw new Error('복원이 중단되었습니다. 기존 입주 기록은 보존했습니다. 저장소 설정 확인 후 페이지를 새로고침하면 견적 복원 전 값으로 복구합니다.')
   }
  }
  throw e
 }finally{backupBusy=false}
}
function download(){
 try{
  // 로드된 견적이 아니라 현재 저장소까지 확인하여 손상 파일을 빈 데이터로 덮지 않는다.
  const raw=localStorage.getItem(QUOTE_KEY)
  const quoteData=raw===null?[]:JSON.parse(raw)
  const data={format:BACKUP_FORMAT,version:BACKUP_VERSION,exportedAt:new Date().toISOString(),plan:s,quotes:quoteData}
  parseBackup(JSON.stringify(data))
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  a.download='내집 온-전체백업-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){alert('백업을 만들지 못했습니다. 기존 기록은 변경되지 않았습니다. '+e.message)}
}
function backup(){
 form('백업 및 복원','<br>'+btn('전체 기록 내려받기','download()','soft')+'<br><br><p class="muted">자금·일정·점검·하자 사진·업체 견적·실측 정보가 한 파일에 포함됩니다. 백업에는 민감한 개인정보가 있으니 공유하지 말고 안전한 곳에 보관하세요.</p><p class="muted">복원하면 현재 입주 기록을 교체합니다. 기존에 만든 구형 백업은 현재 견적 수첩을 그대로 유지합니다. 먼저 전체 기록을 내려받아 두세요.</p>'+field('복원할 내집 온 백업','file','','file','required accept=".json"'),async d=>{
  const button=modal.querySelector('button.primary')
  if(backupBusy)return
  try{
   backupAssert(d.file&&d.file.size>0,'백업 파일을 선택하세요.')
   const bundle=parseBackup(await d.file.text())
   const question=bundle.legacy?'구형 백업입니다. 기존 견적은 유지하고 입주·자금·점검 기록을 복원할까요?':'입주·자금·점검과 견적 수첩을 모두 백업 내용으로 교체할까요?'
   if(!confirm(question))return
   if(button)button.disabled=true
   await restoreBackup(bundle)
   analyticsSaveComplete('backup');modal.close();render()
  }catch(e){alert('복원하지 못했습니다. '+e.message);if(button)button.disabled=false}
 },null,'복원하기')
}
