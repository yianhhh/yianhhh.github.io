(() => {
"use strict";

// 00-core.js
// Domain indices. All views refer to the same entities, including sources and typed edges.
const D=window.GENETICS, LAND=window.LAND, PH=window.PHOTOS||{}, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s))
const index=a=>Object.fromEntries(a.map(x=>[x.id,x])), vals=Object.values, uniq=x=>[...new Set(x)], compact=x=>x.filter(Boolean), zip=(s)=>s?s.split(',').filter(Boolean):[]
const P=index(D.people),L=index(D.labs),I=index(D.institutions),B=index(D.branches),A=index(D.areas),U=index(D.sources),M=index(D.milestones),V=index(D.voices),E=index(D.relations),T=index(D.reading),Routes=index(D.routes)
const people=D.people, branches=D.branches, areas=D.areas, inst=D.institutions, labs=D.labs, edges=D.relations.filter(e=>P[e.from]&&P[e.to]), mentors=edges.filter(e=>['硕士','博士','博士后','共同指导','研究指导'].includes(e.type))
const events=D.milestones.slice().sort((a,b)=>b.year-a.year||Number(b.key)-Number(a.key)), voices=D.voices.slice().sort((a,b)=>b.date.localeCompare(a.date))
const first=events.at(-1).year,last=events[0].year, now=Number(D.meta.edited.slice(0,4)),recent=now-2
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const hay=(...a)=>norm(a.flat(Infinity).join(' ')), matches=(s,q)=>q.trim().split(/\s+/).every(k=>s.includes(norm(k)))
const sourceWords=ids=>ids.map(k=>U[k]&&[U[k].title,U[k].originalTitle,U[k].journal,U[k].authors,U[k].doi,U[k].pmid,U[k].audit?.review?.summary,U[k].audit?.notices?.map(n=>[n.type,n.doi,n.pmid])])
const sorted=a=>a.slice().sort((a,b)=>a.localeCompare(b,'zh-CN'))
const personLabel=p=>p?.zh||p?.name||'', shortName=p=>p?.zh?.split('·').at(-1)||p?.name.split(' ').at(-1)||''
const dateLabel=s=>s&&s!=='不详'?s.replace(/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?$/,(_,y,m,d)=>y+'年'+(m?Number(m)+'月':'')+(d?Number(d)+'日':'')):''
const years=Array.from({length:last-first+1},(_,i)=>last-i)
const photoSrc=p=>p?.portrait&&(PH[p.portrait.path]||p.portrait.path)
const other=(e,id)=>e.from===id?e.to:e.from
const between=(x,y)=>edges.filter(e=>(e.from===x&&e.to===y)||(e.to===x&&e.from===y))
const isMentor=e=>mentors.includes(e)
const published=m=>m.sources.some(s=>U[s]?.type==='正式论文'),preprint=m=>m.sources.some(s=>U[s]?.type==='预印本')
const groupBy=(a,fn)=>{const b={};for(const x of a)for(const k of [].concat(fn(x)))(b[k]??=[]).push(x);return b}
const afBy=groupBy(D.affiliations,x=>x.person), siteBy=groupBy(D.affiliations,x=>x.institution),mBy=groupBy(events,m=>m.people),vBy=groupBy(voices,v=>v.person),eBy=groupBy(edges,e=>[e.from,e.to])
const mSearch={},vSearch={},uSearch={},baseSearch={},pSearch={},tagsIndex={},siteSearch={},central={},pFields={},pAreas={},relSearch={}
for(const i of inst)siteSearch[i.id]=hay(i.name,i.en,i.city,i.country)
for(const s of D.sources)uSearch[s.id]=hay(sourceWords([s.id]),s.date,s.url)
for(const m of events)mSearch[m.id]=hay(m.year,m.title,m.background,m.finding,m.implication,sourceWords(m.sources))
for(const v of voices)vSearch[v.id]=hay(v.date,v.topic,v.title,v.account,v.note,sourceWords(v.sources))
for(const e of edges)relSearch[e.id]=hay(e.type,e.title,e.text)
for(const p of people){
 const k=p.id,fs=afBy[k]||[],ms=mBy[k]||[]
 central[k]=fs.find(a=>a.primary)||fs[0]
 pFields[k]=uniq([...p.branches,...ms.map(m=>m.branch)]).filter(b=>B[b])
 pAreas[k]=uniq(pFields[k].map(b=>B[b].area))
 const loc=fs.map(f=>siteSearch[f.institution])
 baseSearch[k]=hay(p.name,p.zh,p.aliases,p.unit,L[p.lab]?.name,p.tags,loc,pFields[k].map(b=>[B[b].name,A[B[b].area].name]),p.question)
 pSearch[k]=hay(baseSearch[k],p.bio,p.analysis,p.outlook?.statement,p.outlook?.question,sourceWords([p.home,...p.sources,...(p.outlook?.sources||[])]),ms.map(m=>mSearch[m.id]),(vBy[k]||[]).map(v=>vSearch[v.id]))
 for(const t of p.tags)(tagsIndex[t]??=[]).push(k)
}
const allTags=Object.keys(tagsIndex).sort((a,b)=>tagsIndex[b].length-tagsIndex[a].length||a.localeCompare(b,'zh-CN'))
const at=p=>I[central[p.id]?.institution]||{}, role=p=>central[p.id]?.role||''
const timeStart=p=>mBy[p.id]?.at(-1)?.year||9999
const orderPeople=ps=>ps.slice().sort((a,b)=>Number(b.star)-Number(a.star)||timeStart(a)-timeStart(b)||a.name.localeCompare(b.name))
const countries=sorted(uniq(inst.map(i=>i.country))), byCountry=Object.fromEntries(countries.map(c=>[c,inst.filter(i=>i.country===c)]))
const tabs={atlas:'研究方向',map:'全球机构',tree:'师承谱系',time:'时间轴',voices:'公开观点',labs:'实验室'}
const defaults={v:'atlas',a:'',b:'',field:'',branch:'',tags:'',star:'',country:'',site:'',role:'',q:'',young:'',agenda:'',who:'',lab:'',focus:'',kind:'',mode:'',start:'',end:'',sort:'',theme:'',format:'',sheet:'',panel:'',page:'',view:'',year:'',route:'',zoom:'',geo:'',rel:'',cross:'',tagmode:'',period:'',openq:'',trial:'',band:'',checkset:'',checkq:''}
const filterKeys=['field','branch','tags','star','country','site','role','q','young','agenda','who','lab']
const clears=Object.fromEntries(filterKeys.map(k=>[k,'']))
let S, popup='', temp={}, release=()=>{}, transient={}, toastTimer=0, returnFocus=null, scrollOnPop=null
const toHash=s=>{const u=new URLSearchParams();for(const k of Object.keys(defaults))if(s[k]!==''&&s[k]!=null)u.set(k,s[k]);return '#'+u.toString()}
function fromHash(){
 const obj={...defaults};let hash=location.hash.slice(1)
 if(!hash&&window.START_VIEW)hash=String(window.START_VIEW).replace(/^#/,'')
 for(let [k,v] of new URLSearchParams(hash))if(Object.hasOwn(defaults,k))obj[k]=v.slice(0,800)
 if(!Object.hasOwn(tabs,obj.v))obj.v='atlas'
 for(const [k,list] of Object.entries({a:A,field:A,b:B,branch:B,site:I,who:P,lab:L,focus:P,route:Routes}))if(!Object.hasOwn(list,obj[k]))obj[k]=''
 if(obj.openq!==obj.b)obj.openq=''
 if(!countries.includes(obj.country))obj.country=''
 obj.tags=uniq(zip(obj.tags).filter(t=>allTags.includes(t))).join(',')
 if(obj.branch)obj.field=B[obj.branch].area
 if(obj.b)obj.a=B[obj.b].area
 if(obj.a&&obj.field&&obj.a!==obj.field){obj.a=obj.field;obj.b=obj.branch}
 for(let k of ['start','end','year'])if(obj[k]&&(!years.includes(+obj[k])))obj[k]=''
 if(!['','asc','desc','az'].includes(obj.sort))obj.sort=''
 if(!['','现任','历史','荣休','关联'].includes(obj.role))obj.role=''
 if(!/^[1-9]\d{0,3}$/.test(obj.page))obj.page=''
 return obj
}
function go(diff,opts={}){
 const next={...S,...diff}
 if(!('route' in diff)&&(next.b!==S.b||next.a!==S.a))next.route=''
 if(next.sheet!==S.sheet&&!('trial' in diff))next.trial=''
 if(next.sheet!==S.sheet&&!('band' in diff))next.band=''
 if(!next.sheet){next.checkq='';next.checkset=''}
 if(!('page' in diff)&&!opts.keep)next.page=''
 const h=toHash(next)
 const overlay=!!next.sheet
 const depth=overlay?(history.state?.depth||0)+(opts.replace?0:1):0
 if(location.hash===h){if(!opts.silent)closePop();return}
 history[opts.replace?'replaceState':'pushState']({depth},'',h)
 const prev=S
 S=fromHash();popup=''
 if(opts.silent)return
 if(opts.only){drawOverlay();return}
 render(opts.keep===true,prev)
}
const nav=(v,extra={})=>go({...defaults,...Object.fromEntries(filterKeys.map(k=>[k,S[k]])),v,...extra})
function show(type,id){const sheet=type+':'+id;if(sheet===S.sheet){closePop();return}go({sheet},{keep:true,only:true})}
function unshow(back=false){
 if(popup){closePop();return}
 if(!S.sheet)return
 const depth=+history.state?.depth||0
 if(depth>0){history.go(back?-1:-depth)}else go({sheet:''},{replace:true,only:true,keep:true})
}
function msg(s){const t=$('#toast');t.textContent=s;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),2800)}
function filterCount(f=S){return filterKeys.filter(k=>f[k]).length}
function fitsAF(a,f=S){
 const i=I[a.institution];return !!i&&(!f.country||f.country===i.country)&&(!f.site||a.institution===f.site)&&(!f.role||a.role===f.role)
}
function fitsPerson(p,f=S){
 const id=p.id
 if((f.star&&!p.star)||(f.young&&!p.emerging)||(f.agenda&&!p.outlook)||(f.who&&f.who!==id)||(f.lab&&f.lab!==p.lab))return false
 if(f.field&&!pAreas[id].includes(f.field)||f.branch&&!pFields[id].includes(f.branch))return false
 if(f.tags&&!zip(f.tags).every(t=>p.tags.includes(t)))return false
 if(f.q&&!matches(pSearch[id],f.q))return false
 if((f.country||f.site||f.role)&&!afBy[id]?.some(a=>fitsAF(a,f)))return false
 return true
}
const selected=(f=S)=>people.filter(p=>fitsPerson(p,f))
const idsOf=ps=>new Set(ps.map(p=>p.id))
function badgeText(key,val){
 return ({field:A[val]?.name,branch:B[val]?.name,site:I[val]?.name,star:'★ Star',role:val,young:'新近建组',agenda:'有在研方向资料',q:'“'+val+'”',who:personLabel(P[val]),lab:L[val]?.name})[key]||val
}
function neverEmpty(filters){
 const fields=areas.filter(a=>filters.some(p=>pAreas[p.id].includes(a.id)))
 const active=fields.find(a=>a.id===S.a)||fields.find(a=>a.id===S.field)||fields[0]||areas[0]
 const options=branches.filter(b=>b.area===active.id&&(!S.branch||S.branch===b.id)&&filters.some(p=>pFields[p.id].includes(b.id)))
 const branch=options.find(b=>b.id===S.b)||options.find(b=>b.id===S.branch)||options[0]
 return {fields,active,options,branch}
}
function tagDiff(t,f=S){const a=new Set(zip(f.tags));a.has(t)?a.delete(t):a.add(t);return {tags:[...a].join(',')}}
function removeFilter(k,v){let changes={[k]:''}
 if(k==='tags')changes=tagDiff(v)
 if(k==='country')changes.site=''
 if(k==='field')changes.branch=''
 go({...changes,geo:'',zoom:'',page:''},{keep:true})
}
function personActions(p){
 const id=p.id
 return '<div class="actionrow">'+button('scope','time:'+id,'研究时间轴','calendar','sub')+button('scope','tree:'+id,'师承谱系','tree','sub')+button('scope','map:'+id,'机构足迹','map','sub')+(vBy[id]?.length?button('scope','voices:'+id,'读公开观点','voice','sub'):'')+'</div>'
}
const openUrl=(url,body,cls='')=>/^https?:\/\//i.test(url||'')?'<a href="'+esc(url)+'" class="'+esc(cls)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+body+'</a>':''
function idList(s){return s.split(' ').map(k=>P[k]).filter(Boolean)}
function siteInfo(id){const a=I[id];return a?esc(a.city)+' · '+esc(a.country):''}
function numbered(t,n){return t+' <small class="n">'+n+'</small>'}
function totalText(n){return n.toLocaleString('en-US')}
function nlm(src){
 return [src.journal,src.authors].filter(Boolean).map(esc).join(' · ')
}
function matchedEvents(f=S){
 const ids=idsOf(selected(f))
 const lo=+f.start||first, hi=+f.end||last
 return events.filter(m=>m.year>=lo&&m.year<=hi&&(!f.year||m.year==f.year)&&(!f.field||B[m.branch]?.area===f.field)&&(!f.branch||m.branch===f.branch)
 &&m.people.some(k=>ids.has(k)&&(!f.q||matches(mSearch[m.id]+baseSearch[k],f.q)))
 &&(f.mode!=='key'||m.key)&&(f.mode!=='recent'||m.year>=recent)&&(f.mode!=='pre'||preprint(m))&&(f.mode!=='checks'||checkFilter(m))&&(f.mode!=='debate'||disputesBy['m:'+m.id])
 &&(!f.format||m.sources.some(k=>U[k]?.type===f.format)))
}
function matchedVoices(f=S){
 const ids=idsOf(selected(f));return voices.filter(v=>ids.has(v.person)&&(!f.theme||v.topic===f.theme)&&(!f.format||v.sources.some(k=>U[k]?.type===f.format))&&(!f.q||matches(vSearch[v.id]+baseSearch[v.person],f.q))&&(!f.start||+v.date.slice(0,4)>=+f.start)&&(!f.end||+v.date.slice(0,4)<=+f.end))
}
function showTitle(){const [typ,id]=S.sheet.split(':'),name=({essays:shelfBy[id]?.title||'精选阅读',p:personLabel(P[id]),i:I[id]?.name,r:E[id]?.title,m:M[id]?.title,v:V[id]?.title,t:T[id]?.title,c:checksIndex[id]?.title,checks:'证据核查',u:U[id]?.title})[typ];document.title=(name||tabs[S.v])+' · 遗传学研究图谱'}


// 01-ui.js
const icons={
 search:'<circle cx="10" cy="10" r="7"/><path d="m15.4 15.4 5 5"/>',
 share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10.5 6.3-4M9 13.5l6.3 4"/>',
 filter:'<path d="M3 6h10m4 0h4M3 12h4m4 0h10M3 18h8m4 0h6"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="18" r="2"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 lens:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M2 12h3m14 0h3M12 2v3m0 14v3"/>',
 star:'<path d="m12 2 3.03 6.14L22 9.2l-5.01 4.85L18.15 21 12 17.75 5.85 21 7 14.05 2 9.2l6.97-1.06Z"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m-1-6h1M12 7v.4"/>',
 book:'<path d="M12 6Q6 2 2 5v14q4-3 10 1 6-4 10-1V5q-4-3-10 1v14"/>',
 page:'<path d="M6 2h9l4 4v16H5V2h1m8 0v5h5M8 11h8m-8 4h8m-8 4h5"/>',
 tree:'<rect x="8" y="2" width="8" height="6" rx="1.5"/><rect x="2" y="16" width="7" height="6" rx="1.5"/><rect x="15" y="16" width="7" height="6" rx="1.5"/><path d="M12 8v4m-6.5 4v-4h13v4"/>',
 map:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 9h18M3 15h18"/>',
 pin:'<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 6 0 0 1 15 0"/>',
 people:'<circle cx="9" cy="7" r="3.5"/><path d="M2 20a7 6 0 1 1 14 0m-1-16a3.5 3.5 0 0 1 0 7m3 3q4 1 4 6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1"/>',
 home:'<path d="M2 9 12 3l10 6H2zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20"/>',
 ext:'<path d="M14 4h6v6M20 4 10 14m-2-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 voice:'<path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8l-6 4v-5a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3Z"/><path d="M7.5 9h9m-9 4h6"/>',
 quote:'<path d="M10 6C6 6 3 9 3 14v4h7v-7H6.4C6.6 9 8 8 10 8ZM21 6c-4 0-7 3-7 8v4h7v-7h-3.6C17.6 9 19 8 21 8Z" fill="currentColor" stroke="none"/>',
 tag:'<path d="M4 9h17M3 15h17M10 3l-4 18M18 3l-4 18"/>',
 down:'<path d="m6 9 6 6 6-6"/>',check:'<path d="m4 12 5 5L20 6"/>',
 link:'<path d="M8 10 6 12a4.5 4.5 0 0 0 6.5 6.5l2-2M16 14l2-2a4.5 4.5 0 1 0-6.5-6.5L9 8m-1 8 8-8"/>',
 cross:'<circle cx="9" cy="12" r="6.8"/><circle cx="15" cy="12" r="6.8"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H3V5a2 2 0 0 1 2-2h10v2"/>',
 download:'<path d="M4 16v4h16v-4M12 3v11m-5-4 5 5 5-5"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 reset:'<path d="M4 5v6h6M4 11a8 8 0 1 1 2 7"/>',
 network:'<path d="m8 7 8 2M7 10l3 7m7-5-4 5"/><circle cx="6" cy="7" r="3"/><circle cx="18" cy="9" r="3"/><circle cx="11" cy="19" r="3"/>',
 time:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>'
}
const icon=(k,z=18,cls='')=>'<svg class="ic '+cls+'" width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[k]||'')+'</svg>'
const brand='<svg class="brandmark" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke-width="3.1" stroke-linecap="round"><g transform="rotate(30 20 20)"><path d="M8 2C8 23 32 17 32 38M32 2C32 23 8 17 8 38" stroke="#146654"/><path d="M14 6h12m-10 6h8M14 34h12m-10-6h8" stroke="#bc8847" stroke-width="2.5"/></g></svg>'
const marks={
 inherit:'<path d="M8 4Q7 10 14 13T20 25M20 4Q20 9 14 13T8 25" stroke-width="4.3"/><path d="M6 7h4M17 6h5M17 21h5M6 20h5" class="tape"/>',
 molecular:'<path d="M7 2c0 13 14 10 14 24M21 2C21 15 7 13 7 26M8 5h12M10 9h8M8 23h12M10 19h8"/>',
 control:'<path d="M2 15c4-13 9-11 13-4s7 14 11 2M3 19c5 8 8 2 12-3s6-13 10-6"/><circle cx="8" cy="10" r="4"/><circle cx="19.7" cy="18.5" r="4"/>',
 development:'<circle cx="14" cy="14" r="11.5"/><circle cx="10" cy="10" r="4"/><circle cx="18" cy="10" r="4"/><circle cx="10" cy="18" r="4"/><circle cx="18" cy="18" r="4"/>',
 evolution:'<path d="M14 25V10m0 7-7-6V5m7 11 7-6V4M7 8l4-4m10 5-4-4M7 11l-4-3m18 2 4-3M10 25h8"/><circle cx="14" cy="7" r="2"/>',
 traits:'<path d="M3 23h22M4 20C11 20 9 5 14 5s3 15 10 15M9 17v6m5-18v18m5-6v6"/><circle cx="5" cy="11" r="1"/><circle cx="22" cy="8" r="1"/>',
 genomics:'<path d="M4 5v18M8 5v9m0 4v5M12 5v5m0 3v10M16 5v13m0 3v2M20 5v5m0 3v10M24 5v18" stroke-width="2.2"/>',
 medicine:'<path d="M14 24C12 22 3 16 3 10c0-6 7-8 11-3 4-5 11-3 11 3 0 6-9 12-11 14Z"/><path d="M6 14h4l2-4 3 8 2-4h5"/>'
}
const mark=(a,z=26)=>'<svg width="'+z+'" height="'+z+'" viewBox="0 0 28 28" fill="none" stroke="'+a.color+'" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+marks[a.id]+'</svg>'
const act=(act,id='')=>' data-act="'+act+'" data-id="'+esc(id)+'"'
const button=(a,id,t,ic='',cls='btn',extra='')=>'<button type="button" class="'+cls+'"'+act(a,id)+' '+extra+'>'+(ic?icon(ic):'')+esc(t)+'</button>'
const ib=(a,id,t,ic,cls='')=>button(a,id,'',ic,'ib '+cls,'title="'+esc(t)+'" aria-label="'+esc(t)+'"')
function photoFrame(p){
 const f=p?.portrait?.frame
 if(!f)return ''
 const [z,x,y,pos=32]=f.map(Number)
 if([z,x,y,pos].some(v=>!Number.isFinite(v))||z<1||z>6)return ''
 const offset=a=>Math.max(50/z-50,Math.min(50-50/z,50-a))
 return 'style="object-position:50% '+pos+'%;transform:scale('+z+') translate('+offset(x)+'%,'+offset(y)+'%)"'
}
const avatar=(p,z=44,cls='')=>'<span class="avatar '+cls+'" style="--sz:'+z+'px">'+icon('person',Math.round(z*.57))+(photoSrc(p)?'<img loading="'+(z>=48?'eager':'lazy')+'" '+photoFrame(p)+' alt="" src="'+esc(photoSrc(p))+'" onerror="this.remove()">':'')+'</span>'
const star=p=>p.star?'<span class="gold" title="Star · 编辑精选" aria-label="编辑精选">★</span>':''
const chip=(t,cls='')=>'<span class="pill '+cls+'">'+esc(t)+'</span>'
const areaTag=b=>b?'<span class="area-tag" style="--ac:'+A[b.area].color+'">'+esc(b.name)+'</span>':''
const tagBtn=(t,active=false,a='toggle-tag')=>button(a,t,t,'','tag'+(active?' active':''),'aria-pressed="'+active+'"')
const pLink=(p,z=26,english=false,cls='')=>p?'<button class="inline-p '+cls+'"'+act('p',p.id)+' title="'+esc(p.name+' · '+p.unit)+'">'+(z?avatar(p,z):'')+'<span>'+esc(english?p.name:personLabel(p))+'</span>'+star(p)+'</button>':''
const pList=(ids,z=25)=>'<div class="p-group">'+ids.map(k=>pLink(P[k],z)).join('')+'</div>'
const branchButton=b=>'<button class="branch-ref" '+act('visit-branch',b.id)+'>'+areaTag(b)+'</button>'
const instBtn=i=>i?'<button class="institution-ref" '+act('i',i.id)+'>'+esc(i.name)+'</button>':''
const opts=(rows,selected)=>rows.map(r=>{const [v,t]=Array.isArray(r)?r:[r,r];return '<option value="'+esc(v)+'"'+(String(selected)===String(v)?' selected':'')+'>'+esc(t)+'</option>'}).join('')
const select=(id,label,rows,value=S[id],def=label,cls='')=>'<label class="select '+cls+'"><span class="sr">'+esc(label)+'</span><select data-input="'+id+'" aria-label="'+esc(label)+'">'+opts(def?[[ '',def],...rows]:rows,value)+'</select>'+icon('down',15)+'</label>'
const toOpts=(rows,f=x=>x.name)=>rows.map(x=>[x.id,f(x)])
const switcher=(key,items,value=S[key])=>'<div class="switcher">'+items.map(([k,t])=>button('switch',key+'|'+k,t,'',k===value?'on':'','aria-pressed="'+(k===value)+'"')).join('')+'</div>'
const count=(n,t='位研究者')=>'<span class="num">'+totalText(n)+'</span> '+t
const empty=(title='没有符合当前条件的条目',sub='可以放宽一个条件，或清除筛选后重新选择。')=>'<div class="empty">'+icon('search',28)+'<h3>'+esc(title)+'</h3><p>'+esc(sub)+'</p>'+button('reset','','清除筛选','reset','btn')+'</div>'
const section=(name,actions='',tag='h2')=>'<div class="sectionhead"><'+tag+'>'+name+'</'+tag+'>'+actions+'</div>'
const readerHeader=(label,headline,more='')=>'<div class="eyebrow">'+esc(label)+'</div><h2>'+esc(headline)+'</h2>'+more
function controls(){
 return '<div class="tools">'+button('global-star','','Star','star','btn flag '+(S.star?'on':''),'aria-label="只看 Star 编辑精选人物" aria-pressed="'+!!S.star+'"')+button('filters','','组合筛选'+(filterCount()?' · '+filterCount():''),'filter','btn '+(filterCount()?'teal':''))+'</div>'
}
function filtersBar(){
 if(!filterCount())return ''
 return '<div class="applied" aria-label="当前筛选">'+filterKeys.flatMap(k=>S[k]?(k==='tags'?zip(S[k]):[S[k]]).map(t=>'<button class="removable" '+act('remove-filter',k+'|'+t)+' aria-label="移除 '+esc(badgeText(k,t))+'">'+esc(badgeText(k,t))+icon('close',14)+'</button>'):[]).join('')+button('reset','','清空','','link')+'</div>'
}
const titleRow=(name,sub,extra='',cls='')=>'<div class="viewtitle '+cls+'"><div><h1>'+esc(name)+'</h1><div class="subtitle">'+sub+'</div></div><div class="tools">'+extra+controls()+'</div></div>'+filtersBar()
const deepHeading=(p,extra='')=>'<div class="person-unit">'+avatar(p,48)+'<div><strong>'+esc(personLabel(p))+star(p)+'</strong><small>'+esc(extra||p.unit)+'</small></div></div>'
function header(){
 $('#header').innerHTML='<div class="wrap mast"><button class="brand" '+act('home')+' aria-label="遗传学图谱，返回首页">'+brand+'<span>遗传学图谱</span></button><nav aria-label="主视图">'+Object.entries(tabs).map(([k,v])=>button('nav',k,v,'','tab '+(k===S.v?'current':''),k===S.v?'aria-current="page"':'')).join('')+'</nav><div class="end">'+
 '<button class="search-toggle" aria-label="全局搜索" '+act('search')+'>'+icon('search',19)+'<span>'+esc(S.q||'搜索人物、机构、论文')+'</span><kbd>/</kbd></button>'+ib('share','','分享此视图','share')+'</div></div>'
 const tab=$('nav .current');if(tab&&tab.offsetLeft+tab.clientWidth>$('nav').clientWidth)$('nav').scrollLeft=tab.offsetLeft-55
 $('#foot').innerHTML='<div class="wrap foot"><div><span>遗传学研究图谱</span><span>资料整理于 '+dateLabel(D.meta.edited)+'</span></div><div>'+button('checks','','证据核查','inspect','link')+button('about','','编选说明与来源','info','link')+button('share','','分享视图','share','link')+'</div></div>'
}
function relButton(r,cls=''){
 return '<button class="rel-link '+cls+'" '+act('r',r.id)+' title="'+esc(r.title)+'">'+chip(r.type,isMentor(r)?'mint':'')+'<span>'+esc(r.title)+'</span>'+icon('link',15)+'</button>'
}
function moreButton(n,step){
 const shown=step*(Number(S.page)||1)
 return shown>=n?'':'<div class="more">'+button('more','', '继续显示 · 还有 '+totalText(n-shown)+' 条','plus','btn')+'</div>'
}
function peopleCard(p,subtitle=''){
 return '<article class="researcher"><button class="card-open" '+act('p',p.id)+'>'+avatar(p,54)+'<span><strong>'+esc(personLabel(p))+star(p)+'</strong>'+(p.zh?'<small>'+esc(p.name)+'</small>':'')+'</span></button><div class="meta">'+esc(p.unit)+'<br>'+instBtn(at(p))+chip(role(p),'role')+'</div><button class="q-link" '+act('p',p.id)+'>'+esc(subtitle||p.question)+'</button><div class="cluster">'+p.branches.slice(0,2).map(b=>branchButton(B[b])).join('')+(p.emerging?chip('新近建组','mint'):'')+'</div></article>'
}
function sources(ids,heading='资料与出处',expanded=false){
 const ss=uniq(ids).map(k=>U[k]).filter(Boolean)
 if(!ss.length)return ''
 return '<details class="sources" '+(expanded?'open':'')+'><summary>'+icon('book',16)+esc(heading)+' · '+ss.length+icon('down',15)+'</summary><div class="source-set">'+ss.map(s=>'<div class="ref-record">'+srcLine(s)+checkPill(s)+'</div>').join('')+'</div></details>'
}
function srcLine(s){
 return openUrl(s.url,'<span><span class="srcmeta">'+chip(s.type,s.type==='预印本'?'amber':'')+esc([s.date!=='不详'?s.date:'',s.journal||new URL(s.url).hostname.replace(/^www\./,'')].filter(Boolean).join(' · '))+'</span><span class="src-title">'+esc(s.title)+'</span>'+(s.authors?'<span class="srcau">'+esc(s.authors)+'</span>':'')+(s.doi&&!s.title.includes(s.doi)?'<span class="srcau">DOI '+esc(s.doi)+'</span>':'')+'</span>'+icon('ext',16),'source')
}
function dates(f=S){
 return '<div class="range">'+select('start','起始年份',years.slice().reverse().filter(y=>y<=(+f.end||last)),f.start,'起始年')+'<span>至</span>'+select('end','截止年份',years.filter(y=>y>=(+f.start||first)),f.end,'截止年')+'</div>'
}
function fieldMenus(f=S){
 return select('field','研究方向',toOpts(areas),f.field,'全部方向')+select('branch','研究分支',toOpts(branches.filter(b=>!f.field||b.area===f.field)),f.branch,'全部分支')
}
function commonTags(ps,limit=10){
 const scores={};for(const p of ps)for(const t of p.tags)scores[t]=(scores[t]||0)+1
 return Object.keys(scores).sort((x,y)=>scores[y]-scores[x]||tagsIndex[y].length-tagsIndex[x].length).slice(0,limit)
}
function topTags(ps,n=8){
 const tags=commonTags(ps,n);return tags.map(t=>tagBtn(t,zip(S.tags).includes(t))).join('')
}
function listEdges(rs,limit=10){
 return '<div class="list-edges">'+rs.slice(0,limit).map(r=>'<div>'+pLink(P[r.from],28)+relButton(r)+pLink(P[r.to],28)+'</div>').join('')+'</div>'
}


