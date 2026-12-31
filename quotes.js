// 업체 견적 비교 수첩(localStorage) · 내 자금·점검 요약 카드 공유 · GA4 이벤트 래퍼
const QUOTE_KEY='naejip_on_quotes_v1'
const QUOTE_CATS=['이사','입주청소','줄눈','탄성코트','중문','사전점검','가전·가구','기타']
const SHARE_URL='https://happpymind-collab.github.io/naejip-on/'
let quotes=[],quoteFilter='전체',quoteToastTimer=null


function quoteId(){return 'q'+Date.now().toString(36)+Math.floor(Math.random()*900+100)}
function loadQuotes(){
 try{
  const raw=JSON.parse(localStorage.getItem(QUOTE_KEY)||'[]')
  quotes=Array.isArray(raw)?raw.filter(q=>q&&typeof q.name==='string').map(q=>({
   id:typeof q.id==='string'&&q.id?q.id:quoteId(),
   cat:QUOTE_CATS.includes(q.cat)?q.cat:'기타',
   name:String(q.name).slice(0,60),
   amount:Number.isFinite(+q.amount)?Math.max(0,+q.amount):0,
   memo:typeof q.memo==='string'?q.memo.slice(0,400):'',
   contact:typeof q.contact==='string'?q.contact.slice(0,40):'',
   confirmed:!!q.confirmed,
   created:Number.isFinite(+q.created)?+q.created:0
  })):[]
 }catch(e){quotes=[]}
}
function storeQuotes(){
 try{ localStorage.setItem(QUOTE_KEY,JSON.stringify(quotes)); return true }
 catch(e){ alert('견적 수첩을 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.'); return false }
}
loadQuotes()

function quoteStats(){
 const confirmed=quotes.filter(q=>q.confirmed)
 return {count:quotes.length,confirmed:confirmed.length,total:confirmed.reduce((a,q)=>a+(Number(q.amount)||0),0)}
}
function setQuoteFilter(c){quoteFilter=c;render()}
function resetQuoteFilter(){quoteFilter='전체'}

function dialQuote(el){const tel=String(el?.dataset.tel||'').replace(/[^\d+]/g,'');if(tel.replace(/\D/g,'').length>=7)location.href='tel:'+tel}
function quoteCard(q){
 const tel=String(q.contact||'').replace(/[^\d+]/g,'')
 const contact=tel.replace(/\D/g,'').length>=7
  ?'<button type="button" class="qContact" onclick="dialQuote(this)" data-tel="'+esc(tel)+'">'+icon('phone',15)+' '+esc(q.contact)+'</button>'
  :(q.contact?'<p class="qContact">'+icon('phone',15)+' '+esc(q.contact)+'</p>':'')
 return '<article class="card qCard'+(q.confirmed?' confirmed':'')+'">'+
  '<div class="row wrap qTop"><span class="pill">'+esc(q.cat)+'</span>'+(q.confirmed?'<span class="pill qOk">✓ 확정</span>':'')+'</div>'+
  '<h3>'+esc(q.name)+'</h3>'+
  '<b class="qAmount">'+koreanWon(q.amount*10000)+'</b>'+
  (q.memo?'<p class="qMemo">'+esc(q.memo).replaceAll('\n','<br>')+'</p>':'')+
  contact+
  '<div class="row wrap qActions">'+
   btn(q.confirmed?'✓ 확정됨':'확정','toggleQuoteConfirm(\''+q.id+'\')',q.confirmed?'primary':'soft')+
   btn(icon('edit',15)+'수정','quoteEdit(\''+q.id+'\')','line')+
   btn('삭제','deleteQuote(\''+q.id+'\')','line danger')+
  '</div></article>'
}

