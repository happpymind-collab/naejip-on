const official='https://www.lottecastle.co.kr/cmm/fms/FileDown.do?fileId=FILE_000000000019364&fileSn=0&saveFileNm=202312070400084370.pdf', complexName='소사역 롯데캐슬 더 뉴엘'
const reference='<button type="button" class="teal" onclick="openNotice()">롯데캐슬 모집공고</button>'
function openNotice(){
 const v=document.createElement('dialog')
 v.className='noticeViewer'
 v.setAttribute('aria-label','소사역 롯데캐슬 더 뉴엘 입주자모집공고')
 v.innerHTML='<div class="row"><h2>입주자모집공고</h2><button aria-label="공고 닫기">'+icon('close')+'</button></div><div class="row wrap"><div class="flex wrap"><button data-p="1">표지</button><button data-p="6">분양가·일정</button><button data-p="38">중도금 대출</button><button data-p="39">후불이자</button></div><a href="sosa-notice.pdf" target="_blank" rel="noopener">PDF 열기 ↗</a></div><div class="sheet"><img alt=""></div><div class="row"><button class="prev">‹ 이전</button><select aria-label="공고 페이지">'+Array.from({length:59},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' / 59쪽</option>').join('')+'</select><button class="next">다음 ›</button><button class="zoom soft">확대</button></div>'
 document.body.append(v)
 const find=q=>v.querySelector(q),sheet=find('.sheet'),img=find('img'),picker=find('select')
 function show(n){
  if(n<1||n>59)return
  picker.value=n
  img.alt='모집공고 '+n+'쪽'
  img.src='notice/'+n+'.webp'
  find('.prev').disabled=n===1
  find('.next').disabled=n===59
  sheet.scrollTo(0,0)
 }
 for(const link of v.querySelectorAll('[data-p]'))link.onclick=()=>show(+link.dataset.p)
 picker.onchange=()=>show(+picker.value)
 find('.prev').onclick=()=>show(+picker.value-1)
 find('.next').onclick=()=>show(+picker.value+1)
 find('.zoom').onclick=img.onclick=()=>{find('.zoom').textContent=sheet.classList.toggle('zoomed')?'맞춤':'확대'}
 find('button').onclick=()=>v.close()
 v.onclose=()=>v.remove()
 v.showModal()
 show(1)
}
const dates=['2024-06-04','2024-12-04','2025-06-04','2026-03-04','2026-09-04','2027-03-04']
const homes={
'59':[59.8212,603,609,615,620,638,649,655,658,661,664],
'84A':[84.6246,738,746,754,762,786,802,811,815,819,823],
'84B · 1호':[84.7392,710,718,726,734,758,774,782,787,791,795],
'84B · 4호':[84.7392,718,726,734,742,766,782,791,795,799,803],
'84C':[84.7606,725,733,741,749,773,789,798,802,806,810],
'101A':[101.5102,869,876,886,895,905,924,934,938,943],
'101B':[101.9688,848,855,864,874,884,903,913,918,923],
'132P':[132.8011,1671]}
function quote(type,floor){
 let a=homes[type],n=+floor
 if(!a||!Number.isInteger(n)||n<1||n>(type.startsWith('101')?28:type.endsWith('4호')?34:35))return 0
 if(type==='132P')return [31,32,35].includes(n)?167100:0
 return a[n<5?n:Math.min(10,4+Math.floor(n/5))]*100||0
}
const won=koreanWon
const plusDays=(d,n)=>d?new Date(Date.parse(d)+n*day).toISOString().slice(0,10):''
function moneyPreview(value){
 return value===''||!Number.isFinite(Number(value))?'':money(Number(value))
}
function moneyField(t,k,v,type,extra){
 return '<label class="moneyLabel">'+t.replace(' (만원)','')+'<span class="moneyInput"><input name="'+k+'" type="'+type+'" inputmode="decimal" value="'+esc(v)+'" '+extra+'><span>만원</span></span><small class="moneyHint">'+moneyPreview(v)+'</small></label>'
}
function syncMoney(input){
 const wrap=input.closest('.moneyInput')
 const hint=wrap?.nextElementSibling
 if(hint?.classList.contains('moneyHint'))hint.textContent=moneyPreview(input.value)
}
document.addEventListener('input',e=>syncMoney(e.target))
const dec=(t,k,v,min=0,max=9999999,req=true)=>(t.includes('(만원)')||['options','optionPaid','balance'].includes(k)?moneyField:field)(t,k,v,'number',(req?'required ':'')+'min="'+min+'" max="'+max+'" step="0.0001"')
function taxes(base,area,count=0,regulated=false){
 // Count indices 0 and 1 represent a single home and qualifying temporary ownership.
 const band=count>=4||count===3&&regulated?12:count===3||count===2&&regulated?8:0
 const rate=band||(base<=6e8?1:base>=9e8?3:Math.round((base/1.5e8-3)*10000)/10000)
 const charge=pct=>Math.floor(base*pct/1000+1e-7)*10
 const tax=charge(rate),edu=charge(band ? 0.4 : rate/10)
 const rural=area>85?charge(band===12?1:band===8 ? 0.6 : 0.2):0
 return {rate,tax,edu,rural,total:tax+edu+rural}
}
function interest(principal,rate,start,end){
 let a=Date.parse(start),b=Date.parse(end),v=0
 while(a<b){
  let year=new Date(a).getUTCFullYear(),next=Date.UTC(year+1,0,1),stop=Math.min(next,b)
  v+=principal*rate/100*(stop-a)/(next-Date.UTC(year,0,1));a=stop
 }
 return Math.round(v)
}
function amounts(c=s.calc||{},tasks=s.tasks,taxOptions=s.taxOptions||[]){
 const total=Math.round(sum(tasks.filter(t=>t.k<3).map(t=>t.amount))*10000)
 const base=Math.max(0,total+Math.round((+c.adjust||0)*10000)+sum(taxOptions.map(toWon)))
 const tax=taxes(base,+c.area,c.homes,c.regulated),end=c.payoff||s.end,cut=c.cut||end
 let lines=tasks.filter(t=>t.k===1).map(t=>{
  let principal=Math.round(Math.min(t.loan??t.amount,t.amount)*10000),rate=t.rate??+c.rate,start=t.draw||t.date||''
  const pending=principal>0&&(!start||!Number.isFinite(Date.parse(start))||!Number.isFinite(rate)||((t.rate==null)&&(c.rate==null||c.rate==='')));
  return {title:t.title,principal,start,rate,pending,late:pending?0:interest(principal,rate,start,cut<end?cut:end),direct:pending?0:interest(principal,rate,start>cut?start:cut,end),repaid:t.done?principal:0}
 })
 let late=sum(lines.map(l=>l.late)),direct=sum(lines.map(l=>l.direct)),principal=sum(lines.map(l=>l.repaid))
 let f=[...s.fund]
 if(c.autoTax)f[0]=tax.total/10000
 if(c.autoLoan)f[1]=(late+direct)/10000
 return {base,tax,lines,late,direct,f,pendingInterest:!!c.autoLoan&&lines.some(l=>l.pending),principal:c.autoLoan?principal:0}
}
function summaryCard(){
 let c=s.calc||{},a=amounts()
 return '<section class="card calc"><div class="row"><h2>입주 비용 자동 계산</h2>'+btn('계산 설정','calculator()','soft')+'</div><div class="metrics">'+
 [['취득 관련 세금 · '+(c.autoTax?'자동 계산':'직접 입력'),won(toWon(a.f[0]))],['입주할 때 낼 중도금 이자',c.autoLoan?won(a.late):'금리 설정'],['입주 가능일부터 은행에 낼 이자',c.autoLoan?won(a.direct):'금리 설정']].map(([name,v])=>btn('<small>'+name+'</small><b>'+v+'</b>','calculator()','metric')).join('')+'</div>'+
 '<p class="muted">'+(a.pendingInterest?'대출받는 날짜나 금리를 모르는 중도금 이자는 뺀 임시 계산입니다. ': '')+(c.autoLoan?'이미 낸 중도금 중 대출받은 돈 '+won(a.principal)+'을 갚을 돈에 넣었습니다. 새로 받을 주택담보대출에는 기존 중도금 대출을 갚을 돈도 포함하세요.':'등록한 중도금 납부 날짜와 금액을 기준으로 계산합니다. 각 회차의 실제 대출 정보를 수정할 수 있어요.')+'</p></section>'
}
function calculator(){
 let c=s.calc||{},loans=s.tasks.filter(t=>t.k===1),yes=(k,text,v)=>'<label class="check"><input type="checkbox" name="'+k+'" '+(v?'checked':'')+'>'+text+'</label>'
 form('입주 비용 계산', '<div class="box muted">집을 살 때 내는 세금과 중도금 대출 이자를 예상하는 화면입니다. 자동 계산을 끄면 자금 입력에서 직접 적은 금액을 사용합니다.</div>'+
 yes('autoTax','집을 살 때 내는 세금(취득세) 자동 계산',c.autoTax!==false)+taxEditor(c)+
 yes('autoLoan','중도금 대출 이자와 갚을 돈 자동 계산',c.autoLoan)+
 dec('중도금 대출 금리 (1년 기준 %)','rate',c.rate??'',0,100,false)+
 '<div class="fields">'+field('입주할 수 있는 첫날 (입주지정기간 시작일)','cut',c.cut||s.end,'date','')+field('대출을 모두 갚는 날 (비워 두면 예상 입주일)','payoff',c.payoff||'','date','')+'</div><p class="muted">입주할 수 있는 첫날을 아직 모르면 예상 입주일을 사용합니다. 소사역 롯데캐슬 공고 기준으로 그 전날까지의 이자는 입주할 때 한꺼번에 내고, 이후 이자는 은행에 직접 냅니다. 실제 날짜가 나오면 바꿔 주세요.</p>'+
 '<details id="loanDetails"><summary>중도금 회차별 대출받은 날짜 · 금액 · 금리 ('+loans.length+')</summary><small>빈칸은 등록한 중도금 납부 날짜·금액과 위 금리를 사용합니다. 내 돈으로 냈거나 이미 전부 갚은 회차는 대출받은 금액에 0을 적으세요. 일부만 갚은 경우와 중간에 바뀐 금리는 반영되지 않습니다.</small>'+
 loans.map((t,i)=>'<h3>'+esc(t.title)+' · '+date(t.date)+' · '+money(t.amount)+'</h3>'+field('대출받은 날짜','draw'+i,t.draw||'','date','')+'<div class="fields">'+dec('대출받은 금액 (만원)','loan'+i,t.loan??'',0,t.amount,false)+dec('이 회차 금리 (1년 기준 %)','rate'+i,t.rate??'',0,100,false)+'</div>').join('')+'</details><div id="interestResult"></div><small>대출받은 날부터 갚기 전날까지 하루 단위로 이자를 계산한 예상액입니다(일반 해 365일, 윤년 366일). 실제 낼 돈은 은행에 확인하세요.</small>',()=>update(true),null,'계산 결과 저장')
 modal.classList.add('wide')
 function update(commit=false){
  modal.querySelectorAll('[aria-invalid=true]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')})
  modal.querySelectorAll('.loanFieldError').forEach(el=>el.remove())
  const d=Object.fromEntries(new FormData(modal.querySelector('form')))
  const autoTax=!!d.autoTax
  $('taxControls').hidden=!autoTax
  $('manualTax').hidden=autoTax
  $('manualTax').querySelector('input').disabled=autoTax
  const area=areaBands.indexOf(d.band)===1?(+c.area>85?+c.area:86):(+c.area<=85&&+c.area>0?+c.area:85)
  const options={autoTax,autoLoan:!!d.autoLoan,rate:d.rate,area,homes:homeCounts.indexOf(d.homeCount),regulated:d.region===regions[1],adjust:d.adjust,cut:d.cut,payoff:d.payoff}
  let index=0,tasks=s.tasks.map(t=>{
   if(t.k!==1)return t
   const i=index++
   return {...t,draw:d['draw'+i],rate:d['rate'+i]===''?null:+d['rate'+i],loan:d['loan'+i]===''?null:+d['loan'+i]}
  })
  let a=amounts(options,tasks),x=a.tax
  const loanErrors=[]
  const loanEnd=d.payoff||s.end
  const loanTasks=tasks.filter(t=>t.k===1)
  // A common rate is only needed by positive-principal rows without their own rate.
  // Explicit 0% is a valid rate; a zero-principal row needs no interest rate.
  const missingRates=a.lines.map((l,i)=>({l,i})).filter(({l,i})=>l.principal>0&&loanTasks[i].rate==null&&d.rate==='')
  const allUseCommon=missingRates.length>0&&a.lines.every((l,i)=>l.principal<=0||loanTasks[i].rate==null)
  if(!loans.length)loanErrors.push({message:'중도금 납부 일정이 없습니다. 먼저 일정 관리 → 납부 내역 편집에서 중도금 날짜와 금액을 등록하세요.'})
  if(allUseCommon)loanErrors.push({message:'중도금 대출 금리를 입력해 주세요. 예: 연 4.2%라면 4.2를 입력하세요. 회차별로 금리가 다르면 아래 각 회차에 입력해도 됩니다.',field:'rate'})
  if(!d.cut)loanErrors.push({message:'입주할 수 있는 첫날을 입력해 주세요. 아직 모르면 예상 입주일을 입력해 주세요.',field:'cut'})
  if(!loanEnd||!Number.isFinite(Date.parse(loanEnd)))loanErrors.push({message:'대출을 모두 갚는 날을 입력해 주세요. 예상 입주일이 등록되어 있으면 그 날짜를 대신 사용할 수 있습니다.',field:'payoff'})
  a.lines.forEach((l,i)=>{
   if(l.principal<=0)return
   if(!l.start||!Number.isFinite(Date.parse(l.start)))loanErrors.push({message:l.title+': 대출받는 날짜를 모르거나 입력하지 않았습니다. 날짜를 확인해 주세요. 대출 없이 내 돈으로 내는 회차라면 대출받은 금액에 0을 입력하세요.',field:'draw'+i,detail:true})
   else if(loanEnd&&l.start>=loanEnd)loanErrors.push({message:l.title+': 대출받는 날짜는 대출을 갚는 날보다 앞이어야 합니다. 두 날짜를 확인해 주세요.',field:'draw'+i,detail:true})
   if(!allUseCommon&&missingRates.some(m=>m.i===i))loanErrors.push({message:l.title+': 이 회차 금리 또는 위의 공통 대출 금리를 입력해 주세요.',field:'rate'+i,detail:true})
   else if(!allUseCommon&&!Number.isFinite(l.rate))loanErrors.push({message:l.title+': 대출 금리를 확인해 주세요.',field:'rate'+i,detail:true})
  })
  let invalidTax=!a.base,invalidLoan=loanErrors.length>0
  $('taxResult').innerHTML=invalidTax?empty('전용면적과 분양대금 일정을 확인하세요.'):pair('세금 계산 기준',won(a.base))+pair('취득세 '+x.rate+'%',won(x.tax))+pair('지방교육세',won(x.edu))+pair('농어촌특별세',won(x.rural))+pair('예상 세금 합계',won(x.total))
  $('interestResult').innerHTML=invalidLoan?'<div class="loanHelp" role="status"><strong>'+(options.autoLoan?'계산을 아직 완료할 수 없어요':'자동 계산을 끈 상태입니다')+'</strong>'+(options.autoLoan?'<ul>'+loanErrors.map(e=>'<li>'+esc(e.message)+'</li>').join('')+'</ul><p>현재 저장한 내용은 그대로 유지됩니다. 실제 정보가 아직 없다면 자동 계산을 끄고 자금 입력에서 예상 금액 또는 확인할 수 있는 금액만 기록하세요.</p>':'<p>자금 입력에 직접 적은 금액을 사용합니다. 자동 계산을 켜려면 중도금 날짜와 금리를 준비해 주세요.</p>')+'</div>':a.lines.map(l=>pair(esc(l.title)+' · '+l.rate+'% 후불',won(l.late))).join('')+pair('입주할 때 한꺼번에 낼 이자',won(a.late))+pair('이후 은행에 직접 낼 이자',won(a.direct))+pair('예상 이자 합계',won(a.late+a.direct))
  if(!commit)return
  if(options.autoLoan&&invalidLoan){
   const help=$('interestResult').querySelector('.loanHelp')
   if(loanErrors.some(e=>e.detail))$('loanDetails').open=true
   const first=loanErrors.find(e=>e.field)
   if(help){help.setAttribute('role','alert');help.setAttribute('tabindex','-1')}
   const input=first&&modal.querySelector('[name="'+first.field+'"]')
   if(input){
    input.setAttribute('aria-invalid','true')
    const note=document.createElement('small')
    note.className='loanFieldError muted'
    note.id='loanFirstError'
    note.style.color='#733b16'
    note.textContent=first.message
    input.closest('label').append(note)
    input.setAttribute('aria-describedby',note.id)
    input.focus({preventScroll:true});input.scrollIntoView({block:'center',behavior:'instant'})
   }else if(help){help.focus({preventScroll:true});help.scrollIntoView({block:'center',behavior:'instant'})}

   return
  }
  if(!options.autoTax)s.fund[0]=Number(d.taxInput);if(options.autoLoan)s.balance=null; s.calc=options;s.tasks=tasks;save(()=>trackEvent('calc_done',{source:'calculator'}))
 }
 modal.querySelector('form').oninput=e=>{if(e.target.name==='rate')e.currentTarget.elements.autoLoan.checked=true;update()};update()
}