// 02-utils.js
icons.right='<path d="m9 5 7 7-7 7"/>'
icons.left='<path d="m15 5-7 7 7 7"/>'
icons.up='<path d="m5 15 7-7 7 7"/>'
icons.arrow='<path d="M3 12h18m-7-7 7 7-7 7"/>'
icons.move='<path d="M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>'
const labOpts=()=>Object.values(L).map(l=>[l.id,l.name]).sort((a,b)=>a[1].localeCompare(b[1],'zh-CN'))
const pOpts=(ps=people)=>ps.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(p=>[p.id,p.name+(p.zh?' · '+p.zh:'')])
const locOpts=(f=S)=>toOpts((f.country?byCountry[f.country]:inst).slice().sort((a,b)=>a.name.localeCompare(b.name,'zh-CN')))
const places=f=>select('country','国家或地区',countries,f.country,'全球')+select('site','学校与研究机构',locOpts(f),f.site,'全部机构')
const publishedAs=m=>(preprint(m)?chip(published(m)?'含预印本':'预印本','amber'):published(m)?chip('正式论文'):chip(U[m.sources[0]]?.type||'资料'))+flagChips(m.sources)
const roles=['现任','历史','荣休','关联']
const abbrev=(str,n)=>str&&str.length>n?str.slice(0,n-1)+'…':str
const relatedIDs=p=>[p.home,...p.sources,...(p.outlook?.sources||[]),...(afBy[p.id]||[]).flatMap(a=>a.sources),...(mBy[p.id]||[]).flatMap(a=>a.sources),...(vBy[p.id]||[]).flatMap(a=>a.sources),...(eBy[p.id]||[]).flatMap(a=>a.sources)]
const ownerBySource=groupBy(people,p=>uniq(relatedIDs(p)))
function timeData(m){
 return '<dl class="study"><dt>当时的难题</dt><dd>'+esc(m.background)+'</dd><dt>工作与证据</dt><dd>'+esc(m.finding)+'</dd><dt>影响与边界</dt><dd>'+esc(m.implication)+'</dd></dl>'
}
function milestoneRow(m,details=false,authors=true){
 return '<article class="mile-row" id="w-'+m.id+'"><div class="mile-date">'+m.year+(m.key?'<span>关键</span>':'')+'</div><div class="mile-content">'+
 '<div class="cluster">'+branchButton(B[m.branch])+publishedAs(m)+disputeChip(m)+'</div>'+
 '<button class="article-title" '+act('m',m.id)+'>'+esc(m.title)+icon('right',16)+'</button>'+
 (authors?pList(m.people,23):'')+(details?timeData(m)+sources(m.sources):'<p class="finding">'+esc(m.finding)+'</p><div class="expand-study"><details><summary>读背景、局限与出处 '+icon('down',15)+'</summary><div class="extended">'+
 '<dl class="study"><dt>当时的难题</dt><dd>'+esc(m.background)+'</dd><dt>影响与边界</dt><dd>'+esc(m.implication)+'</dd></dl>'+sources(m.sources,'查看来源',true)+'</div></details></div>')+'</div></article>'
}
function vText(v,expanded=false){
 return '<div class="first-person"><span class="kicker">'+icon('quote',17)+'本人观点 · 中文转述</span><p>'+esc(v.account)+'</p></div><div class="commentary"><span class="kicker">编者解读</span><p>'+esc(v.note)+'</p></div>'+sources(v.sources,'原始材料',expanded)
}
function vCard(v,withAuthor=true){
 return '<article class="voice-card"><div class="between">'+(withAuthor?pLink(P[v.person],35):'')+'<div class="voice-when">'+chip(v.topic,'mint')+'<time>'+dateLabel(v.date)+'</time></div></div><button class="article-title" '+act('v',v.id)+'>'+esc(v.title)+icon('right',15)+'</button>'+vText(v)+'</article>'
}
function labHeading(l,ps){
 const ids=idsOf(ps), ms=events.filter(m=>m.people.some(p=>ids.has(p)))
 const spots=uniq(ps.map(p=>central[p.id]?.institution)).map(k=>I[k]).filter(Boolean)
 const chief=ps[0], latest=ms[0]
 return '<article class="lab-card"><div class="labhead"><div class="facepile">'+ps.map(p=>'<button '+act('p',p.id)+' aria-label="查看'+esc(personLabel(p))+'">'+avatar(p,54)+'</button>').join('')+'</div><div><button class="lab-title" '+act('p',chief.id)+'>'+esc(l.name)+'</button><div class="labnames">'+ps.map(p=>pLink(p,0)).join('')+'</div></div></div>'+
 '<div class="meta">'+spots.map(instBtn).join(' · ')+chip(role(chief),'role')+(ps.some(p=>p.emerging)?chip('新近建组','mint'):'')+'</div>'+
 (l.history?'<button class="trajectory-jump" '+act('labtime',l.id)+'><small>选题演变</small><strong>'+esc(l.history.title)+'</strong>'+icon('right',15)+'</button>':chief.independent?'<button class="trajectory-jump" '+act('p',chief.id)+'><small>独立后的选择</small><strong>'+esc(chief.independent.title)+'</strong>'+icon('right',15)+'</button>':'')+
 '<p class="lab-q">'+esc(chief.question)+'</p><div class="cluster">'+uniq(ps.flatMap(p=>p.branches)).slice(0,2).map(k=>branchButton(B[k])).join('')+'</div>'+
 (latest?'<button class="last-work" '+act('m',latest.id)+'><time>'+latest.year+'</time><span>'+esc(latest.title)+'</span>'+icon('right',14)+'</button>':'')+
 '<div class="between lab-actions">'+button('labtime',l.id,'时间轴 · '+ms.length,'calendar','link')+button('p',chief.id,'进入研究组','right','link reverse')+'</div></article>'
}


// 10-atlas.js
// Show a curated path when possible. After filtering never draw an edge by proximity.
const routePool=(ps,b)=>{
 const allowed=idsOf(ps)
 const routes=D.routes.filter(r=>r.branch===b&&r.people.every(k=>allowed.has(k)))
 if(routes.length){
  const pos=Math.max(routes.findIndex(r=>r.id===S.route),0)
  return {...routes[pos],pos,next:routes[(pos+1)%routes.length],total:routes.length}
 }
 const lookup={}
 for(const e of edges)if(allowed.has(e.from)&&allowed.has(e.to)){
  ;(lookup[e.from]??=new Set()).add(e.to)
 }
 let best={people:[],picks:{}},bestScore=-1
 const choices=Object.fromEntries(ps.map(p=>[p.id,[...mBy[p.id]||[]].reverse()]))
 function walk(chain,picks,year,score){
  if(score>bestScore){best={people:chain,picks};bestScore=score}
  if(chain.length>=4)return
  for(const k of (lookup[chain.at(-1)]||[])){
   if(chain.includes(k))continue
   const ms=choices[k].filter(m=>m.year>=year&&!vals(picks).includes(m.id))
   const first=ms[0], thematic=ms.find(m=>m.branch===b), punch=ms.find(m=>m.branch===b&&m.key)
   for(const m of uniq(compact([first,thematic,punch]))){
    walk([...chain,k],{...picks,[k]:m.id},m.year,score+100+(m.branch===b?9:0)+(m.key?3:0)+(P[k].portrait?2:0))
   }
  }
 }
 for(const p of orderPeople(ps))for(const m of uniq(compact([featuredWork(p,b),choices[p.id][0],choices[p.id].find(m=>m.branch===b)]))){
  walk([p.id],{[p.id]:m.id},m.year,100+(m.branch===b?9:0)+(m.key?3:0)+(p.portrait?2:0))
 }
 return best
}
function trailHead(run){
 if(!run.title&&run.people.length<2)return ''
 const btn=run.total>1?'<button class="next-route" '+act('next-route',run.next.id)+' title="'+esc(run.next.title)+'" aria-label="切换到下一条路线，'+esc(run.next.title)+'">换一条 <span>'+(run.pos+1)+' / '+run.total+'</span>'+icon('right',14)+'</button>':''
 return '<div class="trail-head"><b aria-live="polite">'+esc(run.title||'筛选结果中的研究联系')+'</b>'+btn+'</div>'
}

const aboutBranch=(b,ps)=>{
 const ids=idsOf(ps),works=events.filter(m=>m.branch===b.id&&m.people.some(k=>ids.has(k))),rel=edges.filter(e=>ids.has(e.from)||ids.has(e.to)).sort((a,b)=>Number(ids.has(b.from)&&ids.has(b.to))-Number(ids.has(a.from)&&ids.has(a.to)))
 return {works,rel,ps,b}
}
function featuredWork(p,b){
 const a=(mBy[p.id]||[]).slice().reverse()
 const chosen=D.routes.find(r=>r.branch===b&&r.picks?.[p.id])?.picks[p.id]
 return (chosen&&M[chosen])||a.find(m=>m.branch===b&&m.key&&m.people.length===1)||a.find(m=>m.branch===b&&m.key)||a.find(m=>m.key&&m.people.length===1)||a.find(m=>m.branch===b)||a.find(m=>m.key)||a[0]
}
function trailPerson(k,b,mid,avoid=[]){
 const p=P[k],m=mid===false?null:(M[mid]||[featuredWork(p,b),...(mBy[k]||[])].find(m=>m&&!avoid.includes(m.id)))
 return '<div class="trail-person"><button '+act('p',k)+' class="person-main" title="'+esc(p.name+' · '+p.unit)+'">'+avatar(p,51)+'<span class="trail-caption"><strong>'+esc(personLabel(p))+star(p)+'</strong><small>'+esc(p.unit)+'</small></span>'+icon('right',17)+'</button>'+(m?'<button class="trail-work" '+act('m',m.id)+'><time>'+m.year+'</time><span>'+esc(m.title)+'</span></button>':'')+'</div>'
}
function trailLine(k,j){
 const e=between(k,j).find(e=>e.from===k)||between(k,j)[0]
 if(!e)return ''
 return '<button class="trail-wire" '+act('r',e.id)+' aria-label="查看'+esc(shortName(P[k])+'与'+shortName(P[j])+'的'+e.type)+'关系"><span class="rail"></span><span class="edge-cap">'+esc(e.type)+icon('ext',12)+'</span><span class="edge-text">'+esc(e.title)+'</span></button>'
}
function overview(ps,ctx){
 const {active,fields,branch,options}=ctx, color=active.color
 if(!branch)return empty()
 const roster=ps.filter(p=>pFields[p.id].includes(branch.id)),run=routePool(roster,branch.id),path=run.people
 const more=orderPeople(roster).filter(p=>!path.includes(p.id)).slice(0,4-path.length)
 const byA=a=>ps.filter(p=>pAreas[p.id].includes(a.id)).length
 const byB=b=>ps.filter(p=>pFields[p.id].includes(b.id)).length
 return '<div class="atlas-panel" style="--ac:'+color+'">'+
 '<div class="graph" id="directions"><svg id="threads" aria-hidden="true"></svg>'+
 '<div class="field-col flowcol"><div class="col-title"><span>01</span>研究方向<small>'+fields.length+'</small></div><div class="areas">'+
 areas.map(a=>'<button class="area-node '+(a===active?'chosen':'')+'" style="--t:'+a.color+'" '+act('area',a.id)+' aria-pressed="'+(a===active)+'" '+(!fields.includes(a)?'disabled':'')+'><span class="mark">'+mark(a,24)+'</span><span>'+esc(a.name)+'</span><small>'+byA(a)+'</small>'+icon('right',14)+'</button>').join('')+'</div></div>'+
 '<div class="branch-col flowcol"><div class="col-title"><span>02</span>研究分支<small>'+options.length+'</small></div><div class="branch-pile">'+
 '<div class="area-story"><h3>'+esc(active.question)+'</h3><p>'+esc(active.text)+'</p></div>'+
 '<div class="branch-stack">'+options.map(b=>'<button class="branch-node '+(branch===b?'chosen':'')+'"'+act('branch',b.id)+' aria-pressed="'+(branch===b)+'"><span class="branch-name"><strong>'+esc(b.name)+'</strong><small>'+byB(b)+'</small>'+icon('right',15)+'</span><span class="branch-question">'+esc(b.question)+'</span></button>').join('')+'</div></div></div>'+
 '<div class="trail-col flowcol"><div class="col-title"><span>03</span>代表实验室 <button class="tiny-action" '+act('jump','branch-detail')+'>未解问题 · '+roster.length+' 人 '+icon('down',14)+'</button></div><div class="trail-box">'+
 '<div class="trail-content">'+trailHead(run)+path.map((k,j)=>(j?trailLine(path[j-1],k):'')+trailPerson(k,branch.id,run.picks[k])).join('')+
 (more.length?'<div class="elsewhere"><span class="soft">同一分支</span>'+more.map(p=>trailPerson(p.id,branch.id,null,vals(run.picks))).join('')+'</div>':'')+'</div>'+
 '</div></div></div>'+
 '<div class="guide-row"><span>'+icon('network',16)+'点击人物看小传，点击连线读研究关系</span><div class="related-tags"><span>相关交叉领域</span>'+topTags(roster,4)+'</div></div></div>'
}
function drawThreads(){
 const svg=$('#threads'),board=$('#directions')
 if(!svg||!board)return
 function paint(){
  if(board.offsetWidth<810||!$('.area-node.chosen')){svg.innerHTML='';return}
  const rect=board.getBoundingClientRect()
  function pin(el,side){const r=el.getBoundingClientRect();return [r[side]-rect.left,r.y-rect.top+r.height/2]}
  const active=pin($('.area-node.chosen'),'right')
  function connect(a,b,chosen){
   const [x,y]=a,[u,v]=b,w=(u-x)*.54
   return '<g class="'+(chosen?'selected':'')+'"><path d="M'+x+','+y+'C'+(x+w)+','+y+' '+(u-w)+','+v+' '+u+','+v+'" /><circle cx="'+x+'" cy="'+y+'" r="2.6"/><circle cx="'+u+'" cy="'+v+'" r="2.6"/></g>'
  }
  const chosen=$('.branch-node.chosen')
  if(!chosen)return
  svg.innerHTML=$$('.branch-node').map(b=>connect(active,pin(b,'left'),b===chosen)).join('')+connect(pin(chosen,'right'),pin($('.trail-box'),'left'),true)
 }
 const ob=new ResizeObserver(paint)
 ob.observe(board);for(const n of $$('.branch-node,.area-node,.trail-box'))ob.observe(n)
 paint();return ()=>ob.disconnect()
}
function branchSection(ctx,ps){
 const b=ctx.branch
 if(!b)return ''
 const {works,rel,ps:roster}=aboutBranch(b,ps.filter(p=>pFields[p.id].includes(b.id)))
 const pick=S.panel||'people', step=12, max=step*(+S.page||1), a=A[b.area]
 const timeline=button('branch-nav','time:'+b.id,'进入时间轴','calendar','link')
 let content=''
 if(pick==='edges')content=listEdges(rel,max)+moreButton(rel.length,step)
 else if(pick==='work')content='<div class="work-stack">'+works.slice(0,max).map(m=>milestoneRow(m)).join('')+'</div>'+moreButton(works.length,step)
 else content='<div class="roster">'+orderPeople(roster).slice(0,max).map(p=>peopleCard(p)).join('')+'</div>'+moreButton(roster.length,step)
 return '<section class="branch-detail" id="branch-detail" style="--ac:'+a.color+'">'+section(mark(a)+' '+esc(b.name),timeline)+'<p class="intro">'+esc(b.text)+'</p>'+frontierBlock(b)+'<div class="between branch-tabs">'+switcher('panel',[['people','团队与人物 '+roster.length],['edges','研究联系 '+rel.length],['work','里程碑 '+works.length]],pick)+button('branch-nav','map:'+b.id,'机构分布','map','link')+'</div>'+(pick==='edges'?'<p class="note">收录与该分支人物相连的研究关系，包含跨分支的联系。</p>':'')+content+'</section>'
}
function crossPanel(ps){
 const list=selected({...S,tags:''}),ids=idsOf(ps),active=zip(S.tags)
 const take=t=>active.includes(t)?list.filter(p=>active.filter(j=>j!==t).every(j=>p.tags.includes(j))).length:tagsIndex[t].filter(k=>ids.has(k)).length
 const groups=[['测量与方法','单细胞 空间组学 长读长 计算 统计方法 基因编辑 结构变异 古DNA 大队列 全基因组 谱系'],['机制与组织','神经 免疫 肿瘤 发育 表观遗传 基因调控 衰老 干细胞 进化 RNA DNA修复'],['研究对象与应用','人类遗传 植物 果蝇 线虫 小鼠 模式生物 群体 伦理 罕见病 临床转化 家系']]
 const seen=new Set(groups.flatMap(g=>g[1].split(' ')))
 const tags=uniq([...active,...allTags.filter(t=>list.some(p=>p.tags.includes(t))&&!seen.has(t))]).filter(t=>!seen.has(t))
 function tb(t){const n=take(t),on=active.includes(t)
  return '<button class="tag '+(on?'active':'')+'" '+act('toggle-tag',t)+' aria-pressed="'+on+'" '+(!on&&!n?'disabled':'')+'>'+esc(t)+(on?icon('check',14):'<small>'+n+'</small>')+'</button>'
 }
 const niche=areas.map(a=>({a,ps:ps.filter(p=>pAreas[p.id].includes(a.id))})).filter(g=>g.ps.length)
 return '<section class="cross-panel"><div class="between"><p>同时满足所选标签。数字表示再选这一项后剩余的人数。</p>'+button('clear-tags','','清空标签','','link')+'</div>'+
 groups.map(([name,s])=>'<div class="tag-group"><strong>'+name+'</strong><div>'+s.split(' ').filter(t=>tagsIndex[t]).map(tb).join('')+'</div></div>').join('')+'<details class="extra-tags" '+(S.tagmode?'open':'')+'><summary>更多标签 · '+tags.length+'</summary><div>'+tags.map(tb).join('')+'</div></details></section>'+
 crossThemes(ps)+(!ps.length?empty():'<div class="cross-results">'+section('方向交叉中的 '+count(ps.length),button('nav','map','查看机构','map','link'))+
 '<div class="direction-strip">'+niche.map(g=>'<button class="area-chip" '+act('cross-to',g.a.id)+'>'+mark(g.a,20)+esc(g.a.name)+'<small>'+g.ps.length+'</small></button>').join('')+'</div>'+
 '<div class="roster">'+orderPeople(ps).slice(0,12*(+S.page||1)).map(p=>peopleCard(p)).join('')+'</div>'+moreButton(ps.length,12)+'</div>')
}
function atlasView(ps){
 const ctx=neverEmpty(ps)
 return '<div class="wrap mainview">'+titleRow('研究方向图谱',[first+'–'+last+' 年',count(uniq(ps.map(p=>p.lab)).length,'个研究单元'),count(ps.length),count(matchedEvents().length,'项进展')].join('<i>·</i>')+'<i class="proof-sep">·</i>'+button('checks','','证据核查','','link check-entry'),(D.reading.length?button('essays','','精选阅读','book','btn note-entry'):'')+button('cross','',S.cross?'方向总览':'方向交叉',S.cross?'grid':'cross','btn '+(S.cross?'teal':'')))+
 (S.cross?crossPanel(ps):(!ps.length?empty():overview(ps,ctx)+branchSection(ctx,ps)))+essayPanel()+'</div>'
}


// 20-directory.js
function labsView(ps){
 const byLab=groupBy(S.view==='history'?ps.filter(p=>groupHistory(p)):ps,p=>p.lab)
 let rows=Object.keys(byLab).map(k=>L[k]), step=18
 const newest=l=>Math.max(...byLab[l.id].map(p=>mBy[p.id]?.[0]?.year||0))
 const oldest=l=>Math.min(...byLab[l.id].map(timeStart))
 if(S.sort==='az')rows.sort((a,b)=>P[a.people[0]].name.localeCompare(P[b.people[0]].name))
 else if(S.sort==='asc')rows.sort((a,b)=>oldest(a)-oldest(b))
 else rows.sort((a,b)=>newest(b)-newest(a)||Number(byLab[b.id].some(p=>p.star))-Number(byLab[a.id].some(p=>p.star))||a.name.localeCompare(b.name,'zh-CN'))
 const title=titleRow('实验室与研究者',count(rows.length,'个研究单元')+'<i>·</i>'+count(vals(byLab).flat().length)+'<i>·</i>收录独立团队与历史研究小组',button('historytoggle','','选题演变','time','btn '+(S.view==='history'?'teal':''),'aria-pressed="'+(S.view==='history')+'"')+button('young','','新近建组','people','btn '+(S.young?'teal':'')))
 return '<div class="wrap mainview">'+title+'<div class="filterline">'+fieldMenus()+places(S)+select('role','任职关系',roles,S.role,'全部任职关系')+
 '<div class="push">'+select('sort','实验室排序',[['desc','最近收录工作优先'],['asc','最早收录工作优先'],['az','英文姓名 A–Z']],S.sort||'desc','')+'</div></div>'+
 (rows.length?'<div class="cards3">'+rows.slice(0,(+S.page||1)*step).map(l=>labHeading(l,byLab[l.id])).join('')+'</div>'+moreButton(rows.length,step):empty())+'</div>'
}
function bins(ms){
 const groups=[]
 for(let start=Math.floor(first/10)*10;start<=last;start+=10){
  const a=Math.max(first,start),b=Math.min(last,start+9)
  const n=ms.filter(m=>m.year>=a&&m.year<=b).length
  groups.push({a,b,n,tag:start})
 }
 const mx=Math.max(...groups.map(g=>g.n),1)
 return '<div class="decades" role="group" aria-label="按年代缩小范围">'+groups.map(({a,b,n,tag})=>'<button class="decade '+(+S.start===a&&+S.end===b?'chosen':'')+'" '+act('decade',a+'|'+b)+' title="'+a+'–'+b+' 年 · '+n+' 项" aria-label="'+a+'–'+b+' 年，'+n+' 项进展" '+(!n?'disabled':'')+'><span class="bar-count">'+(n||'')+'</span><span class="bar" style="--ht:'+(n?Math.max(3,Math.round(n*70/mx)):1)+'px"></span><small>'+tag+'</small></button>').join('')+'</div>'
}
function timeView(){
 const ms=matchedEvents(), step=12
 if(S.sort==='asc')ms.sort((a,b)=>a.year-b.year||Number(b.key)-Number(a.key))
 const graph=matchedEvents({...S,start:'',end:'',year:''})
 const datesSet=uniq(graph.map(m=>m.year))
 const title=titleRow('研究里程碑',count(ms.length,'项进展')+'<i>·</i>'+(ms.length?Math.min(...ms.map(m=>m.year))+'–'+Math.max(...ms.map(m=>m.year))+' 年':'没有符合条件的年份'),button('checks','','证据核查','inspect','btn'))
 const modes=switcher('mode',[['','全部记录'],['key','关键进展'],['recent','近期研究 · '+recent+' 至今'],['pre','含预印本'],['debate','争议与修正'],['checks','更正与复核']])
 return '<div class="wrap mainview">'+title+'<div class="filterline">'+fieldMenus()+select('lab','实验室',labOpts(),S.lab,'全部实验室')+select('who','研究者',pOpts(),S.who,'全部研究者')+select('year','指定年份',datesSet.map(y=>[y,y+' 年']),S.year,'指定年份')+'</div>'+
 '<section class="chart-panel"><div class="between">'+modes+'<div class="range-box">'+dates()+((S.year||S.start||S.end)?button('all-years','','全年份','','link'):'')+'</div></div>'+
 '<div class="decade-wrap">'+bins(graph)+'</div><div class="chart-label">点击年代筛选。柱高表示本图收录条目数。</div></section>'+
 '<div class="narrow reading-col">'+pathInline('history')+(S.mode==='debate'?'<p class="notice-inline">点击进展或旁边的判断标签，比较最初的证据、后来改变判断的工作，以及仍然保留的解释。一个争议可能涉及不同年份的多项研究。</p>':'')+(S.mode==='checks'?'<p class="notice-inline">此处汇集有更正、版本更新、出版公告或独立核查案例的进展。点击标签查看改动和证据。'+button('checks','','了解收录标准','right','link reverse')+'</p>':'')+'<div class="between mini-head"><span>按发表或报告年份排列</span>'+switcher('sort',[['desc','新到旧'],['asc','旧到新']],S.sort||'desc')+'</div>'+
 (ms.length?'<div class="work-stack">'+ms.slice(0,step*(+S.page||1)).map(m=>milestoneRow(m)).join('')+'</div>'+moreButton(ms.length,step):empty())+'</div></div>'
}
function voicesView(){
 const vs=matchedVoices(),step=10, authors=uniq(vs.map(v=>v.person)).length
 if(S.sort==='asc')vs.sort((a,b)=>a.date.localeCompare(b.date))
 const variants=sorted(uniq(voices.flatMap(v=>v.sources.map(k=>U[k]?.type)).filter(Boolean)))
 const modes=switcher('theme',[['','全部主题'],...uniq(voices.map(v=>v.topic)).map(t=>[t,t])])
 const voicesBy=groupBy(vs,v=>v.person)
 const chronic=Object.keys(voicesBy).filter(k=>voicesBy[k].at(-1).date!==voicesBy[k][0].date).sort((a,b)=>voicesBy[b].length-voicesBy[a].length||voicesBy[a].at(-1).date.localeCompare(voicesBy[b].at(-1).date))
 const sub=count(vs.length,'条公开记录')+'<i>·</i>'+count(authors)+'<i>·</i>按资料日期整理，保留观点提出时的语境'
 return '<div class="wrap mainview">'+titleRow('科学家公开观点',sub,button('turns','',S.view==='turns'?'逐条阅读':'跨年对读','time','btn '+(S.view==='turns'?'teal':''),'aria-pressed="'+(S.view==='turns')+'"'))+'<div class="filterline">'+select('field','研究方向',toOpts(areas),S.field,'全部方向')+
 select('who','研究者',pOpts(people.filter(p=>vBy[p.id]?.length)),S.who,'全部研究者')+select('format','资料类型',variants,S.format,'全部资料类型')+dates()+
 ((S.start||S.end)?button('all-years','','全年份','','link'):'')+'</div><div class="between voice-themes">'+modes+switcher('sort',[['desc','新到旧'],['asc','旧到新']],S.sort||'desc')+'</div>'+
 (S.view==='turns'?studyShelf(vs):(vs.length?(S.who?pathInline('turns',S.who):'')+'<div class="voice-layout"><div class="voices">'+vs.slice(0,step*(+S.page||1)).map(v=>vCard(v)).join('')+moreButton(vs.length,step)+'</div>'+
 '<aside class="voice-side sticky"><div class="sidebox"><h3>'+(S.who?'沿时间对读':'同一位研究者的多条观点')+'</h3>'+
 (S.who?'<button class="profile-mini" '+act('p',S.who)+'>'+deepHeading(P[S.who])+'</button><div class="mini-seq">'+(vBy[S.who]||[]).slice().reverse().map(v=>'<button '+act('v',v.id)+'><time>'+v.date.slice(0,4)+'</time>'+esc(v.title)+'</button>').join('')+'</div>':chronic.length?chronic.slice(0,9).map(k=>'<button class="chronic" '+act('voices-person',k)+'>'+avatar(P[k],34)+'<span>'+esc(personLabel(P[k]))+'<small>'+[...new Set([voicesBy[k].at(-1).date.slice(0,4),voicesBy[k][0].date.slice(0,4)])].join('–')+' 年 · '+voicesBy[k].length+' 条</small></span>'+icon('right',14)+'</button>').join(''):'<p class="note">此筛选下每位研究者仅收录一条观点。移除部分条件可查看跨年材料。</p>')+
 '</div><p class="note">中文转述保留原意，具体措辞以原文为准。日期优先使用材料注明的时间，部分自述按所属诺奖年度编排。</p></aside></div>':empty()))+'</div>'
}