function quotesPage(){
 const st=quoteStats(),cats=['전체',...QUOTE_CATS]
 let ref='견적 합계는 자금 계산과 별도로 보관되는 참고 금액이에요.'
 try{
  const b=ledger()
  if(b.need||b.available){
   if(b.gap>0)ref='참고: 입주까지 더 필요한 돈 '+displayWon(b.gap)+(st.total?' 대비 확정 견적 '+Math.round(100*(st.total*10000)/b.gap)+'% ('+koreanWon(st.total*10000)+')':'')+' · 자금 계산에는 반영되지 않아요.'
   else ref='참고: 자금 계산상 부족액은 없어요 (여유 '+displayWon(Math.abs(b.gap))+') · 확정 견적은 자금 계산에 반영되지 않아요.'
  }
 }catch(e){}
 const list=quotes.filter(q=>quoteFilter==='전체'||q.cat===quoteFilter)
  .slice().sort((a,b)=>Number(b.confirmed)-Number(a.confirmed)||(b.created||0)-(a.created||0))
 return '<div class="stack quoteWrap">'+
  '<section class="card quoteSummary">'+
   '<div class="row wrap"><h2 class="flex"><span class="icon">'+icon('wallet',22)+'</span>견적 수첩</h2>'+
   btn(icon('share',16)+'요약 공유','shareModal()','soft')+'</div>'+
   '<div class="qStats">'+
    '<div><small>등록 업체</small><b>'+st.count+'곳</b></div>'+
    '<div><small>확정</small><b>'+st.confirmed+'건</b></div>'+
    '<div><small>선택한 업체 비용 합계</small><b>'+koreanWon(st.total*10000)+'</b></div>'+
   '</div>'+
   '<p class="qRef">'+esc(ref)+'</p>'+
   '<div class="chips qChips">'+cats.map(c=>{
    const n=c==='전체'?quotes.length:quotes.filter(q=>q.cat===c).length
    return '<button type="button" class="'+(quoteFilter===c?'on':'')+'" onclick="setQuoteFilter(\''+c+'\')">'+c+(n?' '+n:'')+'</button>'
   }).join('')+'</div>'+
  '</section>'+
  (list.length
   ?'<div class="qList">'+list.map(quoteCard).join('')+'</div>'
   :'<section class="card qEmpty"><b>'+(quoteFilter==='전체'?'아직 등록한 견적이 없어요.':'['+esc(quoteFilter)+'] 견적이 아직 없어요.')+'</b>'+
    '<p class="muted">이사·입주청소·줄눈·탄성코트·중문·사전점검·가전·가구 등 받은 견적을 카테고리별로 적어 두고, 마음에 드는 곳을 <b>확정</b>으로 표시해 비교해 보세요.<br>견적은 이 브라우저에만 안전하게 저장돼요.</p>'+
    btn(icon('add',17)+'견적 추가','quoteEdit()','primary')+'</section>')+
 '</div>'
}

function toggleQuoteConfirm(id){
 const q=quotes.find(x=>x.id===id);if(!q)return
 if(q.confirmed)q.confirmed=false
 else{
  quotes.forEach(x=>{if(x.cat===q.cat)x.confirmed=false})
  q.confirmed=true
 }
 if(storeQuotes()){analyticsSaveComplete('quotes');if(q.confirmed)trackEvent('quote_confirm');render()}else{loadQuotes();render()}
}

function deleteQuote(id){
 const q=quotes.find(x=>x.id===id);if(!q)return
 if(!confirm('['+q.name+'] 견적을 삭제할까요?'))return
 quotes=quotes.filter(x=>x.id!==id)
 if(storeQuotes()){analyticsSaveComplete('quotes');render()}else{loadQuotes();render()}
}