function readFields(txt){
 let x=txt.toUpperCase().replace(/[ \t]/g,'').replace(/[，]/g,',')
 let m=x.match(/(\d{3})동(?:제)?(\d{3,4})호/),unit=m?m[1]+'동 '+m[2]+'호':''
 let floor=m?Math.floor(+m[2]/100):+(x.match(/(\d{1,2})층/)?.[1]||0)
 let type=x.match(/(?:^|[^\d])(59|84|101|132)(?:\.\d{2,5})?([ABCＰP])(?=형|타입|[^\w]|$)/m)
 let key=type?type[1]+type[2].replace('Ｐ','P'):Object.keys(homes).find(k=>x.includes(String(homes[k][0])))||(/59형/.test(x)?'59':'')
 if(key.startsWith('84B'))key=m&&[1,4].includes(+m[2]%100)?'84B · '+(+m[2]%100)+'호':''
 let findDate=label=>{
  let d=x.match(new RegExp(label+'[^0-9\\n]{0,12}(20\\d\\d)[년.\\-/](\\d{1,2})[월.\\-/](\\d{1,2})'))
  return d?[d[1],d[2].padStart(2,'0'),d[3].padStart(2,'0')].join('-'):''
 }
 let price=x.match(/(?:총공급금액|공급금액|분양대금|분양금액|분양가격|공급대금)[^\d\n]{0,12}(\d{1,3}(?:[,.]\d{3}){2,3}|\d{9,10})/)
 const value=price?Number(price[1].replace(/\D/g,''))/10000:0
 if(!key&&m)key=unitType(+m[1],+m[2])
 if(!key&&value&&floor){
  const matches=Object.keys(homes).filter(k=>quote(k,floor)===value)
  if(matches.length===1)key=matches[0]
 }
 return {type:key,unit,floor:floor||'',start:findDate('계약(?:체결)?일'),end:findDate('입주(?:예정)?일'),price:value}
}
function unitType(block,unit){
 const floor=Math.floor(unit/100),line=unit%100
 if(line===3&&({102:35,103:35,104:31,105:32})[block]===floor)return '132P'
 const layout=['BAADSS','BSADC','BSADAC','BSADC','BSADAC','BAXYX'][block-101]
 const k={B:'84B · 1호',D:'84B · 4호',A:'84A',C:'84C',S:'59',X:'101A',Y:'101B'}[layout?.[line-1]]
 return quote(k,floor)?k:''
}
async function scan(files,status){
 if(!window.localOCR)await new Promise((resolve,reject)=>{
  let js=document.createElement('script');js.src='ocr/local.js';js.onload=resolve;js.onerror=reject;document.head.append(js)
 })
 let workerPath=URL.createObjectURL(new Blob(["self.fetch=async url=>{if(!String(url).endsWith('kor.traineddata'))throw Error('Unexpected resource');return new Response(Uint8Array.from(atob('"+localOCR.kor+"'),c=>c.charCodeAt(0)))};",localOCR.source],{type:'text/javascript'})),worker,text=''
 try{
  worker=await Tesseract.createWorker('kor',1,{workerPath,langPath:'./ocr',workerBlobURL:false,cacheMethod:'none',gzip:false,logger:m=>{if(m.status==='recognizing text')status.textContent='사진 인식 중 '+Math.round(m.progress*100)+'%'}})
  for(const file of files){
   if(!status.isConnected||!modal.open)break
   let img=await createImageBitmap(file),canvas=document.createElement('canvas'),r=Math.min(2,2600/Math.max(img.width,img.height))
   canvas.width=img.width*r;canvas.height=img.height*r
   let ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.filter='grayscale(1) contrast(1.25)';ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close()
   text+=(await worker.recognize(canvas,{rotateAuto:true})).data.text+'\n'
  }
  return text
 }finally{if(worker)await worker.terminate();URL.revokeObjectURL(workerPath)}
}
function contract(){
 const labels=['계약금 1차','계약금 2차',...dates.map((_,i)=>'중도금 '+(i+1)+'차'),'분양 잔금']
 form('소캐 계약서 가져오기','<p class="muted">'+complexName+' · '+reference+'</p><div class="box"><b>계약서 사진으로 채우기</b><p class="muted">동·호수, 주택형, 공급금액, 계약일 부분을 밝고 반듯하게 찍어 주세요. 주민번호와 서명은 가리세요. 사진과 인식 원문은 기기에서만 처리하고 저장하지 않습니다.</p><div class="flex wrap"><label class="soft">사진 촬영<input hidden type="file" accept="image/*" capture="environment" id="take"></label><label class="line">사진 선택<input hidden type="file" accept="image/*" multiple id="pick"></label></div><p id="scanStatus" class="teal">사진 없이도 주택형과 층으로 시작할 수 있어요.</p><details id="rawBox" hidden><summary>인식한 글자 확인</summary><textarea readonly rows="5" id="raw"></textarea></details></div>'+
 '<div class="fields">'+select('주택형','type',['선택',...Object.keys(homes)],'선택')+field('층','floor','','number','required min="1" max="35"')+field('동·호수 (선택)','unit','','text','maxlength="30"')+dec('총 분양가 (만원)','price','',30000)+field('계약일','start','','date')+field('입주일 또는 예상 계산 기준일','end','','date')+'</div><label class="check"><input type="checkbox" name="endUnconfirmed" checked>정확한 입주일 미정 (계산 기준일만 지정)</label><p id="hint" class="teal"></p><small>공고상 2027년 8월 입주 예정입니다. 정확한 날짜는 별도 통보되며, 계약 조건과 납부 일정은 변경될 수 있습니다.</small>'+
 '<div class="row wrap">'+btn('공고 기준 일정 채우기','fillPlan()','soft')+'<small>계약금 10% · 중도금 60% · 잔금 30%</small></div><div id="plan"></div><p class="muted">날짜와 금액은 계약서와 대조해 수정하세요. 실제로 납부한 회차만 체크하세요. 중도금 대출은 저장 후 계산 설정에서 입력합니다.</p>'+
 '<label class="check"><input type="checkbox" required>계약 내용과 납부 일정을 확인했습니다.</label>',d=>{
  if(!d.d0||!homes[d.type]||d.start>=d.end)return alert('주택형과 날짜를 확인하고 일정을 채워 주세요.')
  let tasks=labels.map((title,i)=>({title,k:i<2?0:i===8?2:1,date:d['d'+i],amount:+d['a'+i],done:!!d['paid'+i]}))
  if(tasks.filter(t=>t.date).some((t,i,a)=>i&&t.date<a[i-1].date)&&!confirm('납부일이 회차 순서와 다릅니다. 계속할까요?'))return
  if(Math.round(sum(tasks.map(t=>t.amount))*10000)!==Math.round(d.price*10000))return alert('납부 금액 합계가 분양가와 다릅니다.')
  if(!confirm('기존 분양대금 일정과 자동 계산 설정을 교체합니다. '+(s.demo?'예시 자금과 예시 일정도 초기화됩니다. ':'')+'저장할까요?'))return
  let other=s.tasks.filter(t=>t.k>=3&&(!s.demo||!['기존 집 매매 계약','입주 사전점검','이사 업체 예약','입주 및 이사'].includes(t.title)))
  if(s.demo){s.fund=Array(10).fill(0);s.options=0;s.optionPaid=0;s.taxOptions=[];s.saleDate=null};s.balance=null
  Object.assign(s,{demo:false,name:complexName,start:d.start,end:d.end,endUnconfirmed:!!d.endUnconfirmed,unit:d.unit,homeType:d.type,floor:d.floor,tasks:[...tasks,...other],calc:{...defaultTax(),area:homes[d.type][0],adjust:homes[d.type][0]>85&&+d.price===quote(d.type,d.floor)?-Math.round(+d.price*454)/10000:0,autoLoan:false}})
  page=2;save()
 },null,'계약 정보 적용')
 modal.classList.add('wide')
 const el=modal.querySelector('form').elements
 let lastPrice=0
 function refresh(force=false){
  const price=quote(el.type.value,el.floor.value)
  if(force||!el.price.value||+el.price.value===lastPrice)el.price.value=price||''
  syncMoney(el.price);lastPrice=price
  $('hint').textContent=price?'공고 분양가 '+money(price)+' · 전용 '+homes[el.type.value][0]+'㎡'+(+el.price.value!==price?' · 입력액과 다릅니다. 계약서를 확인하세요.':''):'공고에 있는 주택형과 층을 선택해 주세요.'
  $('plan').innerHTML=''
  if(el.start.value&&el.end.value&&el.price.value&&price)fillPlan()
 }
 for(let k of ['type','floor','price','start','end'])el[k].onchange=()=>refresh(k==='type'||k==='floor')
 el.unit.onchange=()=>{
  const m=el.unit.value.match(/(\d{3})\D+(\d{3,4})/)
  if(!m)return
  const type=unitType(+m[1],+m[2])
  if(type){el.type.value=type;el.floor.value=Math.floor(+m[2]/100);refresh(true)}
 }
 for(let id of ['take','pick'])$(id).onchange=async e=>{
  let status=$('scanStatus'),files=[...e.target.files],inputs=[$('take'),$('pick'),modal.querySelector('button.primary')]
  if(!files.length)return
  inputs.forEach(x=>x.disabled=true);status.textContent='한국어 인식 준비 중…'
  try{
   let raw=await scan(files,status)
   if(!status.isConnected||!modal.open)return
   $('raw').value=raw;$('rawBox').hidden=false
   let data=readFields(raw),n=0
   for(let [k,v] of Object.entries(data))if(v){el[k].value=v;n++}
   refresh(false);status.textContent=n?'인식한 항목 '+n+'개 · 빈칸과 금액을 원본과 대조해 주세요.':'읽을 수 있는 항목이 없습니다. 가까이 찍거나 직접 입력하세요.'
  }catch(err){console.error(err);status.textContent='사진을 읽지 못했습니다. JPG·PNG 파일이나 직접 입력을 이용하세요.'}
  finally{inputs.forEach(x=>x.disabled=false);e.target.value=''}
 }
 window.fillPlan=()=>{
  let {start,end,price,type,floor}=el
  if(!start.value||!end.value||!quote(type.value,floor.value)||+price.value<30000)return alert('주택형, 층, 분양가, 계약일, 입주 예정일을 확인하세요.')
  let ds=[start.value,plusDays(start.value,30),...dates,end.value],p=+price.value
  $('plan').innerHTML=labels.map((t,i)=>'<div class="payRow"><label class="check"><input type="checkbox" name="paid'+i+'">'+t+'</label>'+field('납부일 (미정은 공란)','d'+i,i===8&&el.endUnconfirmed.checked?'':ds[i],'date','')+dec('금액 (만원)','a'+i,+(i===0?3000:i===1?p/10-3000:i===8?p*.3:p/10).toFixed(4))+'</div>').join('')
 }
}
function contractBar(){
 return '<section class="contractBar row"><div class="grow"><h3>'+esc(s.homeType?s.homeType+' · '+s.floor+'층 '+(s.unit||''):'소사역 롯데캐슬 더 뉴엘')+'</h3><small>'+reference+'</small></div>'+btn(icon('edit',17)+'계약서 등록','contract()','soft')+'</section>'
}