// 30-map.js
// Offline, equirectangular world map. UI offsets are in screen pixels, coordinates are in atlas units.
const mapXY=i=>[(i.lng+180)*1000/360,(85-i.lat)*1000/360]
const landSVG='<g class="coasts">'+LAND.features.map(g=>'<path d="'+esc(g.d)+'"/>').join('')+'</g>'
const seaGrid=Array.from({length:13},(_,n)=>'<path d="M'+n*(1000/12)+' 0v425"/>').join('')+Array.from({length:5},(_,n)=>'<path d="M0 '+((25+n*30)*1000/360)+'h1000"/>').join('')
function siteData(ps,f=S){
 const ids=idsOf(ps),g=groupBy(D.affiliations.filter(a=>ids.has(a.person)&&fitsAF(a,f)),a=>a.institution)
 return Object.keys(g).map(k=>({i:I[k],aff:g[k],ps:uniq(g[k].map(a=>a.person)).map(id=>P[id]).filter(Boolean)})).sort((a,b)=>b.ps.length-a.ps.length||a.i.name.localeCompare(b.i.name,'zh-CN'))
}
function institutionList(sites,cls=''){
 return '<div class="site-list '+cls+'">'+sites.map(({i,ps,aff})=>'<div class="site-row"><button class="site-title" '+act('i',i.id)+'><span>'+esc(i.name)+'<small>'+siteInfo(i.id)+' · '+ps.length+' 人'+(aff.some(a=>a.role==='现任')?' · 含现任':'')+'</small></span>'+icon('right',15)+'</button><div class="site-faces">'+ps.slice(0,4).map(p=>'<button class="face-btn" '+act('p',p.id)+' title="'+esc(personLabel(p))+'" aria-label="查看'+esc(personLabel(p))+'">'+avatar(p,26)+'</button>').join('')+(ps.length>4?button('i',i.id,'+'+(ps.length-4),'','link'):'')+button('locate',i.id,'定位','lens','link push')+'</div></div>').join('')+'</div>'
}
function mapView(ps){
 const sites=siteData(ps), titles=[count(uniq(sites.map(s=>s.i.country)).length,'个国家或地区'),count(sites.length,'家机构'),count(ps.length)].join('<i>·</i>')
 return '<div class="wrap mainview">'+titleRow('全球科研机构',titles)+'<div class="filterline">'+places(S)+select('role','任职关系',roles,S.role,'全部任职关系')+fieldMenus()+select('who','重点人物',pOpts(),S.who,'全部研究者')+'</div>'+
 (!sites.length?empty():'<div class="map-layout"><div class="world-wrap"><div class="world" id="world" tabindex="0" aria-label="世界机构地图，使用滚轮或双指缩放，拖动平移，也可使用键盘加减号与方向键"><svg class="world-svg" aria-hidden="true"><g class="geo"><g class="graticule">'+seaGrid+'</g>'+landSVG+'</g></svg><div class="map-labels"></div><div class="pins"></div>'+
 '<div class="map-buttons">'+ib('zoom','1','放大','plus')+ib('zoom','-1','缩小','minus')+ib('zoom','fit','适应当前结果','expand')+ib('zoom','world','世界全图','map')+'</div><div class="world-scale"></div><div class="map-key"><span class="one-pin"></span>单个机构<span class="multi-pin">3</span>相邻机构数</div><div class="map-card" hidden></div></div><div class="map-foot"><span>'+icon('move',15)+'拖动地图或滚轮缩放，点数字展开附近机构</span><span>底图 '+openUrl(LAND.url,'Natural Earth')+'</span></div></div>'+
 '<aside class="map-list"><div class="map-list-head">机构目录 <small>'+sites.length+'</small></div>'+institutionList(sites)+'</aside></div>')+
 '<p class="note">位置约在机构所在校区或城市，相近的点会合并。任职类型按所引资料区分，历史项包括曾经的学习和研究经历。机构目录随筛选更新，平移地图时保留完整筛选结果。</p></div>'
}
let mapAPI=null
function initMap(){
 const pane=$('#world')
 if(!pane)return
 const spots=siteData(selected()),locations=spots.map(s=>mapXY(s.i)),surface=$('.geo'),marks=$('.pins'),popupBox=$('.map-card'),labels=$('.map-labels')
 const lim=(z,a,b)=>Math.max(a,Math.min(z,b)), points=new Map()
 let W,H,unit,cx=500,cy=212.5,z=1,dragging=false,cancel=false,after=null,raf,oldDist=0,mouseOrigin, hoverId=''
 const pos=([x,y])=>[(x-cx)*z*unit+W/2,(y-cy)*z*unit+H/2]
 function hide(){popupBox.hidden=true;popupBox.innerHTML='';hoverId=''}
 const geoPlaces=[['北美洲',-110,47],['南美洲',-58,-17],['欧洲',20,61],['非洲',17,6],['亚洲',89,52],['大洋洲',134,-25],['太平洋',-147,12],['大西洋',-33,7],['印度洋',78,-15]]
 function paint(){
  if(!W||!H)return
  z=lim(z,1,256)
  const s=unit*z
  const invX=Math.min(500,W/(2*s)-Math.min(W,100)/(2*s)),invY=Math.min(212.5,H/(2*s)-Math.min(H,130)/(2*s))
  cx=lim(cx,invX,1000-invX);cy=lim(cy,invY,425-invY)
  const [x,y]=pos([0,0])
  surface.setAttribute('transform','translate('+x+' '+y+') scale('+s+')')
  const groups=[]
  for(let j=0;j<spots.length;j++){
   const site=spots[j],[u,v]=pos(locations[j])
   if(u<-40||u>W+40||v<-40||v>H+40)continue
   const g=groups.find(g=>Math.hypot(u-g.x,v-g.y)<(W<500?31:33))
   if(!g)groups.push({x:u,y:v,list:[site]})
   else{const n=g.list.length+1;g.x+=(u-g.x)/n;g.y+=(v-g.y)/n;g.list.push(site)}
  }
  marks.innerHTML=groups.map(({x,y,list})=>{
   const code=list.map(s=>s.i.id).join(','),n=list.length
   const t=list.slice(0,5).map(s=>s.i.name).join('、')+(n>5?'等 '+n+' 家机构':'')
   return '<button class="pin '+(n>1?'multi':'single')+(list.some(s=>s.i.id===hoverId)?' highlight':'')+'" style="left:'+x.toFixed(2)+'px;top:'+y.toFixed(2)+'px;--z:'+(n>1?Math.min(39,24+Math.sqrt(n)*2.2):19)+'px" '+act('marker',code)+' title="'+esc(t)+'" aria-label="'+esc(t)+'">'+(n>1?n:'')+'</button>'
  }).join('')
  const geoText=[],possible=geoPlaces.map(([name,lng,lat])=>[name,mapXY({lng,lat})])
  if(z>2)for(const spot of spots)possible.push([spot.i.city,mapXY(spot.i),true])
  const placed=new Set()
  for(const [name,c,city] of possible){
   if(!city&&z>6||placed.has(name))continue
   const [x,y0]=pos(c),y=y0+(city?27:0),w=name.length*(city?12:15)+10
   if(x<w/2||y<8||x>W-w/2||y>H-9||geoText.some(t=>Math.abs(t.y-y)<19&&Math.abs(t.x-x)<(w+t.w)/2)||groups.some(g=>Math.abs(g.x-x)<w/2+10&&Math.abs(g.y-y)<23))continue
   geoText.push({name,x,y,w,city});placed.add(name)
  }
  labels.innerHTML=geoText.map(t=>'<span class="'+(t.city?'city':'')+'" style="left:'+t.x+'px;top:'+t.y+'px">'+esc(t.name)+'</span>').join('')
  $('.world-scale').textContent='× '+z.toFixed(1)
 }
 function commit(){
  clearTimeout(after)
  if(S.v!=='map'||S.sheet||popup)return
  go({zoom:String(+z.toFixed(3)),geo:[cx,cy].map(x=>x.toFixed(3)).join(',')},{keep:true,replace:true,silent:true})
 }
 function next(){
  cancelAnimationFrame(raf);raf=requestAnimationFrame(paint);clearTimeout(after);after=setTimeout(commit,200)
 }
 function fit(list=spots){
  const coords=list.map(s=>mapXY(s.i)),xs=coords.map(([x])=>x),ys=coords.map(([x,y])=>y)
  const x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys)
  z=lim(Math.min((W-100)/unit/(x1-x0||.01),(H-100)/unit/(y1-y0||.01)),1,list.length===1?9:64)
  cx=(x0+x1)/2;cy=(y0+y1)/2
 }
 function resize(){
  W=pane.clientWidth;H=pane.clientHeight;unit=Math.min(W/1000,H/425)*.98
 }
 const zoom=(factor,x=W/2,y=H/2)=>{
  hide();const nextZ=lim(z*factor,1,256)
  cx+=(x-W/2)/unit*(1/z-1/nextZ);cy+=(y-H/2)/unit*(1/z-1/nextZ)
  z=nextZ;next()
 }
 resize()
 const co=zip(S.geo).map(Number)
 if(co.length===2&&co.every(Number.isFinite)&&Number.isFinite(Number(S.zoom))){[cx,cy]=co;z=+S.zoom}
 else if(filterCount())fit()
 paint()
 const ob=new ResizeObserver(()=>{resize();paint()});ob.observe(pane)
 pane.addEventListener('wheel',e=>{
  if(e.target.closest('.map-card'))return
  e.preventDefault();const r=pane.getBoundingClientRect()
  zoom(Math.exp(-lim(e.deltaY,-250,250)*.0026),e.clientX-r.left,e.clientY-r.top)
 },{passive:false})
 function displacement(){
  const [a,b]=[...points.values()]
  if(!a)return null
  return !b?{...a,d:0}:{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 pane.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,.map-card')||e.button!==0)return
  cancel=false;hide();pane.setPointerCapture(e.pointerId)
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});mouseOrigin=displacement()
  pane.classList.add('grabbing')
 })
 pane.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const q=displacement(),o=mouseOrigin
  if(!o)return
  if(q.d>0&&o.d>0){
   const r=pane.getBoundingClientRect()
   zoom(q.d/o.d,q.x-r.left,q.y-r.top)
  }
  const dx=q.x-o.x,dy=q.y-o.y
  cx-=dx/(z*unit);cy-=dy/(z*unit)
  if(Math.abs(dx)+Math.abs(dy)>2)cancel=true
  mouseOrigin=q;next()
 })
 function done(e){
  points.delete(e.pointerId);mouseOrigin=displacement()
  if(!points.size){pane.classList.remove('grabbing');if(cancel){cancelAnimationFrame(raf);paint();commit();cancel=false}}
 }
 for(const event of ['lostpointercapture','pointercancel','pointerup'])pane.addEventListener(event,done)
 pane.addEventListener('dblclick',e=>{if(!e.target.closest('button,.map-card')){let r=pane.getBoundingClientRect();zoom(2,e.clientX-r.left,e.clientY-r.top)}})
 pane.addEventListener('keydown',e=>{
  const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
  if(e.key in keys){e.preventDefault();hide();cx+=keys[e.key][0]*70/(z*unit);cy+=keys[e.key][1]*70/(z*unit);next()}
  if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?.6:1.6)}
 })
 mapAPI={
  hide,commit,zoom(k){hide();if(k==='fit')fit();else if(k==='world'){cx=500;cy=212.5;z=1}else z=lim(z*(+k>0?1.7:1/1.7),1,256);cancelAnimationFrame(raf);paint();commit()},
  focus(id){const s=spots.find(s=>s.i.id===id);if(!s)return
   fit([s]);hoverId=id;paint();commit();pane.scrollIntoView({block:'nearest'});this.group(id,true)
  },
  group(s,force=false){
   const a=zip(s),list=spots.filter(s=>a.includes(s.i.id));if(!list.length)return
   if(list.length===1&&!force){commit();show('i',list[0].i.id);return}
   popupBox.hidden=false
   popupBox.innerHTML='<div class="between mini-head"><strong>'+(list.length===1?'已定位':list.length+' 家相邻机构')+'</strong>'+ib('map-close','','收起机构列表','close')+'</div>'+
   '<div class="pop-sites">'+list.map(({i,ps})=>'<button '+act('i',i.id)+'><span>'+esc(i.name)+'<small>'+esc(i.city)+' · '+ps.length+' 人</small></span>'+icon('right',15)+'</button>').join('')+'</div>'+
   (list.length>1?button('cluster',s,'放大到这一区域','lens','sub'):'')
  },
  cluster(s){const list=spots.filter(o=>zip(s).includes(o.i.id));const prev=z;fit(list);z=Math.max(z,prev*1.4);hide();paint();commit()}
 }
 return ()=>{ob.disconnect();clearTimeout(after);cancelAnimationFrame(raf);mapAPI=null}
}


// 40-tree.js
// A pedigree is a directed acyclic graph. Co-mentors retain individual source records.
const mentorKeys=uniq(mentors.flatMap(e=>[e.from,e.to])),mentorSet=new Set(mentorKeys)
const byChild=groupBy(mentors,e=>e.to), byParent=groupBy(mentors,e=>e.from)
const geneColors={'硕士':'#9c4c70','博士':'#186b59','博士后':'#376f9c','共同指导':'#825091','研究指导':'#a66b34'}
function familyOf(id,scope=''){
 const seen=new Set([id]),parent=new Set(),child=new Set()
 function follow(k,up,l=0){
  const set=up?parent:child
  if(set.has(k))return
  if(l)set.add(k)
  seen.add(k)
  if(scope==='close'&&l>=1)return
  for(const e of ((up?byChild:byParent)[k]||[]))follow(other(e,k),up,l+1)
 }
 follow(id,true);follow(id,false)
 if(scope==='all'){
  for(const k of seen)for(const e of (eBy[k]||[]))if(isMentor(e))seen.add(other(e,k))
 }else if(scope!=='close'){
  for(const k of [...seen])for(const e of byChild[k]||[])seen.add(e.from)
 }
 const rel=mentors.filter(e=>seen.has(e.from)&&seen.has(e.to))
 return {id,seen,rel}
}
function generations(family){
 const {id,seen,rel}=family, up=groupBy(rel,r=>r.to),down=groupBy(rel,r=>r.from)
 const h={},level=k=>h[k]??(h[k]=Math.max(0,...(up[k]||[]).map(r=>level(r.from)+1)))
 for(const k of seen)level(k)
 const layers=Object.values(groupBy([...seen],k=>h[k]))
 const pos={}
 function bary(list,side){
  for(const row of list){
   const center=k=>{
    const parents=(side[k]||[]).map(e=>other(e,k)).filter(k=>k in pos)
    return parents.length?parents.reduce((n,k)=>n+pos[k],0)/parents.length:(pos[k]??0)
   }
   row.sort((a,b)=>center(a)-center(b)||timeStart(P[a])-timeStart(P[b]))
   row.forEach((k,i)=>pos[k]=i-(row.length-1)/2)
  }
 }
 for(let n=0;n<4;n++){bary(layers,up);bary(layers.slice().reverse(),down)}
 bary(layers,up)
 // Place intermediate levels of long edges in an open margin.
 const space=204,nw=184,nh=78,above=22,vy=183
 const longest=Math.max(...layers.map(x=>x.length))
 const bypass=rel.filter(r=>h[r.to]-h[r.from]>1)
 const width=Math.max(550,longest*space+34)+bypass.length*76,height=(layers.length-1)*vy+nh+above*2
 const centerX=(width-bypass.length*76)/2,xy={}
 for(const k of seen)xy[k]={x:centerX+pos[k]*space,y:above+h[k]*vy}
 const elbows=[],lines=[],zones=[],gaps={}
 function insertBadge(r,x,y,dx,dy){
  const p={x,y},open=()=>!zones.some(t=>Math.abs(t.x-p.x)<69&&Math.abs(t.y-p.y)<26)
  for(const j of [0,-1,1,-2,2,-3,3,-4,4]){
   p.x=x+j*dx;p.y=y+j*dy
   if(open())break
  }
  zones.push(p)
  return '<button class="tree-badge" style="--color:'+geneColors[r.type]+';left:'+p.x+'px;top:'+p.y+'px" '+act('r',r.id)+' title="'+esc(personLabel(P[r.from])+' → '+personLabel(P[r.to])+' · '+r.title)+'">'+esc(r.type)+'</button>'
 }
 for(const r of rel){
  const a=xy[r.from],b=xy[r.to],x=a.x,y=a.y+nh,end=b.y,mid=(y+end)/2
  const children=down[r.from]||[],parents=up[r.to]||[]
  const sx=x+(children.indexOf(r)-(children.length-1)/2)*Math.min(16,130/children.length)
  const ex=b.x+(parents.indexOf(r)-(parents.length-1)/2)*Math.min(47,139/parents.length)
  let path
  if(bypass.includes(r)){
   const run=width-48-bypass.indexOf(r)*76
   path='M'+sx+' '+y+'V'+(y+18)+'Q'+sx+' '+(y+26)+' '+(sx+8)+' '+(y+26)+'H'+(run-8)+'q8 0 8 8V'+(end-29)+'q0 8 -8 8H'+(ex+8)+'q-8 0 -8 8V'+end
   elbows.push(insertBadge(r,run,mid,0,25))
  }else{
   const band=h[r.from],used=gaps[band]??=[]
   const uniqRoutes=uniq(rel.filter(e=>h[e.from]===band).map(e=>e.from))
   const slot=uniqRoutes.indexOf(r.from),lineAt=y+Math.min(54,21+slot*7)
   const elbow=((sx<ex)?1:-1)*Math.min(10,Math.abs(ex-sx)/2)
   if(Math.abs(sx-ex)<3)path='M'+sx+' '+y+'L'+ex+' '+end
   else path='M'+sx+' '+y+'V'+(lineAt-10)+'Q'+sx+' '+lineAt+' '+(sx+elbow)+' '+lineAt+'H'+(ex-elbow)+'Q'+ex+' '+lineAt+' '+ex+' '+(lineAt+10)+'V'+end
   let badgeY=end-29
   if(parents.length>1)badgeY=end-(parents.indexOf(r)%2===0?27:56)
   elbows.push(insertBadge(r,ex,badgeY,0,23))
  }
  lines.push('<g '+act('r',r.id)+' class="diagram-line" stroke="'+geneColors[r.type]+'"><title>'+esc(r.title)+'</title><path class="linefront" d="'+path+'"/><path class="linehit" d="'+path+'"/><path class="linefront" d="M'+(ex-4)+' '+(end-6)+'l4 5 4-5"/></g>')
 }
 return {width,height,xy,layers,nw,nh,lines:lines.join(''),badges:elbows.join('')}
}
function renderFamily(f,ids){
 const l=generations(f)
 return '<div class="family-meta"><div class="edge-legend">'+Object.entries(geneColors).map(([k,t])=>'<span style="--color:'+t+'">'+k+'</span>').join('')+'</div><div class="tree-scale">'+ib('tree-zoom','-','缩小','minus')+button('tree-zoom','fit','适应宽度','','link')+ib('tree-zoom','+','放大','plus')+ib('tree-zoom','center','定位焦点人物','lens')+'</div></div>'+
 '<div class="tree-viewport" tabindex="0" aria-label="师承树，支持拖动或滚动"><div class="tree-mat"><div class="family" style="width:'+l.width+'px;height:'+l.height+'px"><svg class="gene-lines" width="'+l.width+'" height="'+l.height+'">'+l.lines+'</svg>'+l.badges+
 [...f.seen].map(k=>{
  const p=P[k],q=l.xy[k]
  return '<div class="gene '+(k===f.id?'gene-focus':'')+(!ids.has(k)?' context-only':'')+'" style="left:'+(q.x-l.nw/2)+'px;top:'+q.y+'px;width:'+l.nw+'px;height:'+l.nh+'px">'+
   '<button class="gene-person" '+act('p',k)+' title="'+esc(p.name+' · '+p.unit)+'">'+avatar(p,34)+'<span><strong>'+esc(personLabel(p))+star(p)+'</strong><small>'+esc(p.zh?p.name:at(p).name)+'</small></span></button>'+
   (k!==f.id?button('tree-focus',k,'以此人为中心','lens','gene-link'):'<span class="gene-link target">'+icon('lens',13)+'当前焦点</span>')+
   '</div>'
 }).join('')+'</div></div></div><div class="diagram-notes"><span>'+l.layers.length+' 层 · '+f.seen.size+' 位研究者 · '+f.rel.length+' 条指导关系</span><span>拖动画布平移，点连线或关系标签查看证据</span></div>'
}
function treeView(ps){
 const valid=ps.filter(p=>mentorSet.has(p.id)),ids=idsOf(ps), starIds=['rblack','hmorgan','hmonod','gmiga','eviss','epaabo','rgrei','gchurch','hchangeux','hstevens','gtang','rjai','gdurbin','eprit']
 const pick=valid.find(p=>p.id===S.focus)||valid.find(p=>p.id===S.who)||P[starIds.find(k=>ids.has(k)&&mentorSet.has(k))]||valid[0]
 const family=pick?familyOf(pick.id,S.kind):null
 const qs=uniq([S.focus,...starIds,...valid.map(p=>p.id)]).filter(k=>ids.has(k)&&mentorSet.has(k)).slice(0,8)
 return '<div class="wrap mainview">'+titleRow('学术师承谱系',count(valid.length,'位有指导记录的研究者')+'<i>·</i>自上而下阅读，显示有出处的指导关系')+
 (!family?empty('此范围暂时没有核实的师承记录','可以查看人物小传中的合作与研究联系，或移除部分条件。'):'<div class="between tree-tools"><div class="filterline borderless">'+select('focus','焦点人物',pOpts(valid),pick.id,'')+button('find-focus','','查找人物','search','sub')+'</div>'+
 switcher('kind',[['close','直接师承'],['','多代谱系'],['all','全部相连分支']])+'</div><div class="quickpick"><span>从这里读</span>'+qs.map(k=>button('tree-focus',k,shortName(P[k]),'','tag '+(k===pick.id?'active':''))).join('')+'</div>'+
 '<section class="tree-panel">'+renderFamily(family,ids)+'</section>'+
 (filterCount()?'<p class="note">筛选限定焦点人物的范围。为保留完整的师承脉络，范围外的导师和学生仍以浅色边框显示。</p>':'')+
 '<div class="tree-after">'+section('这条谱系中的研究问题',button('p',pick.id,'阅读'+shortName(pick)+'的小传','right','link reverse'))+
 '<p class="intro">'+esc(pick.question)+'</p>'+listEdges(family.rel,Infinity)+'</div>')+'</div>'
}
let treeAPI=null
function initTree(){
 const pane=$('.tree-viewport'),body=$('.family'),mat=$('.tree-mat'),target=$('.gene-focus')
 if(!pane)return
 let scale=1,start=null,width=pane.clientWidth,zoomMode="auto"
 const resize=(s,recenter=true)=>{
  scale=Math.min(1.65,Math.max(.24,s))
  body.style.transform='scale('+scale+')'
  mat.style.width=body.offsetWidth*scale+'px';mat.style.height=body.offsetHeight*scale+'px'
  if(recenter){
   pane.scrollLeft=mat.offsetLeft+(target.offsetLeft+target.offsetWidth/2)*scale-pane.clientWidth/2
   const pos=mat.offsetTop+target.offsetTop*scale
   pane.scrollTop=pos+target.offsetHeight*scale+15>pane.clientHeight?pos-pane.clientHeight/2+target.offsetHeight*scale/2:0
  }
 }
 const ideal=()=>Math.min(1,(pane.clientWidth-25)/body.offsetWidth)
 const initial=()=>Math.max(pane.clientWidth<600?.84:.76,ideal())
 resize(initial())
 treeAPI=k=>{
  zoomMode=k==='fit'?'fit':'manual'
  if(k==='center'){resize(1);pane.scrollTop=target.offsetTop-pane.clientHeight/2+30}
  else resize(k==='fit'?ideal():scale*(k==='+'?1.2:1/1.2))
 }
 pane.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.button!==0||e.target.closest('button,[data-act]'))return
  start=[e.clientX,e.clientY,pane.scrollLeft,pane.scrollTop];pane.setPointerCapture(e.pointerId);pane.classList.add('grabbing')
 })
 pane.addEventListener('pointermove',e=>{if(!start)return;pane.scrollLeft=start[2]-e.clientX+start[0];pane.scrollTop=start[3]-e.clientY+start[1]})
 pane.addEventListener('lostpointercapture',()=>{start=null;pane.classList.remove('grabbing')})
 const ob=new ResizeObserver(()=>{
  if(!pane.clientWidth||pane.clientWidth===width)return
  width=pane.clientWidth
  resize(zoomMode==='fit'?ideal():zoomMode==='auto'?initial():scale)
 });ob.observe(pane)
 return ()=>{ob.disconnect();treeAPI=null}
}


