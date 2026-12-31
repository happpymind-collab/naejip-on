// Analysis events contain fixed classifications only; never transmit entered values or free text.
const ANALYTICS_AREAS=['home','schedule','finance','checklist','vendors','floor','quotes','settings','backup','share']
const ANALYTICS_PAGES=['home','schedule','finance','checklist','vendors','floor','quotes']
const ANALYTICS_LEGACY={calc_done:'finance',check_done:'checklist',quote_add:'quotes',quote_confirm:'quotes',share_copy:'share',share_image:'share'}
const ANALYTICS_STAGES=new Set(['menu_enter','input_start','save_success'])
function trackEvent(name,raw={}){
 if(!Object.prototype.hasOwnProperty.call(ANALYTICS_LEGACY,name)&&!ANALYTICS_STAGES.has(name))return false
 const area=ANALYTICS_LEGACY[name]||raw?.area
 if(!ANALYTICS_AREAS.includes(area))return false
 const params={area}
 if(name==='calc_done'&&['payments','budget','calculator'].includes(raw?.source))params.source=raw.source
 if(name==='check_done')params.mode=raw?.bulk===true?'bulk':'single'
 if(name==='share_copy')params.method='text'
 if(name==='share_image')params.method='png'
 try{if(typeof window.gtag==='function'){window.gtag('event',name,params);return true}}catch{}
 return false
}
let analyticsLastPage=null,analyticsInlineStarted=false,analyticsModalArea=null,analyticsModalStarted=false
function analyticsMenu(n){
 const area=ANALYTICS_PAGES[n]
 if(!area||area===analyticsLastPage)return
 analyticsLastPage=area;analyticsInlineStarted=false
 trackEvent('menu_enter',{area})
}
function analyticsForm(title){
 const labels=[
  [/분양대금|^일정/,'schedule'],[/입주 비용 계산|입주 자금 입력|내 돈과 필요 자금|소캐 계약서/,'finance'],
  [/^점검 항목|^하자 기록/,'checklist'],[/^견적/,'quotes'],[/^업체/,'vendors'],
  [/실측/,'floor'],[/^내 집 설정/,'settings'],[/^백업 및 복원/,'backup'],[/요약 카드/,'share']
 ]
 analyticsModalArea=labels.find(([r])=>r.test(String(title)))?.[1]||analyticsLastPage
 analyticsModalStarted=false
}
function analyticsSaveArea(){
 return document.getElementById('modal')?.open?(analyticsModalArea||analyticsLastPage):analyticsLastPage
}
function analyticsSaveComplete(area){trackEvent('save_success',{area})}
function analyticsInput(e){
 const t=e.target
 if(!e.isTrusted||!t?.matches?.('input,select,textarea')||t.readOnly||t.disabled||t.type==='search')return
 if(t.closest('#modal')){
  if(analyticsModalStarted||!analyticsModalArea)return
  analyticsModalStarted=true
  trackEvent('input_start',{area:analyticsModalArea})
 }else if(t.closest('#app')&&!analyticsInlineStarted&&analyticsLastPage){
  analyticsInlineStarted=true
  trackEvent('input_start',{area:analyticsLastPage})
 }
}
document.addEventListener('input',analyticsInput,true)
document.addEventListener('change',analyticsInput,true)