function quoteEdit(id){
 analyticsForm('견적 수정')
 const q=quotes.find(x=>x.id===id)
 const cur=q||{cat:quoteFilter!=='전체'?quoteFilter:'이사',name:'',amount:'',memo:'',contact:'',confirmed:false}
 const html=select('카테고리','cat',QUOTE_CATS,cur.cat)+
  field('업체명','name',cur.name,'text','required maxlength="60"')+
  moneyField('견적 금액 (만원)','amount',cur.amount===''?'':cur.amount,'number','required min="0" max="999999999" step="1"')+
  '<label>포함·제외 조건 메모<textarea name="memo" rows="3" maxlength="400" placeholder="예) 포함: 사다리차·기본 청소 / 제외: 에어컨 분해">'+esc(cur.memo||'')+'</textarea></label>'+
  field('연락처 (선택)','contact',cur.contact||'','tel','maxlength="40" autocomplete="off"')+
  tick('이 업체로 확정 (같은 카테고리 다른 곳은 확정 해제)',!!cur.confirmed)
 modal.classList.remove('wide')
 modal.innerHTML='<form><div class="row"><h2>'+(q?'견적 수정':'견적 추가')+'</h2>'+btn(icon('close'),'modal.close()','')+'</div>'+html+
  '<div class="row">'+(q?'<button type="button" class="danger" id="del">삭제</button>':'<span></span>')+'<button class="primary">'+(q?'저장':'추가')+'</button></div></form>'
 const formEl=modal.querySelector('form')
 formEl.onsubmit=e=>{
  e.preventDefault()
  const d=Object.fromEntries(new FormData(formEl))
  const name=(d.name||'').trim()
  if(!name)return alert('업체명을 입력하세요.')
  const amount=Number(d.amount)
  if(!Number.isFinite(amount)||amount<0)return alert('견적 금액을 확인하세요.')
  const data={cat:QUOTE_CATS.includes(d.cat)?d.cat:'기타',name:name.slice(0,60),amount:Math.round(amount*100)/100,
   memo:(d.memo||'').trim().slice(0,400),contact:(d.contact||'').trim().slice(0,40),confirmed:!!d.done}
  const was=q?!!q.confirmed:false
  if(data.confirmed)quotes.forEach(x=>{if(x.cat===data.cat&&x.id!==q?.id)x.confirmed=false})
  if(q)Object.assign(q,data)
  else quotes.push({id:quoteId(),created:Date.now(),...data})
  if(!storeQuotes()){loadQuotes();return}
  analyticsSaveComplete('quotes')
  if(!q)trackEvent('quote_add')
  if(data.confirmed&&!was)trackEvent('quote_confirm')
  modal.close();render()
 }
 if(q)$('del').onclick=()=>{if(confirm('이 견적을 삭제할까요?')){quotes=quotes.filter(x=>x.id!==q.id);if(storeQuotes()){analyticsSaveComplete('quotes');modal.close();render()}else{loadQuotes();render()}}}
 modal.showModal();modal.scrollTop=0
}