// 50-detail.js
const labels={c:'证据核查',checks:'证据核查',essays:'选题手记',p:'人物与实验室',r:'研究关系',i:'科研机构',v:'公开观点',m:'研究进展',t:'选题手记',about:'编选说明',u:'参考资料'}
function storyAxis(p){
 const id=p.id, parents=byChild[id]||[],pupils=byParent[id]||[]
 if(!parents.length&&!pupils.length)return '<p class="note">本版尚未收录双方均有人物条目、并能核实的直接指导关系。已核实的研究联系另列在下方。</p>'
 const node=(k,rs,side)=>{
  const links=rs.map(r=>'<div class="pedigree-entry">'+(side==='up'?pLink(P[r.from],32):'')+'<button class="pedigree-wire" '+act('r',r.id)+' title="'+esc(r.title)+'"><span>'+esc(r.type)+'</span>'+icon('down',13)+'</button>'+(side==='down'?pLink(P[r.to],32):'')+'</div>')
  return links.length?'<div class="pedigree-line">'+links.join('')+'</div>':''
 }
 return '<div class="pedigree">'+node(id,parents,'up')+'<div class="pedigree-self">'+pLink(p,40)+'</div>'+node(id,pupils,'down')+'</div>'
}
function portraitInfo(p,withName=false){
 const o=p.portrait
 return o?'<span class="image-credit">'+(withName?pLink(p,25):'')+openUrl(o.source,esc(o.title)+icon('ext',12))+' · '+esc(o.credit)+' · '+(o.terms?openUrl(o.terms,esc(o.license)):esc(o.license))+'</span>':''
}
const anchored=(id,name,action='')=>'<div id="anchor-'+id+'" class="detail-anchor">'+section(name,action,'h3')+'</div>'
const shortcuts=items=>'<div class="story-nav">'+items.filter(Boolean).map(([k,t])=>button('anchor',k,t,'','link')).join('')+'</div>'
function currentWork(p,late){
 const o=p.outlook
 if(o)return anchored('outlook','团队在研方向')+'<div class="future"><span class="kicker">据团队或机构公开资料整理</span><p>'+esc(o.statement)+'</p>'+sources(o.sources,'查阅公开资料')+'</div><div class="open-quest"><span class="kicker">编者追问</span><p>'+esc(o.question)+'</p></div>'
 if(!late)return ''
 return '<div class="future"><div class="eyebrow">从 '+late.year+' 年的记录继续追问 · 编者整理</div><p>'+esc(late.implication)+'</p>'+button('m',late.id,'查看这项工作的证据','right','link reverse')+'</div>'
}
function detailPerson(p){
 const id=p.id,aff=afBy[id]||[],home=U[p.home],ms=mBy[id]||[],vs=vBy[id]||[],rs=(eBy[id]||[]).filter(e=>!isMentor(e))
 const allIDS=uniq(relatedIDs(p)),refs=uniq([...ms.flatMap(m=>m.sources),...p.sources]).filter(k=>['正式论文','综述','预印本','图书'].includes(U[k]?.type))
 const peers=L[p.lab].people.filter(x=>x!==id)
 const official=home?openUrl(home.url,icon('ext',15)+(home.type==='实验室'?'实验室或个人主页':['自述','史料','图书'].includes(home.type)?'人物原始资料':'机构或人物档案'),'sub action-url'):''
 const late=ms[0], years=ms.length?(ms.at(-1).year===late.year?late.year:ms.at(-1).year+'–'+late.year):''
 const suggested=D.reading.filter(x=>x.steps.some(s=>s.person===id))
 const dossiers=checks.filter(c=>c.people.includes(id))
 return '<div class="profile-main">'+avatar(p,101)+'<div class="profile-name"><h2>'+esc(personLabel(p))+star(p)+'</h2>'+(p.zh?'<div class="english">'+esc(p.name)+'</div>':'')+'<div class="profile-site">'+instBtn(at(p))+chip(role(p),'role')+(p.emerging?chip('新近建组','mint'):'')+'</div></div></div>'+
 '<div class="lab-summary"><div><strong>'+esc(p.unit)+'</strong>'+(peers.length?'<small>同组条目</small>'+pList(peers):'')+'</div>'+official+'</div>'+
 '<div class="cluster">'+p.branches.map(k=>branchButton(B[k])).join('')+'</div>'+
 shortcuts([['bio','研究选择'],groupHistory(p)&&['history','选题演变'],p.independent&&['independent','独立选题'],['work','进展 '+ms.length],dossiers.length&&['proofs','核查 '+dossiers.length],p.outlook&&['outlook','在研方向'],['lineage','师承'],['voices','观点 '+vs.length],['roles','机构'],['refs','文献与出处']])+
 '<div class="big-q" id="anchor-bio"><span>核心问题</span><h3>'+esc(p.question)+'</h3></div>'+
 '<p class="bodytext">'+esc(p.bio)+'</p><div class="insight"><span class="kicker">选题与方法 · 编者分析</span><p>'+esc(p.analysis)+'</p></div>'+
 sources([p.home,...p.sources],'生平与研究资料')+personActions(p)+
 (groupHistory(p)?'<div id="anchor-history">'+journey(groupHistory(p),leadHistory(p)?'person':'group')+'</div>':'')+
 (p.independent?'<div id="anchor-independent">'+independent(p)+'</div>':'')+
 (suggested.length?'<div class="jump-essays">'+suggested.map(t=>button('t',t.id,t.title,'book','sub')).join('')+'</div>':'')+
 anchored('work','研究历程 <small>'+esc(years)+'</small>',button('scope','time:'+id,'单独查看','calendar','link'))+
 '<p class="note">按时间先后排列，包括共同工作和与该问题直接相关的后续检验。</p><div class="work-stack small-stack">'+ms.slice().reverse().map(m=>milestoneRow(m,false,false)).join('')+'</div>'+
 (dossiers.length?anchored('proofs','证据核查 <small>'+dossiers.length+'</small>',button('checks','overview','全部案例','inspect','link'))+'<div class="case-stack profile-proof">'+dossiers.map(cardCase).join('')+'</div>':'')+
 currentWork(p,late)+
 anchored('lineage','导师、本人和学生',mentorSet.has(id)?button('scope','tree:'+id,'展开多代','tree','link'):'')+storyAxis(p)+
 (rs.length?section('研究联系与合作','','h3')+'<div class="relation-list">'+rs.map(r=>'<div>'+pLink(P[other(r,id)],32)+relButton(r)+'</div>').join('')+'</div>':'')+
 anchored('voices','公开观点与研究判断',vs.length?button('scope','voices:'+id,'按时间阅读','voice','link'):'')+
 (vs.length?'<div class="profile-voices">'+vs.slice().reverse().map(v=>vCard(v,false)).join('')+'</div>':'<p class="note">尚未收录可确认由本人表达的公开判断。上文的选题分析出自编者。</p>')+
 anchored('roles','机构经历',button('scope','map:'+id,'地图足迹','map','link'))+
 '<div class="role-list">'+aff.map(a=>'<div><span>'+chip(a.role,a.role==='现任'?'mint':'')+instBtn(I[a.institution])+'</span><p>'+esc(a.note||(a.primary?'本条目选取的主要研究阶段':'相关经历'))+'</p>'+sources(a.sources,'机构记录')+'</div>').join('')+'</div>'+
 '<div class="cluster profile-tags">'+p.tags.map(t=>tagBtn(t,false,'tag-spot')).join('')+'</div>'+
 anchored('refs','文献与出处')+sources(refs,'相关论文与专著',true)+sources(allIDS.filter(k=>!refs.includes(k)),'档案、口述及其他相关资料')+
 (p.portrait?'<div class="credit-box"><span>照片与许可</span>'+portraitInfo(p)+'</div>':'')
}
function detailSite(i){
 const af=siteBy[i.id]||[],ppl=uniq(af.map(a=>a.person)).map(k=>P[k]).filter(Boolean)
 const ids=idsOf(ppl),ms=events.filter(m=>m.people.some(k=>ids.has(k)))
 const fields=Object.entries(groupBy(ppl,p=>p.branches)).sort((a,b)=>b[1].length-a[1].length)
 const listed=uniq(ppl.map(p=>p.lab))
 const primary=af.filter(a=>a.primary),keyPeople=primary.length?idsOf(primary.map(a=>P[a.person]).filter(Boolean)):ids
 const key=ms.filter(m=>m.people.some(k=>keyPeople.has(k))&&m.key).slice(0,5)
 const recentWorks=uniq([...key,...ms]).slice(0,6)
 return readerHeader(i.country+' · '+i.city,i.name,'<p class="english">'+esc(i.en)+'</p>')+
 '<div class="factstrip"><span>'+count(ppl.length)+'</span><span>'+count(listed.length,'个关联研究单元')+'</span><span>'+count(uniq(af.filter(a=>a.role==='现任').map(a=>a.person)).length,'位列作现任')+'</span></div>'+
 '<div class="actionrow">'+button('site-nav','map:'+i.id,'在地图定位','pin','sub')+button('site-nav','labs:'+i.id,'关联实验室','people','sub')+button('site-nav','time:'+i.id,'人物时间轴','time','sub')+'</div>'+
 anchored('fields','本图收录较多的方向')+'<div class="barfields">'+fields.slice(0,6).map(([k,ps])=>'<button class="barfield" '+act('site-branch',i.id+':'+k)+'><span>'+esc(B[k].name)+'</span><span class="btrack"><i style="background:'+A[B[k].area].color+';width:'+Math.round(100*ps.length/fields[0][1].length)+'%"></i></span><span>'+ps.length+' 人</span></button>').join('')+'</div>'+
 '<p class="note">按关联研究者的研究分支计数，一人可能计入多个方向。收录范围有限，不能用来排名。</p>'+
 roles.map(role=>{
  const g=af.filter(a=>a.role===role)
  if(!g.length)return ''
  return anchored('r-'+role,role+'关联'.replace('关联',role==='关联'?'经历':'人员')+' <small>'+uniq(g.map(a=>a.person)).length+'</small>')+
  '<div class="site-bios">'+Object.entries(groupBy(g,a=>a.person)).map(([k,rows])=>{const p=P[k];return '<article><button class="profile-mini" '+act('p',k)+'>'+deepHeading(p)+'</button><p>'+esc(rows.map(a=>a.note||p.question).join(' · '))+'</p>'+sources(rows.flatMap(a=>a.sources),'相关材料')+'</article>'}).join('')+'</div>'
 }).join('')+
 anchored('contrib','关联研究者的代表工作')+'<p class="note">这些工作展现相关研究者的学术贡献。任职会发生变化，论文的完成单位请按原文核对。</p>'+
 '<div class="compact-works">'+recentWorks.map(m=>compactMilestone(m,true)).join('')+'</div>'
}
function compactMilestone(m,full=false){
 return '<div class="compact-article"><button '+act('m',m.id)+'><time>'+m.year+'</time>'+esc(m.title)+icon('right',14)+'</button>'+(full?'<p>'+esc(m.finding)+'</p>'+pList(m.people,22):'')+'</div>'
}
function detailRelation(e){
 const a=P[e.from],b=P[e.to],mentor=isMentor(e)
 const also=between(a.id,b.id).filter(x=>x!==e),matches=events.filter(m=>m.people.includes(a.id)&&m.people.includes(b.id)||m.sources.some(s=>e.sources.includes(s)))
 const linked=matches.length?matches:uniq([featuredWork(a,a.branches[0]),featuredWork(b,b.branches[0])].filter(Boolean))
 const clue=mentor?'有记录的指导经历':e.type==='合作'?'共同研究的记录':e.type==='竞争'?'同期工作的比较':'研究问题对读 · 编者分析'
 return readerHeader(clue,e.title)+
 '<div class="pair"><button '+act('p',a.id)+'>'+avatar(a,65)+'<strong>'+esc(personLabel(a))+'</strong></button><div class="pair-bridge"><span>'+esc(e.type)+'</span>'+icon(mentor?'arrow':'link',24)+'</div><button '+act('p',b.id)+'>'+avatar(b,65)+'<strong>'+esc(personLabel(b))+'</strong></button></div>'+
 '<p class="bodytext">'+esc(e.text)+'</p>'+dispute('r:'+e.id)+originFor(e)+
 (mentor?button('scope','tree:'+b.id,'在师承谱系中查看','tree','sub'):'')+
 '<div class="paired-questions">'+[a,b].map(p=>'<div>'+pLink(p,0)+'<p>'+esc(p.question)+'</p></div>').join('')+'</div>'+
 (also.length?also.map(r=>relButton(r)).join(''):'')+
 (linked.length?anchored('related','关联工作')+'<div class="compact-works">'+linked.map(m=>compactMilestone(m,true)).join('')+'</div>':'')+
 sources(e.sources,'关系依据',true)
}
function detailWork(m){
 const similar=events.filter(x=>x!==m&&x.branch===m.branch)
 const prev=similar.find(x=>x.year<m.year),next=similar.filter(x=>x.year>m.year).at(-1)
 const personal=events.filter(x=>m.people.some(k=>x.people.includes(k))&&x!==m)
 const a=personal.find(x=>x.year<m.year),b=personal.filter(x=>x.year>m.year).at(-1)
 const linked=edges.filter(r=>r.sources.some(k=>m.sources.includes(k)))
 return '<div class="cluster"><span class="year-big">'+m.year+'</span>'+publishedAs(m)+(m.key?chip('关键进展','mint'):'')+branchButton(B[m.branch])+'</div><h2>'+esc(m.title)+'</h2>'+pList(m.people,38)+
 '<div class="study-big">'+timeData(m)+'</div>'+dispute('m:'+m.id)+caseLinkList(m.sources)+sources(m.sources,'原始资料及相关证据',true)+
 (linked.length?anchored('connection','相关研究关系')+listEdges(linked):'')+
 (a||b?anchored('near','同一研究者的前后工作')+[a,b].filter(Boolean).map(m=>compactMilestone(m)).join(''):'')+
 (prev||next?anchored('nears','同一分支的相邻年份',button('branch-nav','time:'+m.branch,'分支时间轴','time','link'))+[prev,next].filter(Boolean).map(m=>compactMilestone(m)).join(''):'')
}
function detailVoice(v){
 const p=P[v.person],other=(vBy[p.id]||[]).filter(x=>x!==v)
 return readerHeader(dateLabel(v.date)+' · '+v.topic,v.title,pLink(p,44))+'<div class="single-voice">'+vText(v,true)+'</div>'+journey(leadHistory(p),'voice',v.id)+
 (other.length?anchored('more',shortName(p)+'在其他材料中的看法',button('scope','voices:'+p.id,'对照阅读','voice','link'))+other.map(x=>vCard(x,false)).join(''):'')+
 anchored('morework','研究工作对读')+(mBy[p.id]||[]).slice(0,6).map(m=>compactMilestone(m)).join('')
}
function detailSource(s){
 const ms=events.filter(m=>m.sources.includes(s.id)),vs=voices.filter(v=>v.sources.includes(s.id)),rs=edges.filter(r=>r.sources.includes(s.id)),ps=ownerBySource[s.id]||[]
 return readerHeader(s.type+' · '+(s.date||''),s.title)+srcLine(s)+versionFamily(s)+auditRecord(s)+sourceReading(s)+caseLinkList([s.id])+
 (s.originalTitle&&norm(s.originalTitle)!==norm(s.title)?'<p class="note">'+esc(s.originalTitle)+'</p>':'')+
 (ps.length?anchored('ppl','关联研究者')+pList(ps.map(p=>p.id),32):'')+
 (ms.length?anchored('m','研究进展')+ms.map(m=>compactMilestone(m,true)).join(''):'')+
 (vs.length?anchored('v','公开观点')+vs.map(v=>vCard(v)).join(''):'')+
 (rs.length?anchored('rs','研究关系')+listEdges(rs):'')
}


// 51-notes.js
function about(){
 const cnt=Object.entries(groupBy(D.sources,s=>s.type)).sort((a,b)=>b[1].length-a[1].length)
 return readerHeader('第 '+D.meta.version+' 版 · '+dateLabel(D.meta.edited),'怎样阅读这张图谱')+
 '<p class="lede">从研究问题进入，追踪团队怎样把一个问题变成可以分辨的几种解释，再回到原始证据。</p>'+
 '<div class="factstrip">'+[count(labs.length,'个研究单元'),count(people.length),count(inst.length,'家机构'),count(mentors.length,'条师承'),count(events.length,'项进展'),count(voices.length,'条观点')].map(t=>'<span>'+t+'</span>').join('')+'</div>'+
 '<div class="about-prose">'+
 '<h3>图谱的边界</h3><p>这张图谱按科学问题编选世界遗传学研究史料，优先收录改变了问题、证据或方法的团队，以及能把几条线索接起来的人物。材料受公开档案、语言、开放获取和出版年份影响。地区密度、Star 和收录数量不能表示学术实力或临床价值。</p>'+
 '<h3>怎样计算实验室</h3><p>研究单元包括现代独立实验室、共同研究组，以及早期研究者所在的历史研究单元。同组不同阶段可分开记载。一名研究者以一个主要研究单元为入口，曾任机构和合作另列。人物页按本人或团队相关的科学问题整理，也收录有明确标记的外部复查和反例。</p>'+
 '<h3>★ 与新近建组</h3><p>Star 标记适合细读的切入点，兼顾证据链、方法新意、经历和观点记录。新近建组收录有独立任职或带组资料、能追踪起步过程的团队，关注建组初期怎样形成方向。各地职称与建组年限不同，不据此推断年龄，也不把助理教授头衔视为已知的团队规模。</p>'+
 '<h3>科研判断怎样编选</h3><p>实验室中的“选题演变”和观点中的“跨年对读”共用同一份资料。按有记录的研究阶段写起，早期训练、独立建组和后来合作可能分属不同机构。若只留下当事人晚年的回忆，按回忆发表年标记。转向、分歧、独立选题和分支未解问题是编者结合所列研究作的分析。计划与预测仍待检验。选题手记中没有人物档案的外部论文按署名标注。</p><h3>方向、标签与关系</h3><p>每人可有多个分支，研究事件也可把人物关联到其他分支。同一人只在总数里计一次。交叉标签同时满足，任职、机构和地区必须在同一段经历内匹配。切换主视图保留筛选，方向图中的展开状态仅用于导航。师承只使用有明确记载的硕士、博士、博士后、共同指导或其他研究指导。继承、方法迁移、互补与修正是依据列明工作作出的解读，不能推断私人关系。</p>'+
 '<h3>时间与证据</h3><p>日期采用报告、论文或历史资料实际对应的年份。线上先行与卷期出版可能跨年，以条目语境为准。近期研究指 '+recent+' 年以来收录的工作。正式发表和预印本分列，同一进展可能收录两个版本。观察性关联、模型预测、实验因果与临床获益需分别判断。所有内容供科研学习，无法代替临床决策。</p>'+
 '<h3>怎样处理撤稿与更正</h3><p>论文旁的核查记录可查看公告、版本或待核实之处。是否能重复核心发现，需要另外追踪数据来源、样本是否独立和其他团队的验证。'+button('checks','','打开证据核查','right','link reverse')+'</p>'+ 
 '<h3>如何读观点</h3><p>观点按公开材料转述。来自合著论文的条目代表署名团队在文中的解释。部分自述按所获奖项年份或档案年份编排。编者的选题分析及可进一步检验的问题单独标明。人物页的“团队在研方向”依据实验室主页、机构档案或团队访谈单独整理，反映材料所载阶段，不能推断尚未公布的计划。可在组合筛选中勾选“有在研方向资料”。编者追问和历史人物的遗留问题均不代表本人预言。</p>'+
 '<h3>任职与地图</h3><p>现任、荣休、历史或关联均按列出的主页和档案整理。多个机构头衔可并存，网页存在滞后。空间坐标约到校区或城市，底图用于学术位置索引，采用 '+openUrl(LAND.url,'Natural Earth 1:110m')+' 公有领域简化数据，边界仅作地理参照。</p>'+
 '<h3>核对与更新</h3><p>资料目录共 '+totalText(D.sources.length)+' 个不同链接。通过全局搜索可查论文原题、DOI、人物和机构。部分刊物摘要公开而全文需机构订阅。外部页面的可用性和在任状态应在引用前复核。源码包中的 data/atlas.json 可扩充条目，运行 build.py 可校验引用并重建网页。</p></div>'+
 '<div class="source-counts">'+cnt.map(([t,rows])=>'<span>'+esc(t)+' <b>'+rows.length+'</b></span>').join('')+'</div>'+
 '<div class="actionrow">'+button('download','','导出全部结构化数据','download','sub')+button('catalogue','','查阅资料目录','book','sub')+'</div>'+
 '<details class="credits"><summary>肖像出处与许可 · '+people.filter(p=>p.portrait).length+' 人</summary><p>仅使用具有公开许可或公有领域标识的图像，按原始文件的许可保留署名。网页仅调整头像的显示范围，原图见各条目。缺少可核实图片时使用人形图标。</p>'+people.filter(p=>p.portrait).map(p=>portraitInfo(p,true)).join('')+'</details>'
}
function getStory(){
 const [typ,id]=S.sheet.split(':')
 const lookup={p:[P,detailPerson],i:[I,detailSite],m:[M,detailWork],v:[V,detailVoice],r:[E,detailRelation],t:[T,readingDetail],u:[U,detailSource],c:[checksIndex,detailCheck]}
 if(typ==='essays')return essayPanel(true)
 if(typ==='about')return about()
 if(typ==='checks')return scrutiny()
 if(Object.hasOwn(lookup,typ)){
  const [set,fn]=lookup[typ]
  if(Object.hasOwn(set,id))return fn(set[id])
 }
 return '<h2>找不到该条目</h2><p>当前版本没有收录这个编号，可能来自不同版本的图谱。</p>'+button('close','','返回图谱')
}


// 52-review.js
// Corrections, version history and studies which directly test another claim.
icons.inspect='<circle cx="10.5" cy="10.5" r="7.75"/><path d="m16.5 16.5 5 5M7.5 10.6l2 2.2 4.5-5"/>'
const auditNames={none:'索引未见警示',unknown:'未能自动匹配',amendment:'更正、补充或版本更新',conflict:'版本记录冲突 · 暂不引用',concern:'需审慎引用',retracted:'撤稿或撤回',new:'有后续版本',notice:'出版公告'}
const audits=D.sources.filter(s=>s.audit), checks=(D.review?.cases||[]).slice().sort((a,b)=>Number(b.tag==='动手复算')-Number(a.tag==='动手复算')), checksIndex=index(checks)
const linkedCases=ids=>checks.filter(c=>c.sources.some(k=>ids.includes(k)))
const auditWarning=q=>q&&(q.discussion||['retracted','conflict','concern','amendment'].includes(q.status))
const alertSet=(ids)=>ids.map(k=>U[k]).filter(s=>auditWarning(s?.audit))
const checkFilter=m=>alertSet(m.sources).length||linkedCases(m.sources).length||m.sources.some(k=>U[k]?.audit?.status==='notice')
function noticeName(s){
 const a=s?.audit
 if(!a)return ''
 if(a.version&&['none','unknown','new'].includes(a.status))return a.version
 if(a.status==='amendment'&&a.notices?.length&&a.notices.every(n=>n.type==='new_version'))return a.review?.category||'期刊版本更新'
 if(a.status==='amendment'&&a.review?.category.startsWith('补充说明'))return a.review.category
 if(a.status==='amendment'&&s.type==='撤稿公告')return '撤稿公告本身有更正'
 if(a.status==='amendment'&&a.review&&a.notices?.some(n=>n.type==='补遗'))return '补遗 · '+a.review.category
 if(a.status==='amendment')return a.review?'更正 · '+a.review.category:'更正待细核'
 if(a.status==='notice')return s.type
 if(a.discussion&&['none','unknown','new'].includes(a.status))return '公开争议 · '+a.discussion.topic
 return auditNames[a.status]||'待核查'
}
function flagChips(ids){
 const alerts=alertSet(ids),cc=linkedCases(ids)
 const major=alerts.find(s=>['retracted','conflict','concern'].includes(s.audit.status))||alerts[0]
 return (major?button('u',major.id,noticeName(major)+(alerts.length>1?' 等 '+alerts.length+' 条':''),'','review-chip is-'+(major.audit.discussion?'discussion':major.audit.status)):'')+
 (cc.length?button('c',cc[0].id,cc[0].tag,'','review-chip case-chip'):'')
}
function checkPill(s){
 const a=s.audit
 if(!a)return ''
 const txt=a.status==='none'&&!a.discussion&&!a.version?'核查记录':noticeName(s)
 return '<div class="srccheck is-'+(a.discussion?'discussion':a.status)+'">'+button('u',s.id,txt,'inspect','link')+(a.review?'<p>'+esc(a.review.summary)+'</p>':'')+(a.discussion?'<p>'+esc(a.discussion.summary)+'</p>':'')+'</div>'
}
function cardCase(c){
 return '<button class="case-card" '+act('c',c.id)+'><span class="kicker">'+esc(c.tag)+'</span><strong>'+esc(c.title)+'</strong><span>'+esc(c.question)+'</span>'+icon('right',16)+'</button>'
}
function caseLinkList(ids){
 const matches=linkedCases(ids)
 return matches.length?'<div class="case-stack">'+matches.map(cardCase).join('')+'</div>':''
}
function auditRecord(s){
 const q=s.audit
 if(!q)return ''
 const sites={pubmed:'PubMed',crossref:'Crossref',watch:'Retraction Watch'}
 const checked=Object.entries(q.checks)
 let summary=q.review?.summary||({none:'本次在列出的索引中未查到撤稿、关注声明或更正信号。这个结果不能验证原始数据，也无法排除数据库漏收或未公开的问题。',unknown:'尚未把这份材料可靠地对应到可查的出版记录。请回到所列原文和历史档案核实。',amendment:'已找到更正或补充记录，尚未核清改动范围。引用具体数字和图表之前，请对照原文的当前版本与相应公告。',concern:'记录存在需要辨析的出版警示。请先阅读期刊的原始声明，留意后续处理。',retracted:'本条记录只能作为历史材料，用来说明结论如何改变。不能用这篇文章支持原来的研究主张。',new:'索引已把这个版本与后续记录关联。统计证据时，同一研究的不同版本只计一次。',notice:'这是一份出版公告。可据此追溯改动，不能将它算作一次独立验证。'})[q.status]
 if(q.version&&['none','unknown','new'].includes(q.status))summary='本条是替换旧文的修订版。请对照撤回公告确认具体的组织和图注，避免把同一项研究的两个版本当作独立的证据。'
 const items=q.notices||[], refLinks=q.review?.links||[]
 const publicRecord=q.discussion?'<div class="public-record"><h4>公开争议 · '+esc(q.discussion.topic)+'</h4><p>'+esc(q.discussion.summary)+'</p><div class="proof-links">'+q.discussion.sources.map(t=>button('u',t,U[t]?.title||t,'right','link reverse')).join('')+'</div></div>':''
 const notes=items.map(t=>{
  const caption=[t.type==='new_version'?'版本更新':t.type,t.type==='new_version'?t.doi:t.title||t.doi,t.when&&!t.title?.includes(t.when)?t.when:''].filter(Boolean).join(' · ')
  return '<li>'+(t.url?openUrl(t.url,esc(caption)+icon('ext',13)):esc(caption))+'<small>'+esc(t.via.join(' / '))+'</small>'+(t.related&&U[t.related]?button('u',t.related,'在图谱中对照','right','link reverse'):'')+'</li>'
 }).join('')
 return '<section class="audit-card is-'+q.status+'"><h3>'+icon('inspect',17)+'出版核查<span>'+esc(q.discussion?auditNames[q.status]:noticeName(s))+'</span></h3><p>'+(q.status==='amendment'&&s.type==='撤稿公告'?'本条是出版公告，以下更正针对公告本身。':'')+esc(summary)+'</p>'+publicRecord+
 (s.type==='预印本'&&q.status!=='new'?'<p>所列版本是预印本。引用前请核对是否已有期刊版本及实质性修改。</p>':'')+
 (refLinks.length?'<div class="proof-links">'+refLinks.map((x,i)=>openUrl(x,(q.status==='conflict'?['新版页首','撤回公告','Crossmark','Crossref 接口'][i]||'版本说明':q.status==='retracted'?(x.endsWith('00546-x')?'查看新版提示':'查看撤回记录'):x.includes('ncbi.nlm.nih.gov/clinvar')?'数据库说明':x.includes('pubmed.ncbi.nlm.nih.gov')?'公告题录':'查阅更正资料')+(refLinks.length>1&&q.status!=='conflict'&&s.id!=='sccold'?' '+(i+1):'')+icon('ext',13))).join('')+'</div>':'')+
 (notes?'<ul class="notice-lines">'+notes+'</ul>':'')+
 (q.comments&&s.pmid?'<p class="tiny">'+openUrl('https://pubmed.ncbi.nlm.nih.gov/'+s.pmid+'/#comment-in','PubMed 关联评论 '+q.comments+' 条 '+icon('ext',13))+'。评论可以是补充、讨论或质疑。</p>':'')+
 (checked.length?'<div class="checked">'+checked.map(([site,dt])=>'<span>'+esc(sites[site]||site)+' · '+esc(dt)+'</span>').join('')+'</div>':'')+
 '<div class="proof-links">'+button('checks','','核查范围与案例','right','link reverse')+(s.doi?openUrl('https://api.crossref.org/works/'+encodeURIComponent(s.doi),'Crossref 元数据'+icon('ext',13)):'')+(s.pmid?openUrl('https://pubmed.ncbi.nlm.nih.gov/'+s.pmid+'/','PubMed 记录'+icon('ext',13)):'')+'</div></section>'
}
function detailCheck(c){
 return readerHeader('证据核查 · '+c.tag,c.title,'<p class="lede">'+esc(c.question)+'</p>')+
 '<div class="proof-steps">'+c.steps.map((o,i)=>'<article><span class="kicker">'+esc(o.date)+'</span><h3>'+esc(o.title)+'</h3><p>'+esc(o.text)+'</p>'+
 (o.milestone?compactMilestone(M[o.milestone]):'')+recomputePanel(c.id,i)+sources(o.sources,'查证材料')+'</article>').join('')+'</div>'+
 '<div class="insight"><span class="kicker">编者判断</span><p>'+esc(c.conclusion)+'</p></div>'+
 (c.people?.length?anchored('researchers','相关研究者')+pList(c.people,32):'')+
 '<div class="actionrow">'+button('checks','',(S.checkq||S.checkset)?'返回核查目录':'全部核查案例','inspect','sub')+caseForward(c)+'</div>'
}
function scrutiny(){
 const by=k=>audits.filter(s=>s.audit.status===k).sort((a,b)=>b.date.localeCompare(a.date))
 const rec=by('amendment'),manual=rec.filter(s=>s.audit.review),pending=rec.filter(s=>!s.audit.review),serious=[...by('conflict'),...by('concern'),...by('retracted')]
 const versions=manual.filter(s=>s.audit.notices?.length&&s.audit.notices.every(n=>n.type==='new_version'))
 const indexed=audits.filter(s=>Object.keys(s.audit.checks).length)
 const per=k=>indexed.filter(s=>s.audit.checks[k]).length
 const group=(title,xs,wide=false)=>xs.length?'<details class="review-list" '+(wide?' open':'')+'><summary>'+esc(title)+(title.startsWith('优先核对')?'':' · '+xs.length)+icon('down',15)+'</summary>'+xs.map(s=>'<button '+act('u',s.id)+'><small>'+esc([s.date.slice(0,4),s.journal,noticeName(s)].filter(Boolean).join(' · '))+'</small><span>'+esc(s.title)+'</span>'+icon('right',15)+'</button>').join('')+'</details>':''
 return readerHeader('证据核查 · '+dateLabel(D.review.updated),'论文发表之后，结论还站得住吗？','<p class="lede">把期刊公告和结论本身分开读。撤稿要看理由，更正要看它改动了哪一步。复现不一致，还要比较两次研究实际问了什么。</p>')+
 (serious.length?'<div class="urgent-warnings">'+group('优先核对 · '+[by('retracted').length?by('retracted').length+' 条撤回或撤稿':'',by('conflict').length?by('conflict').length+' 条版本冲突':'',by('concern').length?by('concern').length+' 条关注声明':''].filter(Boolean).join('，'),serious)+'</div>':'')+
 (checks.length?caseFinder():'')+
 anchored('coverage','本版查到了哪一步')+
 '<div class="audit-counts"><div><b>'+totalText(indexed.length)+'</b>有索引核查记录</div><div><b>'+rec.length+'</b>有更正、补充或更新</div><div><b>'+manual.length+'</b>已核读公告或版本</div></div>'+
 '<div class="about-prose"><p>按图谱中的来源条目计算，同一论文的不同版本可能各有一条。核查包含正式论文、预印本、综述和部分有出版编号的其他材料。共核对 PubMed '+per('pubmed')+' 条、Crossref '+per('crossref')+' 条、Retraction Watch '+per('watch')+' 条，三者相互重叠。</p>'+
 '<p>对照 PMID、DOI 和期刊记录，检查撤稿、关注声明、勘误与新版。来源下的核查记录列出具体日期。Retraction Watch 对撤稿覆盖较好，对更正与关注声明的收录有限。旧文、预印本及刚上线的文章可能缺少索引。有勘误不能推断研究者造假，未见警示也不能证明材料真实。调查报道和团队回应单列，只有期刊正式发布的关注声明才按出版警示处理。</p>'+
 '<p>案例追踪了部分具体主张的验证和分歧。其余记录主要核对公开题录及公告，未系统复算原始数据、鉴定图片或审查实验记录。遇到期刊页面与索引相互矛盾且不能消解时，标注版本记录冲突并暂停使用该条证据。个别期刊全文受限，未核清改动的论文另列。页面是整理时的快照，引用前请查看出版商最新记录。</p></div>'+
 group('报道与团队回应，另行核查',audits.filter(s=>s.audit.discussion))+group('已读更正与补充',manual.filter(s=>!versions.includes(s)))+group('期刊保留了不同版本',versions)+group('查到公告，影响待核清',pending)+group('找到后续版本',by('new'))+group('出版公告原件',audits.filter(s=>s.audit.status==='notice'||s.type.endsWith('公告')))+group('缺少可核对的索引记录',by('unknown'))+
 anchored('policy','核查依据')+'<div class="policy-links">'+D.review.methods.map(m=>openUrl(m.url,esc(m.name)+icon('ext',13))).join('')+'</div>'+
 '<div class="actionrow">'+button('proof-time','','在时间轴读相关记录','calendar','sub')+button('catalogue','','检索全部来源','book','sub')+'</div>'
}


// 52-topics.js
// Full text is indexed once, including paper metadata and the linked lab profiles.
const checkGroupsFor=c=>[
 ...((D.review?.comparisons?.[c.id]||['pea-count','birth-order','tpb-credit'].includes(c.id))?['可交互复算']:[]),
 ...(c.topics||[])
]
const checkClasses=Object.fromEntries(checks.map(c=>[c.id,checkGroupsFor(c)]))
const checkGroups=['',...uniq(['可交互复算',...checks.flatMap(c=>checkClasses[c.id])])]
const checkWords=Object.fromEntries(checks.map(c=>[c.id,hay('证据核查',c.tag,c.title,c.question,c.conclusion,
 checkClasses[c.id],c.steps.map(k=>[k.text,k.title,k.date,k.milestone?M[k.milestone]?.title:'']),
 c.people.map(pid=>[P[pid].name,P[pid].aliases,P[pid].zh,P[pid].unit]),sourceWords(c.sources),
 c.sources.map(id=>[U[id]?.audit?.discussion?.topic,U[id]?.audit?.status==='retracted'?'撤稿 撤回':''])
)]))
function filterResult(){
 const contains=checks.filter(c=>!S.checkq||matches(checkWords[c.id],S.checkq))
 const active=checkGroups.includes(S.checkset)?S.checkset:''
 const by=g=>g?contains.filter(c=>checkClasses[c.id].includes(g)):contains
 return {active,rows:by(active),by}
}
function caseForward(c){
 const {rows}=filterResult(),i=rows.indexOf(c)
 if(rows.length<2||i===-1)return ''
 return button('c',rows[(i+1)%rows.length].id,(S.checkq||S.checkset)?'阅读下一条匹配案例':'继续读下一例','right','sub reverse')
}
function finderGroup(){
 const {active,by}=filterResult()
 return checkGroups.map(k=>'<button type="button" '+act('check-group',k)+' aria-pressed="'+(active===k)+'">'+esc(k||'全部')+' <span>'+by(k).length+'</span></button>').join('')
}
function finderCards(){
 const {rows}=filterResult()
 return (rows.length?'<div class="case-stack">'+rows.map(cardCase).join('')+'</div>':'<div class="empty-check">没有匹配的案例。可以减少关键词，或'+button('check-reset','','清除筛选','','link')+'。</div>')
}
function caseFinder(){
 return '<section class="case-search" aria-label="检索核查案例"><div class="case-find-title"><h3>核查案例</h3>'+
 '<span id="case-summary" role="status">'+filterResult().rows.length+' 条</span>'+button('check-reset','','清除筛选','reset','link')+'</div>'+
 '<label class="case-field">'+icon('search',17)+'<input type="search" maxlength="100" aria-label="检索核查案例" id="case-find" autocomplete="off" value="'+esc(S.checkq)+'" placeholder="搜案例、研究者、论文或 DOI"></label>'+
 '<div class="check-groups" role="group" aria-label="核查主题">'+finderGroup()+'</div>'+
 '<div id="check-results">'+finderCards()+'</div></section>'
}
function filterChecks(patch,trigger){
 if(!$('#case-find'))return
 go(patch,{replace:true,silent:true,keep:true})
 if($('#case-find').value!==S.checkq)$('#case-find').value=S.checkq
 $('.check-groups').innerHTML=finderGroup()
 $('#check-results').innerHTML=finderCards()
 $('#case-summary').textContent=filterResult().rows.length+' 条'
 if(trigger?.dataset.act==='check-group')$('.check-groups [aria-pressed=true]')?.focus({preventScroll:true})
 if(trigger?.dataset.act==='check-reset')$('#case-find').focus({preventScroll:true})
}


// 52-versions.js
// Resolve only explicit identifiers and index links. Similar titles alone are insufficient.
const workIds=s=>[s.doi&&'doi:'+s.doi.toLowerCase(),s.pmid&&'pmid:'+s.pmid].filter(Boolean)
const samePublication=new Map(),preprintFor=new Map()
for(const s of D.sources){
 for(const key of workIds(s)){
  if(!samePublication.has(key))samePublication.set(key,new Set())
  samePublication.get(key).add(s.id)
 }
 if(s.type!=='预印本')continue
 for(const t of s.audit?.notices||[]){
  if(t.type!=='新版'||!U[t.related]||U[t.related].type==='预印本')continue
  if(!preprintFor.has(t.related))preprintFor.set(t.related,new Set())
  preprintFor.get(t.related).add(s.id)
 }
}
function versionFamily(s){
 const group=uniq(workIds(s).flatMap(k=>[...samePublication.get(k)]))
 const earlier=uniq([s.id,...group].flatMap(k=>[...(preprintFor.get(k)||[])]))
 const other=group.filter(id=>id!==s.id)
 if(!earlier.length&&!other.length)return ''
 const row=(id,kind)=>'<button type="button" class="version-entry '+kind+'" '+act('u',id)+'><span>'+esc(U[id].type)+' · '+esc(U[id].online||U[id].date)+'</span><strong>'+esc(U[id].title)+'</strong>'+icon('right',15)+'</button>'
 return '<section class="version-set"><h3>同一研究的资料</h3><p class="note">以下资料有相同的论文标识，或由出版索引明确关联。不同版本和原文图表不重复计作独立验证。</p>'+
 earlier.map(k=>row(k,'from-preprint')).join('')+other.map(k=>row(k,'same-record')).join('')+'</section>'
}


// 54-cf.js
// Two different published samples. Keep the group denominators separate.
function copyRows(d,q,head){
 const n=q.n,grp=[q.both,q.one,q.zero]
 const pairs=grp.map((m,i)=>Array.from({length:m},()=>'<span class="cf-pair '+(i<2?'cf-present':'')+'"><i class="'+(i<2?'cf-dot-on':'')+'"></i><i class="'+(i===0?'cf-dot-on':'')+'"></i></span>').join('')).join('')
 const row=(label,k,m)=>'<div><span>'+label+'</span><span>'+k+' / '+m+'</span><b>'+phPct(k/m)+'</b></div>'
 return head+'<div class="cf-counts" data-choice="'+q.key+'" aria-live="polite"><div class="ph-sub">'+esc(q.label)+' · '+n+' 人</div>'+
 '<div class="cf-key"><span><i></i>一份 F508del</span><span>每个框代表一人</span></div><div class="cf-pairs" aria-hidden="true">'+pairs+'</div>'+
 '<div class="cf-caption">'+grp.map((m,i)=>'<span>'+['两份','一份','零份'][i]+' <b>'+m+'</b> 人</span>').join('')+'</div>'+
 '<div class="cf-tally">'+row('至少有一份的人',q.positive,n)+row('带缺失的拷贝',q.alleles,2*n)+'</div>'+
 '<p class="r-note">按人，'+q.both+' + '+q.one+' = '+q.positive+'。按拷贝，2 × '+q.both+' + '+q.one+' = '+q.alleles+'，分母也变成 '+(2*n)+'。'+(q.key==='PS'?'这一组没有人带两份，两个分子相同，比例正好相差一倍。':'即使只有这一种变异，问法不同，答案也会变。')+'</p>'+
 '<details><summary>怎样从表 4 读出这些数？</summary><p>只取 Observed 一列。先区分胰腺外分泌不足和功能尚存，再看每个基因型里有几份 ΔF508（现称 F508del）。原表的 S 和 M 是对其他变异的分组假设。功能尚存组无法分开的两个类别，都没有这项缺失，可以合计。</p><p>格子按份数重排，不代表真实个体顺序。源码包的 tools/check_cftr.py 同时复核两张表。</p></details></div>'
}
function exactRows(d,q,head){
 const [a,b,c,e]=d.matrix
 const sci=x=>{const [v,k]=x.toExponential(2).split('e');return v+' × 10<sup>'+k.replace('-','−')+'</sup>'}
 const t=q.key==='pearson'?'不作连续性校正，χ² = '+q.stat.toFixed(3)+'，取 1 个自由度。':q.key==='lrt'?'似然比统计量为 '+q.stat.toFixed(3)+'，也按 1 个自由度换算。':'固定行列合计，按概率不大于观察表的规则求双侧和。'
 const explain={pearson:'统计量四舍五入后就是原文的 207。由卡方分布换出的 P 值和原文的上限相差约 11 个数量级。两者都极小。',fisher:'若只看疾病相关一侧，单侧 P 约为 '+sci(d.groups.find(x=>x.key==='fisher').oneSided)+'。与印刷界限接近，仍略大。把单侧结果的常用对数四舍五入到一位小数是 −57.5，不能由此反推作者使用了这种算法。',lrt:'这个 P 值符合原文的小于号，统计量却不是 207。不能只挑符合其中一半的算法当成当时的计算过程。'}
 return head+'<div class="cf-prob" data-choice="'+q.key+'" aria-live="polite"><div class="ph-sub">原刊表 2 · 每格的单位为一份染色体</div>'+
 '<table><thead><tr><th>F508del</th><th>疾病相关</th><th>对照</th></tr></thead><tbody><tr><th>有</th><td>'+a+'</td><td>'+c+'</td></tr><tr><th>无</th><td>'+b+'</td><td>'+e+'</td></tr><tr><th>合计</th><td>'+(a+b)+'</td><td>'+(c+e)+'</td></tr></tbody></table>'+
 '<div class="cf-stat"><div><span>'+esc(q.label)+'</span><b>P ≈ '+sci(q.p)+'</b></div><div><span>原文换成科学记数法</span><b>P &lt; '+sci(d.printedUpper)+'</b></div></div>'+
 '<p class="r-note">'+t+explain[q.key]+'</p><details><summary>复算能说明什么？</summary><p>原文印为 P &lt; 10<sup>−57.5</sup>。以上科学记数法均保留三位有效数字。Pearson 法比较观察与期望计数，似然比法比较拟合优度，二者都用渐近分布近似。Fisher 法则直接枚举边际合计相同的表。极端尾部的近似误差可能很大。</p><p>这里重算发表数字，仍沿用原表的统计单位，未重建亲属关系、收案过程及多重检验。不能把这些概率当作假说为假的概率。源码包中的 tools/check_cftr.py 可由四格计数重算，另以 SciPy 核对。</p></details></div>'
}


// 54-cnv.js
// Supplementary Table 1. Each row is an array region, not a separate person.
function cnvRows(d,q,head){
 const all=q.key==='all',cut=Math.floor(q.n/10)+1
 const data=d.changed.map(row=>({...row,count:row.controls+(all?row.other:0)}))
 const active=data.filter(r=>r.count>=cut)
 const sel=data.find(x=>x.band===S.band)||data[0]
 const matrix=data.map(x=>{
  const yes=x.count>=cut
  return '<tr class="'+(yes?'in-sample':'out-sample')+(x===sel?' current-band':'')+'"><th scope="row">'+'<button type="button" class="cnv-pick" '+act('cnv-pick',x.band)+' aria-pressed="'+(x===sel)+'">'+esc(x.band.replace('-','–'))+' <small>p.'+x.page+'</small></button>'+'</th><td>'+x.count+' / '+q.n+'</td><td>'+phPct(x.count/q.n)+'</td><td>'+(yes?'计入':'—')+'</td></tr>'
 }).join('')
 const [a,b,c,e,total]=d.counts
 return head+'<div class="cnv-table" data-choice="'+esc(q.key)+'" aria-live="polite">'+
  '<div class="ph-sub">'+esc(q.label)+' · '+q.n+' 人中至少 '+cut+' 人出现增减</div>'+
  '<div class="cnv-stat"><span>见过增减 <b>'+q.seen+'</b> 处</span><span>超过 10% <b>'+q.k+'</b> 处</span></div>'+
  '<div class="cnv-key"><span>两组都计入 '+d.shared+'</span><span>仅本组 '+active.length+'</span><span>仅另一组 '+(data.length-active.length)+'</span></div>'+
  '<div class="cnv-marks" aria-hidden="true">'+Array.from({length:d.shared},()=>'<i></i>').join('')+data.map(x=>'<i class="'+(x.count>=cut?'active':'')+'"></i>').join('')+'</div>'+
  '<p class="r-note">每格为一个探测区域。前 '+d.shared+' 格一直在名单里。下表按染色体顺序列出最后 '+data.length+' 格，浅色底标出这次计入的区域。点区域名对照两种比例。</p>'+
  '<table><thead><tr><th>区域与页码</th><th>有增减</th><th>比例</th><th>结果</th></tr></thead><tbody>'+matrix+'</tbody></table>'+
  '<div class="cnv-focus"><strong>'+esc(sel.band)+'</strong> 在 39 位健康对照中有 '+sel.controls+' 人出现变化，另 16 人中有 '+sel.other+' 人。'+
 '<div><span'+(all?'':' class="picked"')+'>'+sel.controls+' / 39 = '+phPct(sel.controls/39)+'</span><span'+(all?' class="picked"':'')+'>'+(sel.controls+sel.other)+' / 55 = '+phPct((sel.controls+sel.other)/55)+'</span></div></div>'+
  '<details><summary>核对全部 '+d.rows+' 行的计数</summary><p>对照组记录增加 '+a+' 次、减少 '+b+' 次。其余 16 人增加 '+c+' 次、减少 '+e+' 次。共 '+total+' 次，除以 55 得人均 '+(total/55).toFixed(1)+' 次，与原文吻合。按行看，'+d.single+' 处仅出现一次，'+d.recurrent+' 处至少出现两次。同一人可贡献多处。</p>'+
  '<p>计数来自补充表 1 的两组增减列和总计列。编者用两种 PDF 解析工具分别核对了全部 '+totalText(d.rows*5)+' 格，并检查每行的分组之和。对照组的百分比沿用全表区域，只改计数范围。表中是探测区域的统计，不能还原个体基因型或判断致病性。源码包中的 tools/check_cnv.py 可从期刊补表复算。</p></details></div>'
}
function chooseCNV(id,el){
 const p=el.closest('.recalc')
 if(!p||!D.review.comparisons[p.dataset.calc]?.changed?.some(x=>x.band===id))return
 const top=el.getBoundingClientRect().top
 go({band:id},{keep:true,replace:true,silent:true})
 p.innerHTML=compareNumbers(p.dataset.calc)
 const active=$('.cnv-pick[aria-pressed=true]',p)
 active?.focus({preventScroll:true})
 if(active)p.closest('.sheet-body').scrollTop+=active.getBoundingClientRect().top-top
}


// 54-cohorts.js
// Rebuild the two article updates and the alternative header readings from structured data.
function recountRows(d,q,head){
 const fmt=x=>x.toLocaleString('en-US'), n=q.increments.reduce((s,r)=>s+r[2],0), k=q.increments.reduce((s,r)=>s+r[1],0)
 return head+'<div class="new-count" data-choice="'+esc(q.key)+'" aria-live="polite" aria-atomic="true">'+
  '<div class="ph-sub">'+esc(q.label)+'</div><table><thead><tr><th>资料来源</th><th>病例</th><th>分析人数</th></tr></thead><tbody>'+
  q.increments.map(([title,v,w],i)=>'<tr><th scope="row">'+esc(title)+'</th><td>'+(i?'＋':'')+fmt(v)+'</td><td>'+(i&&w?'＋':'')+(w?fmt(w):'不增加')+'</td></tr>').join('')+
  '</tbody><tfoot><tr><th scope="row">合计</th><td>'+fmt(k)+'</td><td>'+fmt(n)+'</td></tr></tfoot></table>'+
  '<p>这一版的检出比例　<b>'+fmt(k)+' ÷ '+fmt(n)+' = '+(100*k/n).toFixed(1)+'%</b></p>'+
  '<p class="r-note">'+esc(q.note)+'</p></div>'
}
function axisRows(d,q,head){
 const table=d.tables[q.ref],a=table.all.counts,s=table.complete, stages=['囊胚','早期停滞'],state=['未见','检出'],printed=q.printed,
  title='推测与'+table.name+'有关的整条常染色体异常',ls=printed?state:stages,ts=printed?stages:state
 const total=[a[0][0]+a[1][0],a[0][1]+a[1][1]],rows=a.map(r=>r[0]+r[1])
 const number=(v,on)=>'<td'+(on?' class="axis-picked"':'')+'>'+v+'</td>'
 const mult=m=>(m[0][0]*m[1][1]/(m[1][0]*m[0][1])).toFixed(2)
 const note=printed?'若照表头按列数，得到 '+total[0]+' 和 '+total[1]+' 枚。与正文的 612 和 297 不符。':'按行数，囊胚组 '+a[0][1]+' / '+rows[0]+'（'+(a[0][1]*100/rows[0]).toFixed(1)+'%），停滞组 '+a[1][1]+' / '+rows[1]+'（'+(a[1][1]*100/rows[1]).toFixed(1)+'%）。'
 const sample=(label,v)=>'<tr><th scope="row">'+label+'</th><td>'+v.conditional.toFixed(2)+'</td><td>'+mult(v.counts)+'</td><td>'+v.bootstrap.map(x=>x.toFixed(2)).join('–')+'</td></tr>'
 return head+'<div class="axis-box '+(printed?'paper':'recounted')+'" data-choice="'+esc(q.key)+'" aria-live="polite" aria-atomic="true">'+
 '<div class="ph-sub">'+esc(title)+'</div><table><caption>'+esc(q.label)+'</caption><thead><tr><th scope="col">'+(printed?'异常':'阶段')+'</th>'+ts.map(t=>'<th scope="col">'+t+'</th>').join('')+'<th scope="col">合计</th></tr></thead>'+
 '<tbody>'+a.map((m,i)=>'<tr><th scope="row">'+ls[i]+'</th><td>'+m[0]+'</td><td>'+m[1]+'</td>'+number(rows[i],!printed)+'</tr>').join('')+
 '</tbody><tfoot><tr><th scope="row">合计</th>'+total.map(n=>number(n,printed)).join('')+'<td>'+rows.reduce((a,b)=>a+b,0)+'</td></tr></tfoot></table>'+
 '<p class="axis-pick">'+esc(note)+'</p><p>条件比值比 <b>'+table.all.conditional.toFixed(2)+'</b>　交叉乘积比 <b>'+mult(a)+'</b></p>'+
 '<div class="axis-eq">('+a[0][0]+' × '+a[1][1]+') ÷ ('+a[0][1]+' × '+a[1][0]+') = '+mult(a)+'</div>'+
 '<details><summary>只看 85 个完整周期，结果还一样吗？</summary>'+
 '<p>这里统一按代码的方向读。完整周期中，囊胚组有 '+s.counts[0][1]+' / 317，早期停滞组有 '+s.counts[1][1]+' / 206。两组分母共 523 枚。</p>'+
 '<table><thead><tr><th>周期</th><th>条件估计</th><th>乘积比</th><th>95% 区间</th></tr></thead><tbody>'+
 sample('165',table.all)+sample('85',s)+'</tbody></table>'+
 '<p class="r-note">编者复算。末列为交叉乘积比的重抽样百分位区间。每次按患者抽取，保留同一个人贡献的所有入选样本，重复 10,000 次。两行分别有 125 和 76 名患者。条件估计对应原文采用的算法。</p>'+
 '<p class="r-note">两张表的周期编号、年龄、每个周期的受检数和患者分组都能核对。患者代号在两表间仅有 72 个周期相同，故按周期编号关联，重抽样只用受检表内的分组。原文没有给出这些重抽样区间。源码见 tools/check_cohorts.py。</p></details></div>'
}


// 54-fraction.js
// Count what entered the denominator. Values come from data/atlas.json.
function fractionRows(d,q,head){
 const ratio=100*q.k/q.n, fmt=x=>x.toLocaleString('en-US')
 const cell=(label,value)=>'<div><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>'
 return head+'<div class="dx-recorded frac" data-choice="'+esc(q.key)+'" aria-live="polite" aria-atomic="true">'+
 '<div class="ph-sub">'+esc(q.label)+'</div><div class="dx-data">'+cell(q.a,fmt(q.k))+'<div class="dx-op">÷</div>'+cell(q.b,fmt(q.n))+'<div class="dx-op">=</div>'+cell('占比',ratio.toFixed(1)+'%')+'</div>'+
 '<div class="dx-strip" aria-hidden="true"><i style="width:'+ratio.toFixed(5)+'%"></i></div>'+
 '<p>'+esc(q.rest)+'　<b>'+fmt(q.n-q.k)+' '+esc(q.unit)+' · '+(100-ratio).toFixed(1)+'%</b></p>'+
 '<p class="r-note">'+esc(q.note)+'</p><small>'+esc(d.foot)+'</small></div>'
}


// 54-intervals.js
function intervalRows(d,q,head){
 const track=(row,i)=>{
  const [name,a,b]=row
  return '<div class="iv-row"><b>'+esc(name)+'</b><div class="iv-line">'+d.axis.map((_,j)=>'<i style="left:'+(j*50)+'%"></i>').join('')+
   '<span class="'+(i?'iv-to':'iv-from')+(!i&&a===b?' iv-point':'')+(q.key==='later'&&i?' iv-dash':'')+'" style="left:'+a*50+'%;width:'+(b-a)*50+'%"></span></div></div>'
 }
 return head+'<div class="iv-plot" data-choice="'+esc(q.key)+'"><p>'+esc(q.label)+'</p>'+
 '<div class="iv-chart"><div class="iv-row iv-header"><b>观察时间</b><div>'+d.axis.map(t=>'<small>'+esc(t)+'</small>').join('')+'</div></div>'+q.tracks.map(track).join('')+'</div>'+
 '<div class="r-result" role="status"><strong>'+esc(q.finding)+'</strong><p>'+esc(q.note)+'</p></div></div>'
}
function readoutRows(d,q,head){
 const label=['—','下降','未显著','未显著']
 return head+'<div class="ht-result" data-choice="'+esc(q.key)+'"><table><thead><tr><th scope="col">指标</th>'+d.groups.map((g,i)=>'<th scope="col" class="'+(q.index===i?'ht-now':'')+'">'+esc(g.short)+'</th>').join('')+'</tr></thead><tbody>'+
 d.measures.map(([name,...counts])=>'<tr><th scope="row">'+esc(name)+'</th>'+counts.map((x,i)=>'<td class="ht-'+x+(q.index===i?' ht-now':'')+'">'+label[x]+'</td>').join('')+'</tr>').join('')+
 '</tbody></table><p class="r-note">“下降”指报告显著降低，“未显著”在蛋白一栏指未见显著降低，在临床量表一栏指未见显著获益。横线表示此处没有摘录该时点的结论。</p>'+
 '<div class="r-result" role="status"><small>'+esc(q.label)+' · 第 '+esc(q.slide)+' 页</small><strong>'+esc(q.finding)+'</strong><p>'+esc(q.note)+'</p></div></div>'
}


// 54-ledger.js
// Supplementary tables, not raw sequencing data. See tools/check_rna_counts.py.
function ledgerRows(d,choice,head){
 const a=d.audit,[rna,dna]=a.sides.map(q=>q[choice.key]),num=n=>n==null?'未列':n.toLocaleString('en-US')
 const before=choice.key==='figure'
 const row=(label,r,s,cls='')=>'<tr class="'+cls+'"><th scope="row">'+esc(label)+'</th><td>'+num(r)+'</td><td>'+num(s)+'</td></tr>'
 const title=before?'图 1 源表':choice.key==='revised'?'补充表 3':'清单按编号对合并'
 const totals=row('不同编号',rna.ids,dna.ids)+row('汇总表行数',rna.rows,dna.rows)+row('计数相加',rna.total,dna.total,before?'lr-warn':'lr-ok')
 const ids=a.ids.map((id,i)=>row(id,rna.counts[i],dna.counts[i],i===2?'lr-mark':'')).join('')
 const times=a.sides[0].listed.ids+a.sides[1].listed.ids
 const footer=before?'单独的源文件不能代替修订表。':choice.key==='revised'?num(times)+' 条分项计数均吻合。':num(a.rows)+' 行减去 '+num(a.twice)+' 次重复的编号组合。'
 const refs=a.files.map((f,i)=>'<p><a class="lr-file" href="'+esc(f.url)+'" target="_blank" rel="noopener noreferrer">'+['补充表 2 · 逐行清单','补充表 3 · 修订汇总','图 1 · 源数据'][i]+' ↗</a><code>'+esc(f.sha256)+'</code></p>').join('')
 return head+'<div class="lr-sheet" aria-live="polite"><p>'+esc(choice.label)+'</p>'+
 '<table><thead><tr><th scope="col">'+title+'</th><th scope="col">RNA 一侧</th><th scope="col">DNA 一侧</th></tr></thead><tbody>'+totals+
 '<tr><th class="lr-sub" colspan="3">三个例子各自对应的次数</th></tr>'+ids+'</tbody></table>'+
 '<p class="r-note">“未列”表示该表在这一侧没有列出这个编号。不能由此断定它在生物体内没有互作。</p>'+
 '<p><b>'+footer+'</b> '+esc(choice.text)+'</p></div>'+
 '<details><summary>为什么 17 组记录不能直接删掉？</summary><p>例如，补充表 2 的 Protein-coding RNAs 工作表第 1055 和 1056 行，编号都是 AT1G23310 与 AT3G41768，但 K、L 两列的数值不同。17 个出现两次的组合都涉及 DNA 一侧的 AT3G41768。清单本身没有解释应如何合并这些行。</p><p>读图时先想好是数记录，还是问一个 DNA 位点遇到了多少种不同的 RNA 编号。前者复现论文的汇总口径，后者只作敏感性分析。这里没有重跑原始测序分析。</p></details>'+
 '<details><summary>文件出处与复算方法</summary><p>以 2026 年 12 月 29 日下载的文件为准。清单四张表分别有 '+a.sheets.map(num).join('、')+' 条记录。按 B、F 列原编号分别汇总，再与补充表 3 的两张表逐项比较。每个表独立统计，不能把 RNA 与 DNA 两侧的次数再相加。</p><p>源码中的 tools/check_rna_counts.py 可再次核对。下列为工作簿直链和 SHA-256 文件指纹。若文件后来有更新，指纹和结果都可能改变。</p>'+refs+'</details>'
}


// 54-mam.js
function mamRows(d,q,head){
 const [v,w]=d.ratios,t=q.weight9,s=1-t,k=v*t+w*s
 const pct=x=>(x*100).toFixed(x===1||x===0||x===.5?0:1)+'%'
 const portion=(who,y,x)=>'<div class="mam-part'+(x===0?' quiet':'')+'"><div><strong>'+who+'</strong><span>'+y.toFixed(2)+' 倍</span></div><div class="mam-track"><i style="width:'+(x*100)+'%"></i></div><b>'+pct(x)+'</b></div>'
 return head+'<div class="mam-box" data-choice="'+esc(q.key)+'" aria-live="polite" aria-atomic="true">'+
 '<div class="ph-sub">'+esc(q.label)+'</div>'+
 '<div class="mam-tot"><strong>'+k.toFixed(2)+' 倍</strong><span>图 5a · '+(s*t?'编者汇总':'单人相对同组对照均值')+'</span></div>'+
 '<div class="mam-sub">两组在本次计算中的权重</div>'+portion('P9',v,t)+portion('P10',w,s)+
 '<p class="r-note">'+esc(q.note)+'</p>'+
 '<details><summary>结果为什么可以不同？</summary><p>每位供者各有两名匹配对照，P10 那一组的对照均值较大。先合并两组的数值再相除，相当于用各组对照均值在两组之和中的占比作为权重，P10 约占 72.5%。若先算出两人的相对倍数，再对两人取平均，每人只占 50%。</p>'+
 '<p>计算使用工作簿中未四舍五入的数值。图 5a 的第 28 行，B 至 D 列是 P10 组，E 至 G 列是 P9 组。两组各自的第一格是阴性供者，余下两格是对照。见源码 tools/check_mam.py。</p></details></div>'
}