/* ---------- 내 자금·점검 요약 카드 공유 ---------- */
const SHARE_OPTIONS=[
 ['unit','평형·층·동호수'],['need','입주까지 필요한 돈'],['avail','입주에 쓸 수 있는 돈'],
 ['gap','더 필요한 돈 / 남는 돈'],['monthly','매달 모을 돈'],['quote','선택한 업체 비용 합계']
]
const SHARE_PROMO_LINES=['입주 전 자금 계산','평면도 확인','사전점검 체크리스트','업체 견적 비교','입주 일정 관리']
let shareMode='personal'
function shareOptions(){
 return Object.fromEntries(SHARE_OPTIONS.map(([key])=>[key,!!$('shareOpt-'+key)?.checked]))
}
function summaryData(options=shareOptions(),mode=shareMode){
 if(mode==='promo')return {mode,title:'내집 온',subtitle:'입주 준비를 한 곳에서',features:SHARE_PROMO_LINES.slice(),url:SHARE_URL}
 let b=null,st=null,highTodo=0
 try{b=ledger()}catch(e){}
 try{st=checkStats();highTodo=checkAllItems().filter(it=>it.sev==='중대'&&cState(it.id)!=='d'&&cState(it.id)!=='n').length}catch(e){}
 const qst=quoteStats(),hasFund=!!(b&&(b.need||b.available||b.total))
 const done=st?st.done:0,total=st?st.total:0,na=st?st.na:0
 const pct=total?Math.round(100*done/total):0
 const monthly=()=>b&&b.months&&b.monthly>0?displayWon(b.monthly)+' × '+b.months+'회':(hasFund?(b.gap<=0?'불필요':'-'):'미입력')
 const warnings=[]
 if(b?.unknown)warnings.push('대출 잔액 미입력')
 if(b?.a?.pendingInterest)warnings.push('미정 대출 이자 제외')
 const warning=warnings.length?'임시 계산 · '+warnings.join(' · ')+' (확인 후 사용하세요)':''
 // Only these projected fields travel to preview, copy and canvas. Unselected values are not formatted or retained.
 const funds=[]
 if(options.need)funds.push({label:'입주까지 필요한 돈',value:hasFund?displayWon(b.need):'미입력'})
 if(options.avail)funds.push({label:'입주에 쓸 돈',value:hasFund?displayWon(b.available):'미입력'})
 if(options.gap)funds.push({label:hasFund?(b.gap>0?'더 필요한 돈':b.gap<0?'남는 돈':'더 필요한 돈 / 남는 돈'):'더 필요한 돈 / 남는 돈',value:hasFund?displayWon(Math.abs(b.gap||0)):'미입력',tone:hasFund&&b.gap>0?'warn':'ok'})
 if(options.monthly)funds.push({label:'매달 모을 돈',value:monthly()})
 return {
  mode:'personal',title:s.name===complexName?complexName:'내 입주 준비',
  sub:options.unit?[s.homeType?s.homeType+(s.floor?' · '+s.floor+'층':''):'',s.unit||''].filter(Boolean).join(' '):'',
  dday:(moveDateUnconfirmed()?'예상 ':'')+dd(s.end),endDate:(moveDateUnconfirmed()?'입주일 미정 · 계산 기준 ':'')+date(s.end),demo:!!s.demo,
  funds,warning,
  checkDone:done,checkTotal:total,checkNa:na,checkPct:pct,highTodo,
  quoteLine:'확정 '+qst.confirmed+'건'+(options.quote?' · '+koreanWon(qst.total*10000):''),
  url:SHARE_URL
 }
}
function summaryText(x=summaryData()){
 if(x.mode==='promo')return ['🏠 '+x.title,x.subtitle,'',...x.features.map(f=>'· '+f),'','가입 없이 사용하는 무료 입주 플래너',x.url].join('\n')
 return [
  '🏠 '+x.title+' · 내집 온',
  (x.sub?x.sub+' · ':'')+'입주까지 '+x.dday+' ('+x.endDate+')'+(x.demo?' · 예시 데이터':''),
  ...(x.warning?['⚠ '+x.warning]:[]),
  ...(x.funds.length?['','[자금 요약]',...x.funds.map(f=>'· '+f.label+': '+f.value)]:[]),
  '',
  '[사전점검] 완료 '+x.checkDone+' / '+x.checkTotal+' ('+x.checkPct+'%) · 중대 미확인 '+x.highTodo+'개'+(x.checkNa?' · 해당 없음 '+x.checkNa+'개':''),
  '[견적 수첩] '+x.quoteLine,
  '',
  '내 집 입주 준비, 내집 온에서 무료로 확인해 보세요',
  x.url
 ].join('\n')
}
function renderShareCard(x){
 const url='<p class="shareUrl">'+esc(x.url.replace(/^https?:\/\//,''))+'</p>'
 const top='<div class="shareTop"><span class="shareBrand">내집 온</span><span class="shareTag">'+(x.mode==='promo'?'서비스 소개':'입주 준비 요약')+'</span></div>'
 if(x.mode==='promo')return top+'<h3 class="shareTitle">'+esc(x.subtitle)+'</h3><div class="shareGrid">'+x.features.map(f=>'<div><b>'+esc(f)+'</b></div>').join('')+'</div><p class="shareSub">가입 없이 사용하는 무료 입주 플래너</p>'+url
 return top+'<h3 class="shareTitle">'+esc(x.title)+'</h3>'+
  '<p class="shareSub">'+(x.sub?esc(x.sub)+' · ':'')+'입주까지 <b>'+esc(x.dday)+'</b> · '+esc(x.endDate)+(x.demo?' · 예시 데이터':'')+'</p>'+
  (x.warning?'<p class="shareWarning" role="note">⚠ '+esc(x.warning)+'</p>':'')+
  (x.funds.length?'<div class="shareGrid">'+x.funds.map(f=>'<div><small>'+esc(f.label)+'</small><b class="'+(f.tone||'')+'">'+esc(f.value)+'</b></div>').join('')+'</div>':'')+
  '<div class="shareRow"><span>사전점검</span><b>완료 '+x.checkDone+' / '+x.checkTotal+' ('+x.checkPct+'%)</b><small>중대 미확인 '+x.highTodo+'개'+(x.checkNa?' · 해당 없음 '+x.checkNa+'개':'')+'</small><i class="shareProg"><em style="width:'+x.checkPct+'%"></em></i></div>'+
  '<div class="shareRow"><span>견적 수첩</span><b>'+esc(x.quoteLine)+'</b></div>'+url
}
function updateSharePreview(){
 const card=$('shareCard');if(card)card.innerHTML=renderShareCard(summaryData())
}
function renderShareModal(){
 const promo=shareMode==='promo'
 modal.innerHTML='<div class="row"><h2>'+(promo?'내집 온 서비스 소개 카드':'내 자금·점검 요약 카드')+'</h2>'+btn(icon('close'),'modal.close()','')+'</div>'+
  '<div class="row shareModeBtns">'+btn('개인 요약','switchShareMode(\'personal\')',promo?'line':'primary')+btn('서비스 홍보 공유','switchShareMode(\'promo\')',promo?'primary':'line')+'</div>'+
  (promo?'<p class="muted">단지 정보, 진행률 및 개인 입력값 없이 앱을 소개하는 카드입니다.</p>':
   '<fieldset class="sharePrivacy"><legend>공개할 항목만 선택하세요</legend><p>동호수와 금액은 기본적으로 숨겨집니다. 선택한 항목만 복사·이미지에 포함됩니다.</p>'+
    SHARE_OPTIONS.map(([key,label])=>'<label><input type="checkbox" id="shareOpt-'+key+'" onchange="updateSharePreview()">'+esc(label)+'</label>').join('')+'</fieldset>')+
  '<div class="shareCard" id="shareCard"></div>'+
  '<div class="row shareBtns">'+btn(promo?'홍보 텍스트 복사':'카톡 텍스트 복사','copySummary()','line')+btn(promo?'홍보 이미지 저장':'이미지 저장','saveSummaryImage()','primary')+'</div>'+
  '<div class="shareToast" id="shareToast" hidden></div>'
 updateSharePreview()
}
function switchShareMode(mode){
 shareMode=mode==='promo'?'promo':'personal'
 renderShareModal()
}
function shareModal(){
 shareMode='personal'
 modal.classList.remove('wide')
 renderShareModal()
 modal.showModal();modal.scrollTop=0
}
function shareToastMsg(msg){
 const t=$('shareToast');if(!t)return
 t.textContent=msg;t.hidden=false
 clearTimeout(quoteToastTimer);quoteToastTimer=setTimeout(()=>{if(t.isConnected)t.hidden=true},2400)
}
function copySummary(){
 const text=summaryText()
 const done=ok=>{if(ok)trackEvent('share_copy');shareToastMsg(ok?'요약 텍스트를 복사했어요. 카톡에 붙여넣기 하세요.':'복사하지 못했어요. 화면의 내용을 길게 눌러 복사해 주세요.')}
 const fallback=()=>{
  let ta
  try{
   ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','')
   ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0'
   modal.append(ta);ta.focus();ta.select();ta.setSelectionRange(0,text.length)
   const ok=document.execCommand('copy');done(ok)
  }catch(e){done(false)}finally{if(ta)ta.remove()}
 }
 if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(()=>done(true),fallback)
 else fallback()
}

function drawSummaryCard(c,x){
 const g=c.getContext('2d'),W=c.width,H=c.height
 const F="'Pretendard','Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR','Nanum Gothic',sans-serif"
 const rr=(a,b,w,h,r)=>{g.beginPath();g.moveTo(a+r,b);g.arcTo(a+w,b,a+w,b+h,r);g.arcTo(a+w,b+h,a,b+h,r);g.arcTo(a,b+h,a,b,r);g.arcTo(a,b,a+w,b,r);g.closePath()}
 const shadow=on=>{g.shadowColor=on?'rgba(16,60,66,.10)':'transparent';g.shadowBlur=on?36:0;g.shadowOffsetY=on?10:0}
 const t=(s,px,py,size,weight,color,align='left')=>{g.font=weight+' '+size+'px '+F;g.fillStyle=color;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(s,px,py)}
 const fit=(s,px,py,maxW,size,weight,color,align='left',min=24)=>{let n=size;while(n>min){g.font=weight+' '+n+'px '+F;if(g.measureText(s).width<=maxW)break;n-=2}return t(s,px,py,n,weight,color,align)}
 // 배경
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#dff5ee');bg.addColorStop(.5,'#cdeeea');bg.addColorStop(1,'#f4f9fa')
 g.fillStyle=bg;g.fillRect(0,0,W,H)
 g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(980,110,230,0,Math.PI*2);g.fill()
 g.fillStyle='rgba(9,169,142,.08)';g.beginPath();g.arc(40,H-40,300,0,Math.PI*2);g.fill()
 // 머리글
 t('내집 온',56,116,44,'800','#0b7d6c')
 t(x.mode==='promo'?'서비스 소개':'입주 준비 요약',W-56,114,28,'700','#42706b','right')
 if(x.mode==='promo'){
  fit(x.subtitle,56,255,968,62,'800','#0f2d35')
  x.features.forEach((f,i)=>{const y=330+i*143;shadow(true);g.fillStyle='#fff';rr(56,y,968,120,28);g.fill();shadow(false);t('✓',96,y+77,44,'800','#0b8a72');fit(f,166,y+77,818,40,'800','#0f2d35')})
 }else{
  fit(x.title,56,222,968,62,'800','#0f2d35')
  const sub=[x.sub,'입주까지 '+x.dday,x.endDate,x.demo?'예시 데이터':''].filter(Boolean).join(' · ')
  fit(sub,56,284,968,30,'600','#406463')
  let y=330
  if(x.warning){g.fillStyle='#fff7e8';rr(56,y,968,90,20);g.fill();fit('⚠ '+x.warning,80,y+55,920,32,'700','#9d4a1b','left',19);y+=106}
  const rows=Math.ceil(x.funds.length/2)
  if(rows){
   const h=rows*160
   shadow(true);g.fillStyle='#fff';rr(56,y,968,h,30);g.fill();shadow(false)
   x.funds.forEach((f,i)=>{
    const cx=i%2?576:96,ly=y+45+Math.floor(i/2)*160
    t(f.label,cx,ly,28,'600','#6a7d85');fit(f.value,cx,ly+61,420,42,'800',f.tone==='warn'?'#c2571c':f.tone==='ok'?'#0b8a72':'#0f2d35','left',22)
   })
   y+=h+22
  }
  shadow(true);g.fillStyle='#fff';rr(56,y,968,218,36);g.fill();shadow(false)
  t('사전점검',96,y+56,30,'700','#42655f')
  fit('완료 '+x.checkDone+' / '+x.checkTotal+' ('+x.checkPct+'%)',984,y+56,580,34,'800','#0f2d35','right',20)
  rr(96,y+83,888,20,10);g.fillStyle='#e5eef0';g.fill()
  if(x.checkPct>0){
   g.save();rr(96,y+83,888,20,10);g.clip()
   const pg=g.createLinearGradient(96,0,984,0);pg.addColorStop(0,'#09a98e');pg.addColorStop(1,'#46c9a8')
   g.fillStyle=pg;g.fillRect(96,y+83,888*x.checkPct/100,20);g.restore()
  }
  t('중대 미확인 '+x.highTodo+'개',96,y+175,32,'700',x.highTodo?'#c2571c':'#0b8a72')
  if(x.checkNa)t('해당 없음 '+x.checkNa+'개',984,y+175,28,'600','#6a7d85','right')
  y+=240
  shadow(true);g.fillStyle='#fff';rr(56,y,968,124,30);g.fill();shadow(false)
  t('견적 수첩',96,y+78,30,'700','#42655f')
  fit(x.quoteLine,984,y+78,580,34,'800','#0f2d35','right',20)
 }
 t(x.url.replace(/^https?:\/\//,''),W/2,1296,28,'700','#0b7d6c','center')
 t('가입 없이 사용하는 무료 입주 플래너',W/2,1332,22,'600','#64808a','center')
}

function saveSummaryImage(){
 try{
  const x=summaryData()
  const c=document.createElement('canvas');c.width=1080;c.height=1350
  drawSummaryCard(c,x)
  const fname=(x.mode==='promo'?'내집 온 소개':'내집 온 요약')+'-'+today()+'.png'
  const save=blob=>{
   try{const a=document.createElement('a')
   if(blob)a.href=URL.createObjectURL(blob);else a.href=c.toDataURL('image/png')
   if(!a.href||a.href==='data:,')throw Error('image encoding failed')
   a.download=fname;document.body.append(a);a.click();a.remove()
   if(blob)setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   trackEvent('share_image');shareToastMsg('요약 카드 이미지 다운로드를 시작했어요.')}catch(e){shareToastMsg('이미지를 만들지 못했어요.')}
  }
  if(c.toBlob)c.toBlob(b=>save(b),'image/png');else save(null)
 }catch(e){shareToastMsg('이미지를 만들지 못했어요.')}
}