// 54-phase.js
// Counts are from the published workbook. No case labels or predicted scores are imputed.
function phMetrics(tn,fn,fp,tp){
 return [tp/(tp+fp),tp/(tp+fn),2*tp/(2*tp+fp+fn),(tp+tn)/(tp+tn+fp+fn)]
}
const phPct=n=>Number.isFinite(n)?(100*n).toFixed(1)+'%':'—'
const phInt=n=>n.toLocaleString('en-US')
function phaseRows(d,q,head){
 const a=d.audit,mean=q.key==='mean',pool=mean?a.all:a[q.key], [tn,fn,fp,tp]=pool.counts,total=tn+fn+fp+tp
 const labels=['查准率','召回率','F1','准确率'],headings=items=>'<thead><tr>'+items.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead>'
 const detail='<details><summary>九轮留出测试的原计数</summary><table class="ph-mini">'+headings(['供者','判对<br>非目标','漏检','误报','判对<br>目标'])+'<tbody>'+
 a.rows.map((r,j)=>'<tr><th scope="row">'+(j<6?'显症 '+(j+1):j<8?'症前 '+(j-5):'对照')+'</th>'+r.map(n=>'<td>'+phInt(n)+'</td>').join('')+'</tr>').join('')+
 '</tbody></table><p>每行代表一位独立留出的供者，按附表 S3 顺序列出。目标组为实测 CAG 至少重复 150 次的纹状体投射神经元。前两列计入预测非目标，后两列计入预测目标。破折号表示分母为零。</p><p>复算脚本见源码包 tools/check_phase.py。可选用原始附表校验版本与逐行计数。</p></details>'
 const top=head+'<div class="ph-report" data-choice="'+q.key+'" aria-live="polite"><div class="ph-sub">'+esc(q.label)+'</div>'
 if(mean){
  return top+'<table class="ph-mat">'+headings(['指标','表 S3 均值','复算均值','复算人数'])+'<tbody>'+labels.map((t,j)=>'<tr><th scope="row">'+t+'</th><td>'+phPct(a.published[j])+'</td><td class="ph-hit">'+phPct(pool.mean[j])+'</td><td>'+pool.denominators[j]+' / 9</td></tr>').join('')+
  '</tbody></table><p class="r-note">对照供者没有目标，也没有报出目标。查准率是 0 ÷ 0，S3 记为 1，另有一人的这一项空缺。复算只平均 7 个有定义的比值。召回率跳过无目标的对照。</p><p class="r-note">其中一位症前供者的 7 个目标全被漏掉。按 2 × 判对目标数 ÷（实有目标数 + 报出数）算 F1，结果为 0，表里则是缺值。原表均值保留了原来的规则和三位小数取舍。</p>'+detail+'</div>'
 }
 const bars=[['报出的有多少是对的','查准率',tp,tp+fp],['实际目标找回了多少','召回率',tp,tp+fn],['全部细胞判对了多少','准确率',tp+tn,total]]
 const base=100*(tn+fp)/total
 return top+'<table class="ph-mat">'+headings(['实测分组','判为非目标','判为目标','合计'])+
 '<tbody><tr><th scope="row">非目标</th><td class="ph-hit">'+phInt(tn)+'</td><td>'+phInt(fp)+'<small>误报</small></td><td>'+phInt(tn+fp)+'</td></tr><tr><th scope="row">目标</th><td class="ph-miss">'+phInt(fn)+'<small>漏检</small></td><td class="ph-hit">'+phInt(tp)+'</td><td>'+phInt(fn+tp)+'</td></tr><tr><th scope="row">合计</th><td>'+phInt(tn+fn)+'</td><td>'+phInt(tp+fp)+'</td><td>'+phInt(total)+'</td></tr></tbody></table>'+
 '<div class="ph-bars">'+bars.map(([t,l,k,n])=>'<div><span>'+l+'<small> · '+t+'</small></span><span>'+phInt(k)+' / '+phInt(n)+'</span><b>'+phPct(k/n)+'</b><i style="--p:'+phPct(k/n)+'"></i></div>').join('')+'</div>'+
 '<p class="r-note">如果一律报为非目标，准确率也有 '+base.toFixed(1)+'%，但一个目标也找不到。按原表分类，漏检率为 '+phPct(fn/(fn+tp))+'。细胞来自同一批供者，不能把每个细胞当成一位独立受试者。</p>'+detail+'</div>'
}
function boundaryRows(d,q,head){
 const shift=q.delta
 let off=0
 const rows=d.train.map(([tn,fn,fp,tp,...ref],j)=>{
  const vals=phMetrics(tn,fn-shift,fp,tp+shift)
  return '<tr><th scope="row">'+(j+1)+'</th>'+ref.map((v,i)=>{
   const miss=Math.abs(vals[i]-v)>.0005000001
   if(miss)off++
   return '<td'+(miss?' class="bd-off"':'')+'><span>'+v.toFixed(3)+'</span><b>'+(miss?'≠ ':'')+vals[i].toFixed(3)+'</b></td>'
  }).join('')+'</tr>'
 }).join('')
 const [tn,fn,fp,tp]=d.train[0]
 return head+'<div class="bd-report" data-choice="'+q.key+'" aria-live="polite"><div class="ph-sub">'+esc(q.label)+'</div>'+
 '<div class="bd-summary"><b>'+off+' / 36</b> 项超过三位小数的舍入范围</div>'+
 '<p class="r-note">第一轮的召回率为 '+(tp+shift)+' ÷ '+(fn+tp)+' = '+((tp+shift)/(fn+tp)).toFixed(5)+'，表 S1 写作 0.452。每格上方是原表数值，下方是复算，≠ 标出差异。</p>'+
 '<table class="bd-grid ph-mini"><thead><tr><th scope="col">轮</th><th scope="col">查准率</th><th scope="col">召回率</th><th scope="col">F1</th><th scope="col">准确率</th></tr></thead><tbody>'+rows+'</tbody></table>'+
 '<details><summary>为什么只移动一个？</summary><p>表 S2 第一轮有 '+tn+' 个判对的非目标，'+fp+' 个误报，'+fn+' 个漏检，'+tp+' 个判对的目标。若一个真实目标的分数正好等于判定门槛，改用大于等于会让漏检变成 '+(fn-1)+'，判对的目标变成 '+(tp+1)+'。总数不变。</p><p>真实的临界点上可能有不止一个细胞，这里只演示一个可能解释。每格均用完整精度比较，绝对差大于 0.0005 才记作不符。不同轮的训练资料重叠，不要将九轮相加当成独立样本。</p></details></div>'
}


// 54-rapa.js
function countsPopres(d,q,head){
 const n=d.total,m=d.graph,r=d.shared,key=q.key,prior=key==='known',yes=key==='in'
 const a=prior?r:yes?Math.min(m,r):Math.max(r-(n-m),0),b=prior?n:m
 const cnt=x=>x.toLocaleString('en-US')
 const bar=(title,x,y)=>'<div class="overlap-line"><span>'+esc(title)+'</span><div class="overlap-track" aria-hidden="true"><i style="width:'+(100*x/y)+'%"></i></div><b>'+cnt(x)+' / '+cnt(y)+'</b></div>'
 return head+'<section class="overlap" data-choice="'+esc(key)+'" aria-live="polite"><div class="ph-sub">'+esc(q.label)+'</div>'+
 '<div class="mam-tot"><strong>'+(100*a/b).toFixed(1)+'%</strong><span>'+(prior?'占原始样本':'占主图样本 · 假设结果')+'</span></div>'+
 '<div class="overlap-guides"><i></i>两项研究共用的人数</div>'+bar('原始样本',r,n)+
 (prior?'<div class="overlap-line"><span>进入主图</span><div class="overlap-unk" aria-hidden="true"></div><b>？ / '+cnt(m)+'</b></div>':bar('进入主图',a,m)+bar('未进主图',r-a,n-m))+
 '<p class="r-note">'+esc(q.note)+'</p>'+
 '<details><summary>还能缩小这个范围吗？</summary><p>假定主图有 X 人与另一篇论文重叠，未进入主图的重叠人数就是 '+cnt(r)+' − X。这两个数都必须非负，而且不能超过各自的人数。仅凭三个总数，X 从 0 到 '+cnt(r)+' 的每个整数都满足这个条件。</p><p>这是可能范围，不是置信区间。即使知道两组的国家分布，也需要进一步区分抽样地点、记录标识和实际入选条件。这里没有假设两组按相同比例入选。</p></details></section>'
}
function countsRapa(d,q,head){
 const k=q.key,r=d.counts[k],a=r.sameRef,whole=k==='whole'
 const fmt=v=>v.toLocaleString('en-US'),num=v=>(v<0?'−':'')+Math.abs(v).toFixed(3)
 const place=(v,min=-7,max=7)=>Math.min(100,Math.max(0,100*(v-min)/(max-min)))
 const label=whole?'查看同一参照的 6 个 Z 值':'核对全部 '+r.passed+' 行的原表行号'
 const tag=v=>v==='Tv'?'颠换':'全部'
 const lines=whole?
 r.bySample.map(([s,kind,z])=>'<tr><td>'+esc(s)+'</td><td>'+tag(kind)+'</td><td>Mayan</td><td>'+num(z)+'</td></tr>').join(''):
 r.hits.map(([ln,s,kind,ref,z])=>'<tr><td>'+ln+'</td><td>'+tag(kind)+'</td><td>'+esc(ref)+'</td><td>'+num(z)+'</td></tr>').join('')
 return head+'<section class="rapa" data-choice="'+esc(k)+'" aria-live="polite"><div class="ph-sub">'+esc(q.label)+'</div>'+
 '<div class="mam-tot"><strong>'+fmt(r.passed)+' / '+fmt(r.total)+'</strong><span>全部参照 · |Z| &gt; 3.3 的行数</span></div>'+
 '<div class="ra-band">全部位点 '+r.allSites+' 行　仅颠换 '+(r.passed-r.allSites)+' 行</div>'+
 '<div class="ra-head">固定同一参照群体 <span lang="en">Mayan</span></div>'+
 '<div class="ra-stat"><b>'+a.join(' / ')+'</b> 行的 Z 值小于 −3.3</div>'+
 '<div class="ra-meter" aria-hidden="true"><i style="left:'+place(r.minRef)+'%;width:'+(place(r.maxRef)-place(r.minRef))+'%"></i><em>−3.3</em><em>0</em><em>3.3</em></div>'+
 '<div class="ra-key">Z 值范围　'+num(r.minRef)+' 至 '+num(r.maxRef)+'</div>'+
 '<p class="r-note">'+esc(q.note)+'</p><details><summary>'+label+'</summary>'+
 '<table><thead><tr><th>'+(whole?'样本':'表行号')+'</th><th>位点</th><th>参照名称</th><th>Z 值</th></tr></thead><tbody>'+lines+'</tbody></table>'+
 '<p>参照沿用工作簿中的名称。表内显示三位小数，计数使用未舍入的值。全部位点与其中的颠换位点有重叠，同一个体也被反复使用。行数不能当人数。</p></details>'+
 '<details><summary>为什么固定一个参照，再看负方向？</summary><p>按论文里四组的排列，D 为负表示拉帕努伊样本和参照人群共享更多变异。Z 是 D 除以其标准误。这里按补充说明 S7.1 的双侧界线逐行计数，再看同一参照下是否反复出现负向信号。</p>'+
 '<p>Mayan 是编者读表后挑选的一个例子，表 S9 第 2226 行恰好越线。切换“完整数据”和“降低深度”，可以看到同样三个人的信号如何变化。它不能代表全部美洲人群，也不能据此定位接触地点。</p>'+
 '<p>成千上万项相关比较中，偶尔越线并不意外。这里复算的是每一行，未做多重比较校正，未重建标准误。源码 tools/check_rapanui.py 用两种方式读取表格，核对共享变异计数、D 和 Z。</p></details></section>'
}


// 54-recorded.js
// Davis et al., 2024, Table 1. A missing code is not proof of no diagnosis.
function recordedRows(d,q,head){
 const pct=100*q.positive/q.n, rest=q.n-q.positive, all=q.key==='pool'
 const n=x=>x.toLocaleString('en-US')
 return head+'<div class="dx-recorded" data-choice="'+esc(q.key)+'" aria-live="polite">'+
 '<div class="ph-sub">'+esc(q.label)+'</div><div class="dx-data">'+
 '<div><span>有记录</span><strong>'+n(q.positive)+'</strong></div><div class="dx-op">÷</div>'+
 '<div><span>纳入人数</span><strong>'+n(q.n)+'</strong></div><div class="dx-op">=</div>'+
 '<div><span>所占比例</span><strong>'+pct.toFixed(all?2:1)+'%</strong></div></div>'+
 '<div class="dx-strip" aria-hidden="true"><i style="width:'+pct.toFixed(6)+'%"></i></div>'+
 (all?'<p>分子不变，分母变为 '+n(q.n)+' 名参与者。</p>':'<p>未查到相应记录　<b>'+n(rest)+' 人 · '+(100-pct).toFixed(1)+'%</b></p>')+
 '<p class="r-note">'+esc(q.note)+'</p><small>依据原文表 1 中的 Clinical SCA diagnosis 一行。研究者查的是医疗系统内的诊断记录。</small></div>'
}


// 54-replication.js
// Reproducible historical data: derived values are computed by tools/reproduce.py.
// Only aggregates enter the web page. The hash retains the chosen comparison.
const reproductions=D.review?.reproduction||{}
function peaMask(){
 const n=Number(S.trial)
 return Number.isInteger(n)&&n>0&&n<128?n:127
}
function ordChoice(){return ['adjusted','linear','quadratic','orderModel'].includes(S.trial)?S.trial:'adjusted'}
function updateRecalc(id,el){
 const p=el.closest('.recalc')
 if(!p)return
 let val=id
 if(p.dataset.calc==='peas'){
  val=id==='reset'?127:peaMask()^(1<<Number(id))
  if(!val){msg('至少保留一项性状');return}
 }
 go({trial:String(val)},{keep:true,replace:true,silent:true})
 const oldTop=el.getBoundingClientRect().top,key=el.dataset.id
 p.innerHTML=p.dataset.calc==='peas'?peaChart():p.dataset.calc==='birth'?ageChart():compareNumbers(p.dataset.calc)
 const here=$$('button[data-act=trial]',p).find(b=>b.dataset.id===key)
 if(here){
  here.focus({preventScroll:true})
  const body=p.closest('.sheet-body')
  if(body)body.scrollTop+=here.getBoundingClientRect().top-oldTop
 }
}
function recomputePanel(id,step){
 if(id==='tpb-credit'&&step===1&&reproductions.creditTable)return '<section class="recalc" aria-label="科研署名与致谢记录复算" data-calc="tpb-credit">'+creditRows()+'</section>'
 const instance=D.review?.comparisons?.[id]
 if(instance?.display==='flc'&&instance.step+1===step){
  const axis=v=>(v/4.5*100).toFixed(4)+'%'
  const bars=instance.observations.map((q,i)=>'<div class="mf-row '+(i===0?'mf-em':'')+'"><span>'+esc(q.name)+'</span><span class="mf-bar" aria-hidden="true"><i style="width:'+axis(q.value)+'"></i><b style="left:'+axis(q.value-q.sem)+';width:'+axis(2*q.sem)+'"></b></span><span>'+q.value.toFixed(1)+' ± '+q.sem.toFixed(2)+'</span></div>').join('')
  return '<section aria-label="实测与三种模拟的比较" class="recalc mf-est"><div class="r-title"><strong>中断低温后与连续低温后的表达量之比</strong></div><small>已剪接的 FLC 信使 RNA，均值 ± 标准误</small>'+bars+
   '<div class="mf-row mf-axis" aria-hidden="true"><span></span><span><i>0</i><i>1.5</i><i>3</i><i>4.5</i></span><span>倍</span></div>'+
   '<p class="r-note">数据取自 Angel 等 2015 年论文图 4 附近的正文。实测值和三个模拟值全部保留。线段表示标准误，不能直接当作置信区间。未重跑作者的随机模拟。</p>'+
   '<details><summary>三个模型各自假定了什么？</summary><p>渐变模型让每个细胞的局部标志逐渐增加。开关 Ⅰ 让各细胞在不同时间切入稳定的高水平。开关 Ⅱ 允许高低状态来回切换，经历的低温越长，处在高水平的时间比例越大。</p><p>原文图注报告，在不同中断条件下，实测重复数分别是 3、2、2，模拟重复数为 10。几组均值接近的程度只能用来比较文中的具体预测。</p></details></section>'
 }
 if(instance?.step===step)return '<section aria-label="'+esc(instance.title)+'" class="recalc" data-calc="'+esc(id)+'">'+compareNumbers(id)+'</section>'
 if(id==='pea-count'&&step===1&&reproductions.peas)return '<section aria-label="孟德尔七项分离计数" class="recalc" data-calc="peas">'+peaChart()+'</section>'
 if(id==='birth-order'&&step===2&&reproductions.penrose)return '<section aria-label="同胞组的年龄与排行比较" class="recalc" data-calc="birth">'+ageChart()+'</section>'
 return ''
}
function peaChart(){
 const {rows,results}=reproductions.peas,mask=peaMask(),item=results[mask-1],percent=100*item.lower
 const point=Math.min(99,Math.max(1,percent))
 return '<div class="r-title"><strong>选择计入的性状</strong>'+button('trial','reset','全选','','link')+'</div>'+
  '<div class="r-cols r-guide"><span>纳入性状</span><span>显性</span><span>隐性</span><span>显∶隐</span></div>'+
  rows.map((r,i)=>{
   const sel=!!(mask&(1<<i))
   const label=r.trait+'，'+r.dominant+r.a+'，'+r.recessive+r.b
   return '<button type="button" class="r-cols r-trait" '+act('trial',String(i))+' aria-label="'+esc(label)+'" title="'+esc(label)+'" aria-pressed="'+sel+'"><span><i>'+(sel?icon('check',13):'')+'</i>'+esc(r.trait)+'</span><span>'+r.a+'</span><span>'+r.b+'</span><span>'+(r.a/r.b).toFixed(2)+'</span></button>'
  }).join('')+
  '<div aria-live="polite" class="r-result"><small>已选 '+item.df+' 项 · χ² = '+item.total.toFixed(3)+' · 自由度 '+item.df+'</small>'+
  '<span>在简化模型下，偏差小于或等于本次的概率约为 <b>'+percent.toFixed(2)+'%</b></span>'+
  '<div class="r-scale" aria-hidden="true"><i style="width:'+point+'%"></i></div><div class="r-ends"><span>更贴近预期</span><span>更偏离预期</span></div></div>'+
  '<details><summary>这个百分数是怎样算的？</summary><p>假定每个单位独立，显性概率固定为 3/4，各项也独立。每项把显性数与预期显性数之差平方，除以该计数的二项方差，然后将各项相加。用自由度等于所选项数的 χ² 分布取左尾近似值。</p><p>条形表示累计概率。这里只展示七项合计或你指定的子集，未纳入后续世代、其他杂交和报告过程。试过许多组合再挑出最小值，也会增加看到小概率的机会。</p><p>本版用 SciPy 独立核对了 127 种非空组合，结果在保留七位小数的舍入误差内。这里只核对算法，无法检验原始计数如何产生。</p></details>'
}
function ageChart(){
 const d=reproductions.penrose,key=ordChoice()
 const options=[['orderModel','只看排行','未考虑母亲年龄，年龄的作用也可能算在出生排行上。'],['adjusted','五岁分组','同在 30 至 34 岁组，出生较晚的孩子，母亲往往也更年长。分组仍可能留下年龄的影响。'],['linear','年龄线性','假设年龄每增加一岁，对数比值的增量相同。模型没有容纳年龄关联的弯曲。'],['quadratic','年龄曲线','允许年龄关联弯曲，用年龄和年龄的平方拟合。这里的排行估计更接近 1。']]
 const [est,lo,hi]=d[key].odds.at(-1)
 const px=x=>Math.max(0,Math.min(100,(Math.log2(x)+1)*50))
 const fmt=n=>Number(n).toFixed(2)
 return '<div class="r-title"><strong>排行每后移一位，估计怎样变？</strong></div>'+
  '<div class="r-controls">'+options.map(([code,name])=>button('trial',code,name,'','r-choice','aria-pressed="'+(code===key)+'"')).join('')+'</div>'+
  '<div class="r-result" aria-live="polite"><span>同一家庭内的比值比 <b>'+fmt(est)+'</b></span><small>95% 置信区间 '+fmt(lo)+' 至 '+fmt(hi)+'</small>'+
  '<div class="r-interval" aria-hidden="true"><i style="left:'+px(lo)+'%;width:'+(px(hi)-px(lo))+'%"></i><b style="left:'+px(est)+'%"></b></div><div class="r-ends"><span>0.5</span><span>1</span><span>2</span></div>'+
  '<span>'+options.find(x=>x[0]===key)[2]+'</span></div>'+
  '<p class="r-note">圆点是估计值，横线是区间。1 表示模型没有估计出额外的排行关联。比值比衡量相对关联，不等于患病概率。四项比较均为编者在历史资料上的探索。</p>'+
  '<details><summary>核对发表值与复算值</summary><p>只按母亲生育年龄分七组，取 25 至 29 岁为参照。下面是同胞组内的相对比值，与上方同时纳入排行的模型分开计算。</p>'+
  '<table><thead><tr><th>年龄</th><th>病例</th><th>其他</th><th>发表</th><th>复算</th></tr></thead><tbody>'+
  d.estimates.map((x,i)=>'<tr><th>'+(15+5*i)+'–'+(19+5*i)+'</th><td>'+d.ages[1][i]+'</td><td>'+d.ages[0][i]+'</td><td>'+fmt(d.published[i])+'</td><td>'+fmt(x)+'</td></tr>').join('')+
  '</tbody></table><p>病例和其他儿童人数来自重建表，发表值来自 Hanley 表 1 的最后一行。七项在保留两位小数时均吻合。相对比值较高的年龄组，个案数仍可能较少。</p></details>'+
  '<details><summary>少一行会有多大影响？</summary><p>按 1934 年表 I、Hanley 表 1 和下载文件分别汇总“其他儿童”，得到 807、803 和 806。不同表的单岁年龄数也有出入。没有足够依据把少的一人确定到某一家庭。</p>'+
  '<p>试着改变一个假设。若额外一人是母亲 24 岁时首胎所生的非病例，把这条假想记录轮流放进不含首胎、最早记录年龄大于 24 岁的 '+d.sensitivity.n+' 个同胞组，每次只增一人。40 至 44 岁相对参照组的估计在 '+fmt(d.sensitivity.min[5])+' 至 '+fmt(d.sensitivity.max[5])+' 之间，原复算值为 '+fmt(d.estimates[5])+'。</p>'+
  '<p>这只考察一种与汇总数相容的假设。这是模拟结果的范围，不能当作置信区间，也没有涵盖所有可能的资料差异。正式复算仍使用原下载文件。</p></details>'+
  '<details><summary>复算口径与代码</summary><p>按 '+d.families+' 个同胞组分层，对每组已知病例数计算精确条件似然。'+d.multiple+' 组有两名病例，枚举所有不重复的组合。'+d.single+' 个单人组不提供组内比较。原文按出生次序编号，某些未纳入的妊娠仍计入序号。</p><p>排行以连续项加入模型，年龄按五岁组、线性或二次项处理。区间按观察信息矩阵计算，为近似 Wald 区间，未校正多模型比较。源码包中的 tools/reproduce.py 可以重算。另用 statsmodels 独立核算五个模型，各比值比与存档结果的差均小于 0.000005。程序见 tools/validate_models.py。两种计算都用了同一份重建表。</p></details>'
}
function compareNumbers(id){
 if(id==='tpb-credit')return creditRows()
 const d=D.review.comparisons[id],choice=d.groups.find(item=>item.key===S.trial||(item.alternate&&item.key+'.fda'===S.trial))||d.groups.find(item=>item.key===d.initial)||d.groups[0]
 const head='<div class="r-title"><strong>'+esc(d.title)+'</strong></div><div class="r-controls" style="--num:'+d.groups.length+'">'+d.groups.map(q=>button('trial',q.key,esc(q.short),'','r-choice','aria-pressed="'+(choice===q)+'"')).join('')+'</div>'
 if(d.display==='intervals')return intervalRows(d,choice,head)
 if(d.display==='readout')return readoutRows(d,choice,head)
 if(d.display==='rapa')return countsRapa(d,choice,head)
 if(d.display==='popres')return countsPopres(d,choice,head)
 if(d.display==='mam')return mamRows(d,choice,head)
 if(d.display==='velrates')return velRows(d,choice,head)
 if(d.display==='axis')return axisRows(d,choice,head)
 if(d.display==='recount')return recountRows(d,choice,head)
 if(d.display==='fraction')return fractionRows(d,choice,head)
 if(d.display==='recorded')return recordedRows(d,choice,head)
 if(d.display==='cnv')return cnvRows(d,choice,head)
 if(d.display==='copies')return copyRows(d,choice,head)
 if(d.display==='exact')return exactRows(d,choice,head)
 if(d.display==='phase')return phaseRows(d,choice,head)
 if(d.display==='boundary')return boundaryRows(d,choice,head)
 if(d.display==='staging')return stagingRows(d,choice,head)
 if(d.display==='ledger')return ledgerRows(d,choice,head)
 if(d.display==='entry')return entryRows(d,choice,head)
 if(d.display==='crypt')return cryptRows(d,choice,head)
 if(d.display==='neutral')return neutralRows(d,choice,head)
 if(d.display==='epas')return epasRows(d,choice,head)
 if(d.display==='flc'){
  const n=d.cells,v=choice.percent,k=n*v/100
  const cells=mode=>'<div aria-hidden="true" class="mf-grid">'+Array.from({length:n},(_,i)=>{
   const val=mode===1?v:i<k?100:0
   return '<i style="--val:'+val+'%" data-val="'+val+'"></i>'
  }).join('')+'</div>'
  return head+'<div class="mf-group" aria-live="polite"><small>示意图 · '+esc(choice.label)+'。颜色填充高度代表单个细胞的表达量。</small>'+
   '<div><b>逐渐减弱</b><span>'+n+' 个细胞各为 '+v+'%</span></div>'+cells(1)+
   '<div><b>逐个关闭</b><span>'+k+' 个保持全量，'+(n-k)+' 个关闭</span></div>'+cells(2)+
   '<span>两组都相当于 '+k+' 个完全表达的细胞。平均值为 '+k+' ÷ '+n+' = '+v+'%。</span></div>'+
   '<p class="r-note">上图只演示平均数的含义，细胞数和读数均为假设。下一步可对照原论文的模型预测。</p>'
 }
 if(d.display==='diagnostic'){
  const q=choice,per=q.u==='人',p=q.yes/q.n*100
  const dots=Array.from({length:q.n},(_,i)=>'<i class="'+(i<q.yes?'ok':'later')+'"></i>').join('')
  return head+'<div class="r-result r-counts" aria-live="polite"><small>'+esc(q.label)+'</small><span>'+esc(q.metric)+'</span>'+
   '<span><b>'+q.yes+' / '+q.n+'</b> '+esc(q.u)+'　<b>'+p.toFixed(1)+'%</b></span>'+
   '<div class="r-dots '+(per?'circles':'')+'" aria-hidden="true">'+dots+'</div>'+
   '<small>每'+(per?'个圆点是一人':'个方格是一份样本')+'，深色为计入分子的'+(per?'人':'样本')+'。按计数排列。</small>'+
   '<p>'+esc(q.note)+'</p></div><p class="r-note">从正文图 5D 附近的计数复算，百分比保留一位小数。未重建每人的采样记录。预测值受人群和随访条件影响。</p>'
 }
 if(d.display==='hla'){
  const q=choice,plot=n=>Math.max(0,Math.min(100,(Math.log2(n)+1)*50))
  let calc=''
  if(q.freq){
   const [a,b]=q.freq,n=a*(100-b)/(b*(100-a))
   calc='<span>病例中 '+a+'%　门诊对照中 '+b+'%</span><span>粗比值比约为 <b>'+n.toFixed(3)+'</b></span><small>('+a+' ÷ '+(100-a).toFixed(1)+') ÷ ('+b+' ÷ '+(100-b).toFixed(1)+')</small>'
  }else calc='<span>报告的比值比 <b>'+q.reported.toFixed(2)+'</b></span><small>95% 置信区间 '+q.range[0].toFixed(2)+' 至 '+q.range[1].toFixed(2)+'</small>'
  return head+'<div class="r-result" aria-live="polite"><small>'+esc(q.label)+'</small>'+calc+
    '<div class="r-interval" aria-hidden="true">'+(q.range?'<i style="left:'+plot(q.range[0])+'%;width:'+(plot(q.range[1])-plot(q.range[0]))+'%"></i>':'')+
    '<b style="left:'+plot(q.reported)+'%"></b></div><div class="r-ends"><span>0.5</span><span>1</span><span>2</span></div><span>'+esc(q.detail)+'</span></div>'+
    '<p class="r-note">比值比为 1 时，两组携带比例相同。两批早期估计用已舍入的比例重算，不补造人数或区间。后两项直接摘自 2019 年论文。可比较方向，不能据此合并效应。</p>'
 }
 const alt=choice.alternate,agency=alt&&S.trial===choice.key+'.fda'
 const r=agency?{...choice,...alt}:choice,yes=r.yes,unknown=r.n-r.eval,no=r.eval-yes
 const which=alt?'<div class="r-basis"><small>同一批受治者，改变分析口径</small><div class="r-controls" style="--num:2">'+
    button('trial',choice.key,'论文 '+yes+'/'+choice.eval,'','r-choice','aria-pressed="'+(!agency)+'"')+
    button('trial',choice.key+'.fda','美国说明书 '+yes+'/'+alt.eval,'','r-choice','aria-pressed="'+!!agency+'"')+'</div></div>':''
 const points=Array.from({length:r.n},(_,i)=>'<i class="'+(i<yes?'ok':i<r.eval?'incomplete':'later')+'"></i>').join('')
 return head+which+'<div class="r-result" aria-live="polite"><small>'+esc(r.label)+' · '+esc(r.follow)+'</small><span>'+esc(r.metric)+'</span>'+
  (r.enrolled?'<div class="r-funnel"><span>入组 '+r.enrolled+'</span>›<span>受治 '+r.n+'</span>›<span>纳入分析 '+r.eval+'</span></div>':'')+
  '<span>达标 <b>'+yes+' / '+r.eval+'</b> 人　'+(yes/r.eval*100).toFixed(1).replace(/\.0$/,'')+'%</span>'+
  '<div class="r-dots" aria-hidden="true">'+points+'</div>'+
  '<div class="r-key"><span><i class="ok"></i>达标 '+yes+'</span><span><i class="incomplete"></i>未达标 '+no+'</span><span><i class="later"></i>未纳入 '+unknown+'</span></div>'+
  '<small>每格代表一名受治者，共 '+r.n+' 名。按结果汇总，无个体身份或顺序。</small>'+
  (r.again?'<span class="r-back">达标后还有 <b>'+r.again+'</b> 人发生危象，其中 '+r.admit+' 人住院。</span>':'')+
  '<p>'+esc(r.note)+'</p></div><p class="r-note">'+(alt&&!agency?esc(alt.title)+'。点击“美国说明书”可核对。':'中期报告与延长随访的受试者有重叠，人数不能相加。')+'入组人数如有列出，采用美国说明书相应试验的报告口径。安全性另看全部受治者。</p>'
}


// 54-sampling.js
// Aggregate checks for published counts. No participant-level results.
function creditRows(){
 const {variants}=reproductions.creditTable
 const c=variants.find(x=>x.key===S.trial)||variants[0],p=c.proportions
 const pct=x=>(x*100).toFixed(1)+'%'
 const test=c.fisher>=.001?c.fisher.toPrecision(4):c.fisher.toExponential(3).split('e').map((x,i)=>i?'<sup>'+Number(x)+'</sup>':x+' × 10').join('')
 const names=['被致谢','列为作者']
 return '<div class="r-title"><strong>同一本期刊，换个时期再看</strong></div><div class="r-controls" style="--num:4">'+
 variants.map((o,i)=>button('trial',o.key,['全时期','1970 年代','1980–90','极端假设'][i],'','r-choice','aria-pressed="'+(c===o)+'"')).join('')+'</div>'+
 '<div class="tpb" aria-live="polite"><p>'+esc(c.label)+(c.key==='late'?'。从总数减去表中括号内的 1970 年代计数。':'')+'</p>'+
 '<table><thead><tr><th>贡献记录</th><th>女性</th><th>男性</th><th>未分类</th></tr></thead><tbody>'+
 c.table.map((r,i)=>'<tr><th>'+names[i]+'</th>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
 '<p class="r-note">'+(c.stress?'人为缩小差距，把致谢中的未分类记录全部归为男性，署名中的全部归为女性。这是假设的极端情形。':'两行都只在能按原文方法分类的记录中计算比例。')+'</p>'+
 p.map((x,i)=>'<div class="tpb-row"><span>'+names[i]+'</span><span class="tpb-gauge"><i style="width:'+pct(x)+'"></i></span><span>'+c.used[i][0]+' / '+(c.used[i][0]+c.used[i][1])+'　<b>'+pct(x)+'</b></span></div>').join('')+
 '<p>相差 <b>'+((p[0]-p[1])*100).toFixed(1)+' 个百分点</b>。'+(c.stress?'这个差距只反映重新归类对全期比例的影响。':'双侧 Fisher 精确检验 P = '+test+'。')+'</p>'+
 '<p class="r-note">'+esc(({all:'原论文写作 4.0 × 10⁻¹⁰。合并二十余年会掩盖记录构成的变化。',early:'全期 19 条归为女性的程序工作致谢中，17 条集中在这十年。',late:'后一个时期仅有 15 条可分类的程序工作致谢。差距缩小，还不足以证明署名机会趋同。',bound:'未分类包括仅有首字母等情形。没有将任何实际人物重新归类。'})[c.key])+'</p></div>'+
 '<details><summary>这张表能够回答什么？</summary><p>使用 Dung 等表 1 的原始分类。第一行限被点名感谢编程等工作的贡献者，第二行是论文署名记录。分类源于研究者依据文献与姓名等材料进行的判断，不能替代个人的自我认同。</p><p>按表中贡献记录做固定边际的精确检验，并用 SciPy 交叉核算。同一人可能多次出现，因此这里复核的是表内算术，不能把它看成独立个体的随机抽样，或估计某个人获得署名的概率。源码见 tools/reproduce.py。</p></details>'
}
function epasRows(d,c,head){
 const pc=(x,n=1)=>(100*x).toFixed(n)+'%'
 const local=d.modern.reduce((s,[n,v])=>s+n*v,0)/d.modern.reduce((s,[n])=>s+n,0)
 const tracks=c.estimates.map((x,j)=>{
  const [n,y,l,h]=d.reported[j]
  return '<div class="epas-track"><span>'+esc(d.periods[j])+'</span><div class="epas-axis" aria-hidden="true"><b style="left:'+pc(l)+';width:'+pc(h-l)+'"></b><i style="left:'+pc(y)+'"></i><em style="left:'+pc(x.value)+'"></em></div><span>'+pc(y,0)+' · '+n+'</span><span>'+pc(x.value)+' · '+x.n+'</span></div>'
 }).join('')
 return head+'<div class="epas-panel" aria-live="polite"><p>'+esc(c.label)+'</p>'+
 '<div class="epas-track epas-legend"><span>分期</span><span>频率 · 人数</span><span>● 发表</span><span>◆ 重算</span></div>'+tracks+
 '<p class="r-note">横线为原文 95% 置信区间。重算用遗址近似分组，未能还原原文各期的完整入组名单。分组选择改变结果，三期的上升趋势在这四种口径下都可见。</p></div>'+
 '<details><summary>核对各组年代和地理范围</summary><p>发表人数和频率用正文的口径。早期距今约 2,500 年或更早，中期约 2,400 至 1,900 年，晚期约 1,600 至 700 年。BP 按 1950 年为基点。补充第 28 页把前两组分别写作 3,400 至 2,500 年、2,200 至 1,900 年。部分遗址测年区间跨过分界。</p>'+
 '<p>按图 5、表 S1、表 S21 及前一研究的喜马拉雅遗址年代粗分。默认取与现代六地对应的古代区域及喜马拉雅南缘，另设阿里选项。没有为贴合论文数值抽掉个别记录。</p>'+
 d.sites.map((s,j)=>'<p><b>'+esc(d.periods[j])+'</b>　'+esc(s.join('、'))+(j===1&&c.key==='west'?'、Piyangjiweng':'')+'</p>').join('')+
 '<p>现代样本来自昌都、拉萨、那曲、林芝、山南和日喀则。按表 S22 的人数加权，'+d.modern.map(([n,v])=>n+' 人 × '+pc(v,0)).join('，')+'。合计 33 人，约为 '+pc(local,2)+'。各地频率已四舍五入，不能恢复更多有效位数。</p></details>'+
 '<details><summary>如何复算？误差率有多重要？</summary><p>表 S21 共 '+d.audit.rows+' 行。把 20 列分别相加，全部吻合汇总列。按补充材料的 0.5% 错误率，重算填有概率的 '+d.audit.calls+' 行。三个概率和表格所列值相比，最大绝对差小于 0.0005。</p>'+
 '<p>按照论文假定这 20 个位置一起遗传。每人可能带零份、一份、两份。分别计算三种情况下观察到这些读数的概率，随后像论文一样，求最能解释这一组数据的频率。这样读数多的人不会简单地按读数多少计票。</p>'+
 '<table><thead><tr><th>错误率</th><th>0.01%</th><th>0.5%</th><th>1%</th></tr></thead><tbody>'+
 c.estimates.map((x,j)=>'<tr><th>'+esc(d.periods[j])+'</th><td>'+pc(x.lowError,2)+'</td><td>'+pc(x.value,2)+'</td><td>'+pc(x.highError,2)+'</td></tr>').join('')+'</tbody></table>'+
 '<p>源码包 tools/check_plateau.py 用公开补表计算，只输出汇总。另用 SciPy 独立优化 12 个主估计，差均小于百万分之一。两种算法都基于同一份表、同一套分组和统计假设。</p></details>'
}
function neutralRows(d,c,head){
 const rate=(n,k)=>(n*100/k).toFixed(1)+'%'
 const bar=(name,n,k)=>'<div class="neut-bar"><span>'+esc(name)+'</span><span class="tpb-gauge"><i style="width:'+rate(n,k)+'"></i></span><span>'+n+' / '+k+'　<b>'+rate(n,k)+'</b></span></div>'
 const groups=['两边都达到','仅全部变异','仅外显子','两边都未达到']
 return head+'<div class="neut-scan" aria-live="polite"><p>'+esc(c.label)+'</p>'+
 '<h4>补表 1　十四种癌症的外显子组</h4>'+bar('全表',c.pan,819)+bar('其中结肠癌',c.colon,101)+
 '<p class="r-note">'+(c.key==='98'?'原文两个分母容易弄混。正文另加了 7 份结直肠癌样本，合并后是 38 / 108。这里只核对公开表中 101 份的结果。':(c.key==='round'?'完整精度下是 259 份。先舍入会把一部分还没达到门槛的样本也算进去，多出 '+(c.pan-259)+' 份。':'相对原文 0.98 的门槛，达到标准的样本'+(c.pan>259?'多了 ':'少了 ')+Math.abs(c.pan-259)+' 份。'))+'</p>'+
 '<h4>补表 2　另一批 78 份胃癌样本</h4>'+bar('全部变异',c.gastric,78)+bar('仅外显子',c.exon,78)+
 '<div class="nmatrix" aria-hidden="true">'+c.pairs.map((n,i)=>('<i class="g'+i+'"></i>').repeat(n)).join('')+'</div>'+
 '<div class="nlegend">'+groups.map((name,i)=>'<span><i class="g'+i+'"></i>'+name+' '+c.pairs[i]+'</span>').join('')+'</div>'+
 '<p class="r-note">每格代表一份样本，按两次判断的组合排列。使用全部单碱基变异、仅用其中的外显子变异，判断不同的有 '+(c.pairs[1]+c.pairs[2])+' 份。两次用的是同一批人。</p></div>'+
 '<details><summary>目标曲线是什么？这里核到了哪一步？</summary><p>论文的简单中性模型预期，频率至少为 f 的变异数在一定范围内会和 1/f 呈线性关系。R² 衡量拟合程度。原文在所选频率区间用 R² ≥ 0.98 作为判断标准。达到只说明符合这条规则，不能把 R² 理解为中性演化的概率。</p>'+
 '<p>本次只对公开附表的 R² 重新计数，没有从原始数据重算曲线。脚本核验了两张表的文件指纹，读取 r2.all、r2.all.snv 和 r2.exonic。0.97、0.99 与先舍入三种选择都是编者所做的敏感性检查。见源码包 tools/check_neutrality.py。</p></details>'+
 '<details><summary>表里还有一种比较</summary><p>在当前规则下，补表 2 的 r2.nongenic 一列有 '+c.other+' 份达到，和全部变异结果同时达到的有 '+c.both+' 份。两种信息互相包含，不能当成独立重复验证。外显子只覆盖基因组的一小部分，能进入拟合的变异更少。</p></details>'
}
function entryRows(d,c,head){
 const pct=(d.pregnant*100/c.n).toFixed(1)
 return head+'<div class="mt-report" aria-live="polite">'+
  '<div class="mt-flow">'+d.groups.map((g,i)=>'<div class="'+(g===c?'mt-selected':'')+'"><span>'+esc(g.label)+'</span><b><i style="width:'+100*g.n/d.groups[0].n+'%"></i></b><span>'+g.n+' 人</span></div>').join('')+'</div>'+
  '<div class="r-result"><small>'+(c.key===d.initial?'原文口径':'变换分母 · 编者演示')+'　按'+esc(c.label)+'的女性计算</small><span><b>'+d.pregnant+' / '+c.n+'　'+pct+'%</b></span><p class="r-note">'+esc(c.text)+'</p></div></div>'+
  '<div class="mt-child"><span><b>'+d.pregnant+'</b> 位已怀孕</span><span><b>'+d.delivered+'</b> 位已分娩</span><span><b>'+d.children+'</b> 名婴儿</span></div>'+
  '<p class="r-note">截至论文报告时，'+d.ongoing+' 例妊娠还在继续，出生的婴儿中有 '+d.twins+' 对双胞胎。最后一格数的是孩子。这里只列论文中的线粒体捐赠组。</p>'
}
function cryptRows(d,c,head){
 const one=c.key==='split',two=c.key==='unite',none=!one&&!two
 const gray='#93a9a5',green='#127367',honey='#b96522',x=none?gray:green,y=two?honey:x
 const [good,mixed,a,b]=d.types,rest=good+mixed
 const line=(path,color,w=14)=>'<path d="'+path+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
 const arrow=t=>'<g transform="translate('+t+' 52)" stroke="#67847e" stroke-width="2">'+
  '<path d="M-12 0H12"/>'+(!one?'<path d="M-6 -5 L-12 0 L-6 5"/>':'')+(!two?'<path d="M6 -5 L12 0 L6 5"/>':'')+'</g>'
 const tube=(path,col)=>line(path,col,15)+line(path,'white',4)
 const p=t=>'<g transform="translate('+t+' 0)">'+tube("M0 17 V83",t===246?x:y)+'</g>'
 const stage1=two?line('M26 17 V83',x)+line('M36 17 V83',y)+line('M31 17 V83','#fff',5):tube("M31 17 V83",x)
 const fig='<svg class="crypt-fig" viewBox="0 0 302 110" fill="none" aria-hidden="true">'+
 '<rect x="94" y="0" width="107" height="106" rx="9" fill="#f1f6f4"/>'+stage1+arrow(70)+
 line('M141 17 V35 Q141 44 130 51 Q119 58 119 84',x)+line('M153 17 V35 Q153 44 164 51 Q175 58 175 84',y)+
 line('M147 17 V36 Q147 46 130 56 Q119 62 119 84','#fff',4)+line('M147 17 V36 Q147 46 164 56 Q175 62 175 84','#fff',4)+
 arrow(223)+p(246)+p(286)+'</svg>'
 const selected=one?a:two?b:a+b
 const vals=[[rest,'无法据此判断'],[a,'更符合分裂'],[b,'更符合融合']]
 return head+'<div class="crypt-diag" aria-live="polite">'+fig+
 '<div class="crypt-cap"><span>一个隐窝</span><b>中间形态</b><span>两个隐窝</span></div>'+
 '<div class="r-result"><span><b>'+esc(c.label)+'</b>'+(none?'':one?'　从左向右读 →':'　← 从右向左读')+'</span><p class="r-note">'+esc(c.text)+'</p></div>'+
 '<small>上图为简化示意，颜色区分标记状态。下方每格代表一处人结肠隐窝的分叉。</small>'+
 '<div class="crypt-dots" data-active="'+c.key+'" aria-hidden="true">'+vals.map(([n],i)=>('<i class="cg'+i+'"></i>').repeat(n)).join('')+'</div>'+
 '<div class="crypt-legend">'+vals.map(([n,t],i)=>'<span><i class="cg'+i+'"></i>'+t+' <b>'+n+'</b></span>').join('')+'</div>'+
 '<div class="crypt-nums">'+(none?'有判别线索的分叉 <b>'+selected+' / '+d.total+'　'+(100*selected/d.total).toFixed(1)+'%</b>':'可判别分叉中 <b>'+selected+' / '+(a+b)+'　'+(100*selected/(a+b)).toFixed(1)+'%</b><br>全部分叉中 <b>'+selected+' / '+d.total+'　'+(100*selected/d.total).toFixed(1)+'%</b>')+'</div>'+
 '<p class="r-note">图中表示两种解释各自预期的图案。切片只能提供一瞬间的线索，真实细胞会移动并混合。数量据人的研究表 1 汇总。</p></div>'
}


// 54-staging.js
function stagingRows(d,q,head){
 const {matrix:m,cs,lg,count,possibilities}=q
 const n=cs.reduce((a,b)=>a+b,0),net=cs[1]-lg[1],plus=lg[0]-cs[0],visit=q.key.startsWith('v1')?'首次':'复访'
 const higher=m[0][1]+m[0][2]+m[1][2],lower=m[1][0]+m[2][0]+m[2][1]
 return head+'<div class="hs-stage" data-demo="'+q.key+'">'+
 '<p>同一次检查的影像，LG 结合前后两次扫描判读，CS 只看当次。图 2 给了各期总人数。下面试着把同一批人配起来。</p>'+
 '<div class="r-result" role="status"><span>'+visit+' · 1 期净增 '+net+' 人，1、2 期合计净增 '+plus+' 人</span><span>两种算法分期不同的有 <b>'+q.low+' 至 '+q.high+' 人</b></span>'+
 '<small>只按图中的合计数推算。当前示例有 '+count+' 人不同。</small></div>'+
 '<table><caption>假设配对 · '+esc(q.label)+'</caption><thead><tr><th scope="col">LG ↓</th>'+cs.map((_,i)=>'<th scope="col">CS '+i+' 期</th>').join('')+'<th scope="col">合计</th></tr></thead><tbody>'+
 m.map((r,i)=>'<tr><th scope="row">'+i+' 期</th>'+r.map((x,j)=>'<td class="'+(i===j?'hs-same':x?'hs-diff':'hs-zero')+'">'+x+'</td>').join('')+'<td>'+lg[i]+'</td></tr>').join('')+
 '</tbody><tfoot><tr><th scope="row">合计</th>'+cs.map(x=>'<td>'+x+'</td>').join('')+'<td>'+n+'</td></tr></tfoot></table>'+
 '<p class="hs-legend"><span>分期相同 '+(n-count)+' 人</span><span>CS 分期较高 '+higher+' 人 · 较低 '+lower+' 人</span></p>'+
 '<p class="r-note">行尾和表底是论文报告的人数，中间九格是编者举例。切换同一访视的最少和最多，看看有多少种不同的配法可以得出同一组总数。</p>'+
 '<details><summary>怎么求这两个边界？</summary><p>要让两种算法尽量一致，就把各期的较小人数都放在斜线上。要让它们尽量不一致，就把每期的两组人尽量分开。例如两边都判为 0 期的，至少有 '+lg[0]+' ＋ '+cs[0]+' − '+n+' ＝ '+(lg[0]+cs[0]-n)+' 人。</p>'+
 '<p>源码里的 check_staging.py 枚举了'+visit+'的全部 '+possibilities+' 张非负整数表。每张表只规定人数，不给人排号。个体影像值、临床量表、分期规则和两次扫描的对应关系可能进一步缩小范围。这里没有推算哪一位受试者改变分期，也没有估计病情进展。</p></details></div>'
}


// 54-vel.js
function velRows(d,q,head){
 const [a,b]=q.counts, v=a/(a+b), [lo,hi]=q.ci, inside=t=>t>=+lo&&t<=+hi
 const fmt=n=>n.toLocaleString('en-US')
 const row=(label,num)=>'<tr><th scope="row">'+label+'</th><td>'+esc(num)+'</td><td>'+(inside(num)?'区间内':'<strong>区间外</strong>')+'</td></tr>'
 return head+'<div class="new-count vel-rates" data-choice="'+esc(q.key)+'" aria-live="polite" aria-atomic="true">'+
 '<div class="ph-sub">'+esc(q.label)+'</div>'+
 '<p>表头标为阳性 <b>'+fmt(a)+'</b>，阴性 <b>'+fmt(b)+'</b></p><div class="axis-eq">'+fmt(a)+' ÷ '+fmt(a+b)+' = '+v.toFixed(6)+'</div>'+
 '<table><caption>刊出 95% 置信区间　'+esc(lo)+' – '+esc(hi)+'</caption><thead><tr><th scope="col">表 4</th><th scope="col">比例</th><th scope="col">与区间比较</th></tr></thead><tbody>'+
 row('刊出值',q.rate)+row('按计数复算',v.toFixed(4))+'</tbody></table><p class="r-note">'+esc(q.note)+'</p></div>'
}


// 56-editorial.js
// All editorial links resolve to the primary records. Outcomes never replace the dated voice.
const shelves=D.editorial?.shelves||[], challenges=D.editorial?.debates||[]
const shelfBy=index(shelves),historyLabs=labs.filter(l=>l.history)
const groupHistory=p=>p&&L[p.lab].history
const leadHistory=p=>groupHistory(p)?.person===p?.id?groupHistory(p):null
const disputesBy=groupBy(challenges,q=>[...q.links.filter(k=>k.startsWith('m:')),...q.relations.map(k=>'r:'+k)])
const pathForWho=()=>S.who?groupHistory(P[S.who]):L[S.lab]?.history
const articleWords=t=>hay(t.title,t.question,t.summary,t.end,t.steps.map(s=>[s.title,s.text,s.byline]),shelfBy[t.shelf]?.title)
const openWords=b=>b.frontier?hay(b.frontier.theme,b.frontier.title,b.frontier.alternatives,b.frontier.test):''
const seriesWords=h=>hay(h.title,h.passages.map(t=>t.text))
for(const l of historyLabs)pSearch[l.history.person]+=seriesWords(l.history)
for(const p of people)if(p.independent){
 pSearch[p.id]+=hay(p.independent.title,p.independent.text)
 for(const z of p.independent.links.filter(k=>k.startsWith('r:')))relSearch[z.slice(2)]+=hay(p.independent.title,p.independent.text)
}
for(const q of challenges){
 const t=hay(q.title,q.tag,q.prior,q.turn,q.verdict)
 for(const x of q.relations)relSearch[x]+=t
 for(const x of q.links)if(x.startsWith('m:'))mSearch[x.slice(2)]+=t
}
function crossRefs(rows,skip=''){
 const js=uniq(rows||[]).filter(k=>k!==skip)
 if(!js.length)return ''
 return '<div class="text-links">'+js.map(k=>{
  const [a,id]=k.split(':'),x=({r:E,v:V,m:M,t:T,c:checksIndex,u:U})[a]?.[id]
  if(!x)return ''
  let tag=({r:x.type,v:x.date?.slice(0,4)+' 观点',m:x.year+' 研究',t:'手记',c:'核查',u:x.date?.slice(0,4)+' '+x.type})[a]
  if(a==='m'&&preprint(x)&&!published(x))tag=x.year+' 预印本'
  const full=a==='r'?shortName(P[x.from])+' · '+shortName(P[x.to])+' / '+x.title:x.title
  const label=a==='u'?abbrev(x.title,68):x.title
  return '<button type="button" '+act(a,id)+' title="'+esc(full)+'" aria-label="'+esc(tag+' '+full)+'"><span>'+esc(tag)+'</span><b>'+esc(label)+'</b>'+icon('right',13)+'</button>'
 }).join('')+'</div>'
}
function journey(h,style='',focus=''){
 if(!h)return ''
 const author=P[h.person],quoted=uniq(h.passages.flatMap(a=>a.links).filter(k=>k.startsWith('v:')&&V[k.slice(2)].person===author.id).map(k=>V[k.slice(2)])).sort((a,b)=>a.date.localeCompare(b.date))
 const unroll=style==='expanded'||style==='primary'||style==='person'
 const showName=style==='group'||style==='inline'
 const selected=quoted.find(v=>v.id===focus)
 return '<details class="journey '+style+'" '+(unroll?'open':'')+'><summary><span><small>'+esc(showName?personLabel(author)+' · ':'')+'选题演变 · 编者对读</small><strong>'+esc(h.title)+'</strong></span>'+icon('down',18)+'</summary>'+
 '<div class="jour-body">'+(style==='group'||style==='primary'||style==='inline'?pLink(author,30):'')+
 '<div class="voice-ribbon" aria-label="按资料日期回看">'+quoted.map(v=>'<button type="button" '+act('v',v.id)+' '+(v===selected?'aria-current="true"':'')+' title="'+esc(v.title)+'">'+v.date.slice(0,4)+' <span>'+esc(U[v.sources[0]]?.type||v.topic)+'</span></button>').join('')+'</div>'+
 h.passages.map((s,i)=>'<div class="jour-line'+(selected&&s.links.includes('v:'+selected.id)?' around-voice':'')+'"><b>'+['问题从哪里来','哪一步改变了路线','后来的检验与分化'][i]+'</b><p>'+esc(s.text)+'</p>'+crossRefs(s.links,selected?'v:'+selected.id:'')+'</div>').join('')+
 (style==='person'||style==='inside'?'':'<div class="actionrow">'+button('p',author.id,'人物与原始资料','person','link')+button('labtime',author.lab,'实验室时间轴','calendar','link')+'</div>')+
 '</div></details>'
}
function pathInline(key,who){
 const current=pathForWho()
 if(!current||who&&current.person!==who)return ''
 return '<div class="path-in-page">'+journey(current,S.view===key?'primary':'inline')+'</div>'
}
function studyShelf(vs){
 const seen=new Set(vs.map(v=>v.person))
 const arr=historyLabs.map(l=>l.history).filter(h=>seen.has(h.person)).sort((a,b)=>(a.years.at(-1)-b.years.at(-1))*(S.sort==='asc'?1:-1)||a.years[0]-b.years[0])
 const n=(+S.page||1)*10
 if(!arr.length)return empty('筛选范围内没有选题演变专文','可返回全部观点，或调整人物、年份与资料类型。')
 const wide=S.who||arr.length===1
 return '<div class="trajectory-list"><p class="note">'+arr.length+' 组跨年对读 · 按筛选命中的研究者列出完整历程。年份取自公开材料，事后回忆与当时判断在文中分别交代。</p>'+
 arr.slice(0,n).map(h=>'<div class="traj-entry">'+pLink(P[h.person],42)+journey(h,wide?'expanded':'inside')+'</div>').join('')+moreButton(arr.length,10)+'</div>'
}
function independent(p,skip=''){
 const a=p?.independent
 if(!a)return ''
 return '<section class="origins"><span class="kicker">独立后的选题 · 编者分析</span><h4>'+esc(a.title)+'</h4><p>'+esc(a.text)+'</p>'+crossRefs(a.links,skip)+
 (skip?'<div class="actionrow">'+button('p',p.id,'看独立研究与机构经历','right','link reverse')+'</div>':'')+'</section>'
}
function originFor(e){
 const q='r:'+e.id
 const p=[P[e.to],P[e.from]].find(x=>x?.independent?.links.includes(q))
 return p?independent(p,q):''
}
function dispute(k){
 return (disputesBy[k]||[]).map(d=>'<section class="rethink">'+
 '<div class="between"><span class="kicker">争议与修正 · 编者对读</span>'+chip(d.tag,'amber')+'</div><h3>'+esc(d.title)+'</h3>'+
 '<dl class="study"><dt>当时为何可信</dt><dd>'+esc(d.prior)+'</dd><dt>什么改变了判断</dt><dd>'+esc(d.turn)+'</dd><dt>今天能说到哪一步</dt><dd>'+esc(d.verdict)+'</dd></dl>'+
 crossRefs([...d.links,...d.relations.map(id=>'r:'+id)],k)+'</section>').join('')
}
const disputeChip=m=>(disputesBy['m:'+m.id]||[]).map(q=>button('m',m.id,q.tag,'','nudge-debate')).join('')
function frontierBlock(b){
 const q=b.frontier
 if(!q)return ''
 return '<details class="open-direction" '+(S.openq===b.id?'open':'')+' data-field="'+esc(b.id)+'"><summary><span class="open-label">未解问题</span><span>'+esc(q.title)+'</span>'+icon('down',18)+'</summary>'+
 '<div class="question-read"><div><div class="kicker">现有证据与不同解释</div><p>'+esc(q.alternatives)+'</p><div class="kicker">什么证据能分辨 · 编者建议</div><p>'+esc(q.test)+'</p></div>'+
 '<div><div class="kicker">沿这些团队的工作继续读</div>'+pList(q.teams,29)+crossRefs(q.links)+(q.path?button('t',q.path,T[q.path].title,'book','link read-cross'):'')+'</div></div></details>'
}
function jumpQuestion(id){
 const b=B[id]
 if(!b)return
 nav('atlas',{...clears,a:b.area,b:id,openq:id})
 requestAnimationFrame(()=>$('.open-direction')?.scrollIntoView({block:'start'}))
}
function crossThemes(ps){
 const ids=idsOf(ps),qs=branches.filter(b=>b.frontier?.theme&&(!filterCount()||b.frontier.teams.some(k=>ids.has(k))))
 return qs.length?'<section class="focus-six"><div class="between"><h3>从交叉问题读起</h3><small>进入完整分支</small></div><div>'+qs.map(b=>'<button '+act('question',b.id)+'><small>'+esc(b.frontier.theme)+'</small><span>'+esc(b.frontier.title)+'</span>'+icon('right',15)+'</button>').join('')+'</div></section>':''
}
function sourceReading(s){
 const rows=D.reading.filter(t=>t.steps.some(a=>a.links?.includes('u:'+s.id)))
 return rows.length?crossRefs(rows.map(t=>'t:'+t.id)):''
}
function chooseShelf(s){return shelfBy[s]||shelves[0]}
function essayButton(t,i){
 return '<button class="essay" '+act('t',t.id)+'><span class="countcode">'+String(i+1).padStart(2,'0')+'</span><span><strong>'+esc(t.title)+'</strong><small>'+esc(t.question)+'</small></span>'+icon('right')+'</button>'
}
function essayPanel(asSheet=false){
 if(!D.reading.length)return ''
 const h=asSheet?readerHeader('科研品味 · '+D.reading.length+' 篇选题手记','科学家怎样做判断','<p class="lede">从一次为难的选择读起。每组先对读两篇，再看留下的争论。</p>'):section('精选阅读 · 科研判断',button('essays','','读选题手记','book','link'))
 if(!shelves.length)return '<section class="essays">'+h+D.reading.map(essayButton).join('')+'</section>'
 if(!asSheet)return '<section class="essays">'+h+'<div class="subjects-grid">'+shelves.map((item,i)=>'<button '+act('shelf',item.id)+'><span>0'+(i+1)+'</span><b>'+esc(item.title)+'</b><small>'+item.items.length+' 篇</small>'+icon('right',14)+'</button>').join('')+'</div></section>'
 const item=chooseShelf(S.sheet.split(':')[1])
 const choices=shelves.map((x,i)=>'<button '+act('shelf',x.id)+' aria-pressed="'+(x===item)+'"><span>0'+(i+1)+'</span>'+esc(x.title)+'</button>').join('')
 const rows=item.items.filter(k=>!item.pair.includes(k))
 return '<section class="essays grouped">'+h+'<div class="subjects-grid" role="group" aria-label="选择一种科研判断">'+choices+'</div>'+
 '<section class="shelf-note"><span class="kicker">先读这两篇 · 编者导读</span><p>'+esc(item.note)+'</p></section>'+
 '<div class="essay-items">'+item.pair.map((k,i)=>essayButton(T[k],i)).join('')+'</div>'+
 '<div class="shelf-tail"><h3>再看争议与证据</h3>'+crossRefs(item.cases.map(k=>'c:'+k))+'</div>'+
 '<section class="other-reads"><h3>同题选读</h3>'+rows.map((key,i)=>essayButton(T[key],i+2)).join('')+'</section></section>'
}
function essayEnd(t){
 const h=shelfBy[t.shelf],ids=h?h.items:D.reading.map(t=>t.id),idx=ids.indexOf(t.id),next=T[ids[(idx+1)%ids.length]]
 const twin=h?.pair.find(k=>k!==t.id&&k!==next.id)||h?.items.find(k=>k!==t.id&&k!==next.id)
 return (twin?'<div class="shelf-tail"><div class="kicker">换一组证据对读</div>'+crossRefs(['t:'+twin,...h.cases.slice(0,2).map(k=>'c:'+k)])+'</div>':'')+
 '<div class="actionrow">'+button('shelf',h?.id||'index','选题手记目录','book','sub')+button('t',next.id,'下一篇 · '+next.title,'right','sub next-essay')+'</div>'
}
function essayStep(s,j){
 return '<article><span class="countcode">'+String(j+1).padStart(2,'0')+'</span><h3>'+esc(s.title)+'</h3>'+
 (s.person?pLink(P[s.person],34):'<span class="outside-author">'+esc(s.byline)+'</span>')+
 '<p>'+esc(s.text)+'</p>'+(s.links?crossRefs(s.links):'')+
 (s.milestone?compactMilestone(M[s.milestone]):'')+(s.voice?button('v',s.voice,V[s.voice].date.slice(0,4)+' · '+V[s.voice].title,'voice','link'):'')+'</article>'
}
function readingDetail(t){
 const shelf=shelfBy[t.shelf]
 return readerHeader((shelf?.title||'研究选题手记')+' · 编者分析',t.title,'<p class="lede">'+esc(t.question)+'</p>')+
 '<p class="bodytext">'+esc(t.summary)+'</p><div class="essay-steps">'+t.steps.map(essayStep).join('')+'</div>'+
 (t.end?'<div class="insight"><span class="kicker">给自己的选题问题</span><p>'+esc(t.end)+'</p></div>':'')+essayEnd(t)+sources(t.sources||[],'延伸阅读')
}
document.addEventListener('toggle',e=>{
 const el=e.target
 if(!el.matches?.('details.open-direction')||!el.isConnected||el.open===(S.openq===el.dataset.field))return
 go({openq:el.open?el.dataset.field:''},{replace:true,silent:true,keep:true})
},true)


// 60-controls.js
let sheetOffsets=new Map(),lastSheet='',eraseOnRender=false
const fieldsOf=s=>Object.fromEntries(filterKeys.map(k=>[k,s[k]]))
function pop(k,params={}){
 if(k==='filters')temp={...fieldsOf(S),...params}
 else temp=params
 popup=k
 drawOverlay()
}
function closePop(){if(popup){popup='';drawOverlay()}}
function filterPanel(){
 return '<div id="draft"><div class="filter-grid">'+
 '<div><span>研究方向</span>'+select('field','研究方向',toOpts(areas),temp.field,'全部方向')+'</div>'+
 '<div><span>分支</span>'+select('branch','研究分支',toOpts(branches.filter(b=>!temp.field||b.area===temp.field)),temp.branch,'全部分支')+'</div>'+
 '<div><span>国家或地区</span>'+select('country','国家或地区',countries,temp.country,'全球')+'</div>'+
 '<div><span>学校或机构</span>'+select('site','学校与研究机构',locOpts(temp),temp.site,'全部机构')+'</div>'+
 '<div><span>任职关系</span>'+select('role','任职关系',roles,temp.role,'全部任职关系')+'</div>'+
 '<div><span>研究者</span>'+select('who','研究者',pOpts(),temp.who,'全部研究者')+'</div>'+
 '<div><span>实验室</span>'+select('lab','选择实验室',labOpts(),temp.lab,'全部实验室')+'</div>'+
 '<div><span>关键词</span><input class="plain-input" id="text-q" aria-label="关键词" placeholder="论文、方法、关键词" value="'+esc(temp.q)+'" maxlength="120"></div></div>'+
 '<div class="check-row"><label><input type="checkbox" id="draft-star" '+(temp.star?'checked':'')+'> 只看 <span class="gold">★</span> Star 人物</label><label><input type="checkbox" id="draft-emerge" '+(temp.young?'checked':'')+'> 新近建组</label><label><input type="checkbox" id="draft-agenda" '+(temp.agenda?'checked':'')+'> 有在研方向资料</label></div>'+
 '<div class="facet-head"><strong>交叉标签</strong> <small>同时满足 · 可多选</small></div><input id="tag-search" aria-label="查找交叉标签" class="plain-input" placeholder="输入标签名，如神经、空间组学" value="'+esc(temp.tagQuery||'')+'"><div class="draft-tags"></div></div>'+
 '<div class="modal-actions">'+button('draft-reset','','重置','reset','link')+button('apply','','应用筛选','','btn primary','id="apply-filters"')+'</div>'
}
function refillFilter(){
 const el=$('.draft-tags')
 if(!el)return
 const ps=selected(temp),ids=idsOf(ps)
 const present=zip(temp.tags),opts=uniq([...present,...allTags]).filter(t=>matches(norm(t),temp.tagQuery||''))
 const tagButtons=opts.map(t=>{
  const picked=present.includes(t),n=tagsIndex[t].filter(k=>ids.has(k)).length
  return '<button class="tag '+(picked?'active':'')+'" '+act('draft-tag',t)+' aria-pressed="'+picked+'" '+(!n&&!picked?'disabled':'')+'>'+esc(t)+(picked?icon('check',14):'<small>'+n+'</small>')+'</button>'
 })
 el.innerHTML=tagButtons.join('')||'<span class="soft">没有这个标签</span>'
 $('#apply-filters').textContent='查看 '+ps.length+' 位研究者'
}
function freshFilters(key=''){
 const pos=$('.dialog-body').scrollTop
 $('.dialog-body').innerHTML=filterPanel()
 refillFilter()
 $('.dialog-body').scrollTop=pos
 if(key)$('[data-input="'+key+'"]',$('#draft'))?.focus({preventScroll:true})
}
function searchShell(){
 const isFocus=popup==='find-focus',isCat=popup==='catalogue'
 const demo=isFocus?['Morgan','Blackburn','Miga','张','Mello']:['孟德尔','单细胞','跨组织调控','AI 遗传学','体细胞嵌合','孟德尔随机化']
 return '<div class="searchbox">'+icon('search',22)+'<input id="search-field" type="search" aria-label="查找条目" autocomplete="off" placeholder="'+(isFocus?'按中英文姓名查找有师承记录的人物':isCat?'搜标题、期刊、DOI 或作者':'人物、实验室、学校、方向、论文或 DOI')+'" value="'+esc(temp.query||'')+'" maxlength="160"></div>'+
 (isCat?'<div class="search-tools">'+select('src-kind','资料类型',sorted(uniq(D.sources.map(s=>s.type))),temp.type||'','全部资料类型')+'</div>':'<div class="example-search">'+demo.map(t=>button('example',t,t,'','tag')).join('')+'</div>')+
 '<div id="search-results" aria-live="polite"></div>'
}
function hit(a,id,title,sub='',image=''){
 return '<button class="hit" '+act(a,id)+'>'+(image||icon('right',16))+'<span><strong>'+esc(title)+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+icon('right',15)+'</button>'
}
function srcHit(s){return hit('u',s.id,s.title,[s.date,s.type,s.journal,s.doi,s.audit&&s.audit.status!=='none'&&s.audit.status!=='notice'?noticeName(s):''].filter(Boolean).join(' · '),icon('page',21))}
function searchNow(){
 const q=$('#search-field')?.value.trim()||'',spot=$('#search-results')
 if(!spot)return
 temp.query=q
 const f=s=>matches(s,q)
 const group=(label,results,make,n=5)=>{
  if(!results.length)return ''
  const max=temp.more===label||popup==='catalogue'||popup==='find-focus'?Math.min(results.length,80*(temp.pg||1)):n
  return '<div class="search-sec"><div class="between"><h3>'+esc(label)+' <small>'+results.length+'</small></h3>'+(results.length>max?button('more-hit',label,'查看更多','','link'):'')+'</div>'+results.slice(0,max).map(make).join('')+(results.length>max&&max>=80?button('more-hit',label,'显示更多','','sub'):'')+'</div>'
 }
 let res=''
 if(popup==='catalogue'){
  const entries=D.sources.filter(s=>(!temp.type||temp.type===s.type)&&f(uSearch[s.id])).sort((a,b)=>b.date.localeCompare(a.date,'zh-CN'))
  res=group('资料',entries,srcHit)
 }else if(popup==='find-focus'){
  const ps=selected().filter(p=>mentorSet.has(p.id)&&f(hay(p.name,p.aliases,p.zh,p.unit))).sort((a,b)=>a.name.localeCompare(b.name))
  res=group('可作焦点的人物',ps,p=>hit('tree-focus',p.id,personLabel(p),[p.zh?p.name:'',p.unit].filter(Boolean).join(' · '),avatar(p,35)))
 }else if(!q){
  res=(D.reading.length?group('选题手记',D.reading,t=>hit('t',t.id,t.title,t.question,icon('book',21)),4):'')+
   group('从人物出发',idList('hmendel hmcclintock rblack rking gteich epaabo gdurbin gduct'),p=>hit('p',p.id,personLabel(p),p.question,avatar(p,36)),6)
 }else{
  const exact=people.filter(p=>f(hay(p.name,p.zh,p.aliases,p.unit))).sort((a,b)=>Number(b.star)-Number(a.star))
  const ps=people.filter(p=>!exact.includes(p)&&f(baseSearch[p.id]))
  const ss=D.sources.filter(s=>f(uSearch[s.id]))
  const fields=areas.filter(a=>f(hay(a.name,a.question)))
  const b=branches.filter(o=>f(hay(o.name,o.question,o.text,openWords(o)))),tags=allTags.filter(t=>f(norm(t)))
  const locations=inst.filter(i=>f(siteSearch[i.id]))
  const ms=events.filter(m=>f(mSearch[m.id])),vs=voices.filter(v=>f(vSearch[v.id])),essays=D.reading.filter(t=>f(articleWords(t)))
  const rel=edges.filter(r=>f(relSearch[r.id])),allpeople=selected({...clears,q})
  res=(allpeople.length?'<div class="search-all">'+button('query',q,'查看所有相关研究者 · '+allpeople.length,'search','sub')+'</div>':'')+
   group('人物与实验室',exact,p=>hit('p',p.id,personLabel(p),[p.zh?p.name:'',p.unit].filter(Boolean).join(' · '),avatar(p,36)))+
   group('研究方向',fields,a=>hit('visit-area',a.id,a.name,a.question,mark(a)))+
   group('研究分支',b,b=>hit(b.frontier&&f(openWords(b))?'question':'visit-branch',b.id,b.name,b.frontier&&f(openWords(b))?b.frontier.title:A[b.area].name,mark(A[b.area])))+
   group('实验室选题演变',historyLabs.filter(l=>f(seriesWords(l.history))),l=>hit('p',l.history.person,l.history.title,l.name,avatar(P[l.history.person],34)),3)+
   group('交叉标签',tags,t=>hit('tag-spot',t,t,tagsIndex[t].length+' 位研究者',icon('cross',20)))+
   group('学校与机构',locations,i=>hit('i',i.id,i.name,i.en+' · '+i.city,icon('home',21)))+
   group('证据核查',checks.filter(c=>f(checkWords[c.id])),c=>hit('c',c.id,c.title,c.tag,icon('inspect',20)),3)+
   group('论文与其他来源',ss,srcHit,6)+
   group('里程碑',ms,m=>hit('m',m.id,m.title,m.year+' · '+B[m.branch].name,icon('time',20)))+
   group('选题手记',essays,t=>hit('t',t.id,t.title,t.question,icon('book',20)))+
   group('公开观点',vs,v=>hit('v',v.id,v.title,personLabel(P[v.person])+' · '+v.date,icon('voice',20)))+
   group('研究关系',rel,r=>hit('r',r.id,r.title,personLabel(P[r.from])+' · '+personLabel(P[r.to]),icon('link',21)))+
   group('相关人物',ps,p=>hit('p',p.id,personLabel(p),p.unit,avatar(p,36)))
 }
 spot.innerHTML=res||'<div class="nothing">未找到匹配项。可尝试姓氏、英文原题中的关键词或 DOI。</div>'
}
function permalink(){
 const u=new URL(location.href)
 u.hash=toHash(S);return u.href
}
function shareShell(){
 const code=toHash(S),local=location.protocol==='file:'
 return '<div class="share-body"><p>'+(local?'离线文件路径只在本机有效。若要分享给其他人，可把网页文件和下方视图代码一起发给对方。':'链接保存当前筛选、图谱视角和打开的条目。接收者需要具备此网站的访问权限。')+'</p>'+
 '<label>当前链接<input class="plain-input" readonly id="share-url" value="'+esc(permalink())+'"></label>'+button('copy','share-url','复制当前链接','copy','sub')+
 '<label>视图代码<input class="plain-input" readonly id="share-code" value="'+esc(code)+'"></label>'+button('copy','share-code','复制视图代码','copy','sub')+
 '<label>恢复他人分享的视图<input class="plain-input" id="shared-view" placeholder="粘贴以 #v= 开头的代码或完整链接"></label>'+button('restore','','打开此视图','arrow','btn primary')+'</div>'
}
function copyField(id){
 const el=document.getElementById(id),val=el.value
 const fallback=()=>{
  el.select()
  try{if(document.execCommand('copy'))return msg('已复制')}catch(_){}
  msg('已选中，请按 Ctrl / ⌘ + C 复制')
 }
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(val).then(()=>msg('已复制')).catch(fallback)
 else fallback()
}
function restoreView(){
 const raw=$('#shared-view').value.trim()
 if(!raw.includes('#'))return msg('请粘贴完整视图代码')
 const hash=raw.slice(raw.indexOf('#')+1),v=new URLSearchParams(hash).get('v')
 if(!Object.hasOwn(tabs,v))return msg('未识别此视图')
 history.pushState({depth:0},'','#'+hash)
 S=fromHash();popup='';render()
}
function drawOverlay(){
 const place=$('#overlay'),has=!!(popup||S.sheet),prev=$('.sheet-body')
 if(prev&&lastSheet)sheetOffsets.set(lastSheet,prev.scrollTop)
 const was=$('.veil')
 if(!was&&has)returnFocus=document.activeElement
 const originalSheet=lastSheet
 lastSheet=S.sheet;showTitle()
 for(const el of [$('#header'),$('#content'),$('#foot')])el.inert=has
 document.body.classList.toggle('locked',has)
 if(!has){
  place.replaceChildren()
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true})
  returnFocus=null
  return
 }
 const first=!!popup
 if(first){
  const titles={search:'全局搜索',filters:'组合筛选',share:'分享当前视图',catalogue:'资料目录','find-focus':'选择师承焦点'}
  const t=titles[popup],body=popup==='filters'?filterPanel():popup==='share'?shareShell():searchShell()
  place.innerHTML='<div class="veil center"><section class="dialog '+popup+'" role="dialog" aria-modal="true" aria-label="'+t+'"><div class="modal-head"><h2>'+t+'</h2>'+ib('close','','关闭','close')+'</div><div class="dialog-body">'+body+'</div></section></div>'
  if(popup==='filters')refillFilter()
  else if(popup!=='share')searchNow()
  ;($('#search-field')||$('.dialog button'))?.focus({preventScroll:true})
 }else{
  const typ=S.sheet.split(':')[0],title=Object.hasOwn(labels,typ)?labels[typ]:'详情'
  place.innerHTML='<div class="veil"><section role="dialog" aria-modal="true" aria-label="'+title+'" class="sheet"><div class="sheet-top"><div>'+((history.state?.depth||0)>1?button('back','','返回上条','left','link'):'')+'<span class="sheet-name">'+title+'</span></div><div>'+ib('search','','全局搜索','search')+ib('share','','分享这条记录','share')+ib('close','','关闭详情','close')+'</div></div><div class="sheet-body" tabindex="-1"><article class="story">'+getStory()+'<div class="end-story">'+button('top','','返回顶部','up','link')+button('close','','回到图谱','close','link')+'</div></article></div></section></div>'
  const body=$('.sheet-body')
  if(eraseOnRender)sheetOffsets.delete(S.sheet)
  eraseOnRender=false
  body.scrollTop=sheetOffsets.get(S.sheet)||0
  body.focus({preventScroll:true})
 }
}


// 90-start.js
function filterPatch(k,v){
 const patch={[k]:v}
 if(k==='country')patch.site=''
 if(k==='field'){patch.branch='';patch.a='';patch.b=''}
 if(k==='branch'&&v){patch.field=B[v].area;patch.a=B[v].area;patch.b=v}
 if(k==='site'&&v)patch.country=I[v].country
 if(k==='focus'||k==='who')patch.focus=v
 if(k==='year'){patch.start='';patch.end=''}
 if(k==='start'||k==='end')patch.year=''
 return patch
}
function refine(diff,top=false){
 go({geo:'',zoom:'',page:'',...diff},{keep:!top})
}
function toScope(key){
 const [v,id]=key.split(':')
 if(v==='tree'&&!mentorSet.has(id)){msg('尚未收录这位研究者的直接指导关系');return}
 nav(v,{...clears,who:v==='tree'?'':id,focus:v==='tree'?id:'',sort:v==='voices'||v==='time'?'asc':''})
}
function saveData(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:'application/json;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='genetics-atlas-'+D.meta.edited+'.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500)
}
function setTreeFocus(id){
 if(!mentorSet.has(id))return
 if(!fitsPerson(P[id]))nav('tree',{...clears,kind:S.kind,focus:id})
 else refine({focus:id})
}
function action(a,id,el){
 const [k,v]=id.split('|'),[view,x]=id.split(':')
 if(['p','i','m','v','r','t','u','c'].includes(a)){
  eraseOnRender=a+':'+id!==S.sheet
  if(mapAPI)mapAPI.commit()
  show(a,id);return
 }
 switch(a){
  case 'cnv-pick':chooseCNV(id,el);break
  case 'trial':updateRecalc(id,el);break
  case 'close':unshow();break
  case 'back':unshow(true);break
  case 'home':nav('atlas',clears);window.scrollTo(0,0);break
  case 'nav':nav(id);break
  case 'search':case 'catalogue':case 'filters':case 'find-focus':case 'share':
   if(a==='share'&&mapAPI&&!S.sheet)mapAPI.commit()
   pop(a);break
  case 'essays':eraseOnRender=false;show('essays','index');break
  case 'shelf':eraseOnRender=true;show('essays',id);break
  case 'question':jumpQuestion(id);break
  case 'historytoggle':refine({view:S.view==='history'?'':'history'});break
  case 'turns':refine({view:S.view==='turns'?'':'turns'});break
  case 'about':show('about','methods');break
  case 'checks':show('checks','overview');break
  case 'check-group':filterChecks({checkset:id},el);break
  case 'check-reset':filterChecks({checkset:'',checkq:''},el);break
  case 'proof-time':nav('time',{...clears,mode:'checks'});break
  case 'copy':copyField(id);break
  case 'restore':restoreView();break
  case 'download':saveData();break
  case 'cross':refine({cross:S.cross?'':'1',panel:''});break
  case 'cross-to':refine({field:id,branch:'',a:id,b:'',cross:''},true);break
  case 'global-star':refine({star:S.star?'':'1'});break
  case 'young':refine({young:S.young?'':'1'});break
  case 'remove-filter':removeFilter(k,id.slice(k.length+1));break
  case 'reset':nav(S.v,{...clears,cross:S.cross});break
  case 'next-route':
   if(Routes[id]){go({route:id,b:Routes[id].branch},{keep:true});$('.next-route')?.focus({preventScroll:true})}
   break
  case 'area':refine({a:id,b:'',panel:''});break
  case 'branch':refine({b:id,a:B[id].area,panel:''});break
  case 'branch-nav':nav(view,{...clears,field:B[x].area,branch:x,sort:view==='time'?'asc':''});break
  case 'site-nav':nav(view,{...clears,site:x,country:I[x].country});break
  case 'site-branch':nav('labs',{...clears,site:view,country:I[view].country,field:B[x].area,branch:x});break
  case 'visit-branch':nav('atlas',{...clears,b:id,a:B[id].area});break
  case 'visit-area':nav('atlas',{...clears,a:id});break
  case 'tag-spot':nav('atlas',{...clears,tags:id,cross:'1'});break
  case 'toggle-tag':refine({...tagDiff(id),tagmode:$('.extra-tags')?.open?'1':'',cross:'1'},!S.cross);break
  case 'clear-tags':refine({tags:''});break
  case 'jump':document.getElementById(id)?.scrollIntoView({block:'start',behavior:'smooth'});break
  case 'switch':{
   const extra=k==='mode'?{start:'',end:'',year:''}:{}
   refine({[k]:v,...extra});break
  }
  case 'more':go({page:String((+S.page||1)+1)},{keep:true});break
  case 'voices-person':nav('voices',{...clears,who:id,sort:'asc'});break
  case 'decade':refine(S.start===k&&S.end===v?{start:'',end:'',year:''}:{start:k,end:v,year:''});break
  case 'all-years':refine({start:'',end:'',year:''});break
  case 'labtime':nav('time',{...clears,lab:id,sort:'asc',view:L[id].history?'history':''});break
  case 'scope':toScope(id);break
  case 'anchor':{
   const body=$('.sheet-body'),anchor=document.getElementById('anchor-'+id)
   if(anchor)body.scrollTo({top:body.scrollTop+anchor.getBoundingClientRect().top-body.getBoundingClientRect().top-68,behavior:'smooth'})
   break
  }
  case 'top':$('.sheet-body')?.scrollTo({top:0,behavior:'smooth'});break
  case 'map-close':mapAPI?.hide();break
  case 'zoom':mapAPI?.zoom(id);break
  case 'marker':mapAPI?.group(id);break
  case 'cluster':mapAPI?.cluster(id);break
  case 'locate':mapAPI?.focus(id);break
  case 'tree-focus':setTreeFocus(id);break
  case 'tree-zoom':treeAPI?.(id);break
  case 'draft-reset':temp={...clears};freshFilters();break
  case 'draft-tag':Object.assign(temp,tagDiff(id,temp));refillFilter();break
  case 'apply':{
   refine({...fieldsOf(temp),a:temp.field,b:temp.branch,focus:temp.who||'',panel:''},true);break
  }
  case 'example':$('#search-field').value=id;temp.pg=0;temp.more='';searchNow();$('#search-field').focus();break
  case 'more-hit':{
   temp.pg=temp.more===id?(temp.pg||1)+1:1;temp.more=id
   const y=$('.dialog-body').scrollTop;searchNow();$('.dialog-body').scrollTop=y;break
  }
  case 'query':nav('labs',{...clears,q:id});break
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(el){e.preventDefault();action(el.dataset.act,el.dataset.id||'',el);return}
 if(e.target.classList.contains('veil'))unshow()
 if(e.target.closest('a.skip')){e.preventDefault();$('#content').focus()}
})
document.addEventListener('change',e=>{
 const el=e.target,id=el.dataset.input
 if(id){
  if(id==='src-kind'){temp.type=el.value;temp.pg=1;searchNow();return}
  const patch=filterPatch(id,el.value)
  if(el.closest('#draft')){Object.assign(temp,patch);freshFilters(id)}
  else refine(patch)
 }
 if(el.id==='draft-star'||el.id==='draft-emerge'||el.id==='draft-agenda'){temp[el.id==='draft-star'?'star':el.id==='draft-agenda'?'agenda':'young']=el.checked?'1':'';refillFilter()}
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='search-field'){temp.more='';temp.pg=1;searchNow()}
 if(el.id==='case-find'&&!e.isComposing)filterChecks({checkq:el.value},el)
 if(el.id==='text-q'){temp.q=el.value.trim();refillFilter()}
 if(el.id==='tag-search'){temp.tagQuery=el.value.trim();refillFilter()}
})
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return
 const el=e.target
 if(e.key==='Escape'){
  if(popup||S.sheet){e.preventDefault();unshow(true)}
  else mapAPI?.hide()
  return
 }
 if(e.key==='/'&&!el.closest('input,select,textarea,[contenteditable]')){e.preventDefault();pop('search');return}
 if(e.key==='Tab'&&$('.veil')){
  const a=$$('.veil button:not(:disabled),.veil input,.veil select,.veil summary,.veil a[href],.veil [tabindex="0"]').filter(el=>el.getClientRects().length)
  const first=a[0],last=a.at(-1)
  if(!first)return
  if(e.shiftKey&&(el===first||!a.includes(el))){e.preventDefault();last.focus()}
  if(!e.shiftKey&&el===last){e.preventDefault();first.focus()}
 }
 if(el.id==='search-field'&&['Enter','ArrowDown'].includes(e.key)){
  const first=$('.hit')
  if(first){e.preventDefault();if(e.key==='Enter')first.click();else first.focus()}
 }
 if(el.classList?.contains('hit')&&['ArrowUp','ArrowDown'].includes(e.key)){
  const a=$$('.hit'),i=a.indexOf(el)
  e.preventDefault()
  if(e.key==='ArrowUp')(a[i-1]||$('#search-field')).focus();else (a[i+1]||el).focus()
 }
 if(e.key==='Enter'&&el.id==='shared-view')restoreView()
 if(el.id==='case-find'&&e.key==='Enter'){e.preventDefault();$('#check-results .case-card')?.click()}
 if(e.key==='Enter'&&el.id==='text-q')$('#apply-filters').click()
})
const views={atlas:atlasView,map:mapView,tree:treeView,labs:labsView,voices:voicesView,time:timeView}
function render(keep=false){
 const y=keep?window.scrollY:0,navScroll=$('nav')?.scrollLeft||0
 release();release=()=>{}
 header()
 if(keep&&$('nav'))$('nav').scrollLeft=navScroll
 $('#content').innerHTML=views[S.v](selected())
 const hook=({map:initMap,tree:initTree,atlas:drawThreads})[S.v]
 if(hook)release=hook()||release
 drawOverlay()
 window.scrollTo(0,y)
}
function onChange(){
 const last=S;S=fromHash()
 popup=''
 if(toHash({...last,sheet:''})===toHash({...S,sheet:''})){drawOverlay();return}
 render(false)
 if(!S.sheet&&S.v==='atlas'&&S.openq&&S.openq!==last.openq)requestAnimationFrame(()=>$('.open-direction[open]')?.scrollIntoView({block:'start'}))
}
window.addEventListener('popstate',onChange)
window.addEventListener('hashchange',()=>{if(toHash(fromHash())!==toHash(S))onChange()})
S=fromHash()
render()
if(!S.sheet&&S.v==='atlas'&&S.openq)requestAnimationFrame(()=>$('.open-direction[open]')?.scrollIntoView({block:'start'}))

})();