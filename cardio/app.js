'use strict'
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s))
const E = (s = '') =>
  String(s).replace(
    /[&<>"']/g,
    (a) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[a],
  )
const { labs, fields: F, groups: G, edges: R, events: A, voices: V, institutions: O, stories: S } = data,
  L = Object.fromEntries(labs.map((l) => [l.id, l])),
  X = Object.fromEntries(A.map((e) => [e.id, e]))
const uniq = (a) => [...new Set(a)],
  sort = (a, b) => a.localeCompare(b, 'zh-Hans-CN'),
  num = (n) => String(n).padStart(2, '0')
const isTree = (r) => ['博士', '博士后', '共同指导', '科研训练', '硕士', '研究指导'].includes(r.type)
const family = R.filter(isTree)
const pane = $('#panel'),
  main = $('#main')
const icons = {
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  person: 'M12 12a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2M3 22a9 8 0 0 1 18 0',
  search: 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  share: 'M9 8l3-3 3 3M12 5v11M7 11H4v10h16V11h-3',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  next: 'M9 5l7 7-7 7',
  back: 'M15 5l-7 7 7 7',
  close: 'M5 5L19 19M19 5L5 19',
  filter: 'M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6m8 4v6',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  tree: 'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
  out: 'M6 18 18 6M7 6h11v11',
  book: 'M2 4q5-1 10 2 5-3 10-2v15q-6-1-10 2-5-3-10-2zM12 6v15',
  star: 'M12 2l3 6.6 7.2.9-5.3 5 .9 7.1-5.8-3.4-6 3.4 1.2-7.1-5.4-5 7.1-.9z',
  logo: 'M2 12h5l2.4-7 4.4 14 2.6-7H22',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  pin: 'M12 22Q4 15 4 10a8 8 0 1 1 16 0q0 5-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  link: 'M9 15l6-6M9 7l2-2a5.7 5.7 0 0 1 8 8l-2 2M15 17l-2 2a5.7 5.7 0 0 1-8-8l2-2',
  list: 'M4 5h16M4 12h16M4 19h16',
}
const icon = (s, size = 17) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" aria-hidden="true"><path d="${icons[s]}"/></svg>`
const btn = (action, arg, txt, cl = '', title = '') =>
  `<button data-do="${action}" data-id="${E(arg)}" class="${cl}" ${title ? `aria-label="${E(title)}" title="${E(title)}"` : ''}>${txt}</button>`
const ext = (url, t = '查看原文') =>
  /^https?:\/\//.test(url)
    ? `<a class="ext" href="${E(url)}" target="_blank" rel="noreferrer">${E(t)} ${icon('out', 14)}</a>`
    : ''
const empty = (s = '当前条件下没有记录') =>
  `<div class="empty">${s} ${btn('clear', '', '清除筛选', 'subtle')}</div>`
const av = (id, size = 36) =>
  `<span class="face" style="--s:${size}px">${pictures[id] ? `<img data-pic="${id}" alt="${E(L[id].name)}">` : icon('person', Math.round(size * 0.62))}</span>`
const star = (id) => (L[id].star ? '<span class="gold" title="编辑精选">★</span>' : '')
const short = (id) => L[id].name.match(/^[\u3400-\u9fff ]{2,}/)?.[0].trim() || L[id].name
const person = (id, s = 28) => btn('lab', id, av(id, s) + `<span>${E(short(id))} ${star(id)}</span>`, 'person')
const orgbtn = (o) => btn('org', o, icon('pin', 14) + E(o), 'orglink')
const faces = (ids, n = 5, s = 32) =>
  `<div class="facepile">${ids
    .slice(0, n)
    .map((id) => btn('lab', id, av(id, s), 'facebtn', L[id].name))
    .join('')}</div>`
const fieldBtn = (f) => btn('field', f, `<i style="background:${F[f].color}"></i>${F[f].name}`, 'field')
const options = (vals, sel, label) =>
  `<option value="">${label}</option>` +
  vals
    .map((v) => {
      let [k, t] = Array.isArray(v) ? v : [v, v]
      return `<option value="${E(k)}" ${sel == k ? 'selected' : ''}>${E(t)}</option>`
    })
    .join('')
const select = (k, vals, sel, label) =>
  `<select aria-label="${label}" data-key="${k}">${options(vals, sel, label)}</select>`
const tabs = (key, opts, active, cl = 'tabs') =>
  `<div class="${cl}">${opts.map(([v, t]) => btn(key, v, t, String(active) === v ? 'chosen' : '')).join('')}</div>`
const navs = [
  ['home', '方向图谱'],
  ['read', '研究深读'],
  ['judge', '科学家的判断'],
  ['map', '机构地图'],
  ['tree', '学术师承'],
  ['labs', '实验室'],
  ['time', '时间轴'],
  ['voice', '公开观点'],
]
const homeNav = [
  ['overview', '方向总览'],
  ['branch', '研究分支'],
  ['cross', '交叉领域'],
  ['connections', '研究联系'],
]
const filters = ['field', 'also', 'tags', 'country', 'org', 'star', 'status', 'q', 'who']
const yearMax = Math.max(...A.map((e) => e.year))
const aff = (l) => [[l.org, l.city, l.country, l.status, l.url], ...(l.concurrent || []), ...(l.past || [])]
const current = (a) => a[3] === '现任' || a[3].startsWith('现任 ·')
const holds = (l, o) => aff(l).some((a) => a[0] === o && current(a))
const orgLabs = (o) => labs.filter((l) => aff(l).some((a) => a[0] === o))
const names = Object.keys(O).sort(sort),
  countries = uniq(names.map((k) => O[k].country)).sort(sort)
const taglist = uniq(labs.flatMap((l) => l.tags)).sort(
  (a, b) =>
    labs.filter((l) => l.tags.includes(b)).length - labs.filter((l) => l.tags.includes(a)).length || sort(a, b),
)
const norm = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[\s.,()（）·_\-、'’]/g, '')
const es = new Map(A.map((e) => [e, norm(Object.values(e).join(' ')+' '+(e.preprint?.title||'')+' '+(e.preprint?.doi||''))])),
  rel = (e, id) => e.people.includes(id)
const matches = (s, q) =>
  q
    .trim()
    .split(/\s+/)
    .every((t) => s.includes(norm(t)))

  // 深读以稳定的短编号引用研究、观点和补充材料，不按人复制论文。
  const books=data.readings||[], bk=new Map(books.map(c=>[c.id,c]))
  const more=data.notes||{},sourceIndex=new Map([...A,...V,...Object.values(more)].map(v=>[v.id,v]))
  const chapterIDs=c=>[...c.people,...(c.also||[])]
  const bookRefs=c=>uniq([c.clinic,...c.steps,c.choice,...(c.compare?.rows||[]),...(c.plate?[c.plate]:[]),...(c.demo?[c.demo]:[])].flatMap(s=>s.refs))
  const faceted=uniq(books.flatMap(c=>c.tags)).sort((a,b)=>books.filter(c=>c.tags.includes(b)).length-books.filter(c=>c.tags.includes(a)).length)
  const bookText=new Map(books.map(c=>[c,norm([c.title,c.place,c.deck,c.tags,c.search,c.lesson,c.next,c.clinic.body,c.clinic.heading,JSON.stringify(c.steps),JSON.stringify(c.choice),JSON.stringify(c.compare),JSON.stringify(c.plate),JSON.stringify(c.demo),chapterIDs(c).map(i=>L[i].name),bookRefs(c).map(id=>{let r=sourceIndex.get(id);return [r.title,r.originalTitle,r.doi,r.type,r.summary,r.loc,r.journal,r.authors,r.source,r.url,r.id,r.date,r.year,r.preprint?.title,r.preprint?.doi]})].join(' '))]))
  const savedKey='cardio-atlas.library.1'
  let saved=new Set()
  try{const s=JSON.parse(localStorage.getItem(savedKey)||'[]');if(Array.isArray(s))saved=new Set(s.filter(id=>bk.has(id)))}catch{}
  const rnum=c=>num(books.indexOf(c)+1)
  const smallMark=(c,full=false)=>btn('rSave',c.id,`${icon('bookmark',16)}<span>${saved.has(c.id)?'已收藏':full?'收藏文章':'收藏'}</span>`,'savebtn'+(saved.has(c.id)?' kept':''),saved.has(c.id)?'取消收藏':'收藏本文到本地')
  const rbtn=(c,cls='result',label)=>btn('rOpen',c.id,`<span>${icon('book',15)} ${E(label||c.title)}</span>${icon('next',14)}`,cls)
  const markedBooks=(a,t='相关深读')=>a.length?`<div class="markedBooks"><small>${t}</small>${a.map(c=>rbtn(c,'markedLink')).join('')}</div>`:''
  const forPerson=i=>books.filter(c=>chapterIDs(c).includes(i))
  const forSource=id=>books.filter(c=>bookRefs(c).includes(id))
  const forStory=s=>books.filter(c=>s.steps.some(x=>x[2].some(id=>bookRefs(c).includes(id))))
  const deckText=s=>String(s).split('\n').map(p=>`<p>${E(p)}</p>`).join('')
  const homeReads=uniq(['maastricht','beat','collateral','triggers','beta','bench','quebec','ppcm','shah',...books.map(c=>c.id)]).map(i=>bk.get(i)).filter(Boolean)
  function newFeature(){
    if(!homeReads.length)return feature()
    let c=homeReads[story%homeReads.length]
    let teaser=c.teaser||c.deck.split(/(?<=。|？|！)/)[0]
    return `<div class="row"><span class="kicker">${icon('book',15)} 研究深读</span>${btn('view','read',`全部 ${books.length} 篇 ${icon('next',13)}`,'subtle')}</div>${btn('rOpen',c.id,`<h3>${E(c.title)}</h3><p>${E(teaser)}</p>`,'feattext')}<div class="row">${btn('rOpen',c.id,`开始阅读 ${icon('arrow',16)}`,'textlink')}<div class="inline">${btn('prevStory','',icon('back',15),'circ','上一篇')}<small class="serial">${num(story+1)} / ${num(homeReads.length)}</small>${btn('nextStory','',icon('next',15),'circ','下一篇')}</div></div>`
  }
  function shortShelf(){
    const cs=['triggers','bench','troponin'].map(i=>bk.get(i)).filter(Boolean)
    return `<div class="row below hShelf"><h2>实验室里的选择</h2><div class="row">${btn('view','judge','科学家的判断 '+icon('arrow',14),'textlink')}${shelves('taste')}${shelves('bed')}${shelves('paths')}${btn('stories','','专题选读 '+icon('next',14),'subtle')}</div></div><div class="leadGrid">${cs.map(c=>btn('rOpen',c.id,`<small>${E(c.place)}</small><h3>${E(c.title)}</h3><p>${E(c.teaser||c.clinic.heading)}</p><span class="readNow">读全文 ${icon('arrow',14)}</span>`,'leadItem')).join('')}</div>`
  }
  const topicColors=['#973c32','#236861','#8b6233','#3b647d','#725371']
  function rColor(c){let i=G.findIndex(g=>g.fields.includes(L[c.people[0]].fields[0]));return topicColors[i]||topicColors[0]}
  function readingTile(c,mode){
    const clinical=mode==='bed', choose=mode==='idea', focus=clinical?'clinic':choose?'choice':''
    const title=clinical?c.clinic.heading:choose?c.choice.prompt:c.title
    const intro=clinical?c.clinic.body:choose?c.title:c.deck
    const label=clinical?c.clinic.kind:choose?c.tags[0]+' · '+c.place:c.place
    return `<section class="listing ${mode}" style="--ink:${rColor(c)}">
      <div class="listHead"><span class="issueNo">${rnum(c)}</span><span>${E(label)}</span>${smallMark(c)}</div>
      ${btn('rOpen',c.id+(focus?'.'+focus:''),`<h2>${E(title)}</h2><p>${E(intro)}</p>`,'listingTitle')}
      <div class="row listingTail">${choose||clinical?`<small>${E(c.place)}</small>`:faces(c.people,4,32)}
      ${btn('rOpen',c.id+(focus?'.'+focus:''),(clinical?'读这段经历':choose?'比较方案':'进入深读')+' '+icon('arrow',15),'readNow')}</div></section>`
  }

  const paths=data.paths||[]
  const pathById=id=>paths.find(p=>p.id===id)
  function pathSection(p,chosen){
    const pos=paths.indexOf(p)
    return `<section class="threadCard" data-path="${p.id}" style="--ink:${topicColors[pos%topicColors.length]}">
    <div class="rCategory">串读 ${num(pos+1)}　/　${p.stops.length} 站</div><h2>${E(p.title)}</h2><p>${E(p.intro)}</p>
    <ol>${p.stops.map((s,k)=>{
      let c=bk.get(s.book),full=p.id+'.'+c.id,here=chosen.includes(c)
      return `<li><span class="tNumber">${k+1}</span><div class="pathStop">
        ${btn('rPath',full,E(c.title),'tTitle')}${here?'':'<small class="tExtra">延伸阅读</small>'}
        <p>${E(s.lead)}</p>
        ${btn('rPath',full+'.'+s.at,'定位到这段 '+icon('arrow',14),'tStep')}
        </div></li>`
    }).join('')}</ol>
    <details><summary>读完以后，试着想一想 ${icon('next',14)}</summary><p>${E(p.after)}</p></details>
    </section>`
  }
  function pathStrip(c,end=false){
    const p=pathById(st.path)
    const step=p?.stops.findIndex(s=>s.book===c.id)??-1
    if(step<0)return ''
    let next=p.stops[step+1],prev=p.stops[step-1]
    const jump=(it,name)=>btn('rPath',p.id+'.'+it.book+'.'+it.at,name,'tJump',bk.get(it.book).title)
    return `<section class="pathStrip"><div class="row"><span>串读 ${num(paths.indexOf(p)+1)}　·　第 ${step+1} / ${p.stops.length} 站</span><div class="inline">${prev?jump(prev,icon('back',14)+'上一站'):''}${next?jump(next,'下一站'+icon('next',14)):btn('rIndex','','串读目录 '+icon('arrow',14),'tJump')}</div></div><b>${E(p.title)}</b>
      <p>${E(end?(next?'下一站 · '+next.lead:p.after):p.stops[step].lead)}</p>
      ${end&&next?jump(next,E(bk.get(next.book).title)+icon('arrow',14)):''}
    </section>`
  }
  function pathArrow(c){
    const p=pathById(st.path)
    let i=p?.stops.findIndex(s=>s.book===c.id)??-1
    if(i<0)return ''
    const v=p.stops[i+1]
    return v?btn('rPath',p.id+'.'+v.book+'.'+v.at,'串读下一站 '+icon('arrow',13),'goNext',bk.get(v.book).title):btn('rIndex','','返回串读目录 '+icon('arrow',13),'goNext')
  }

  const decisions=data.decisions||[]
  const voiceById=new Map(V.map(v=>[v.id,v]))
  const vYear=v=>/^\d{4}/.test(String(v.date||v.year))?String(v.date||v.year).slice(0,4):'未署日期'
  const dated=v=>vYear(v)!=='未署日期'
  const voiceByDate=(a,b,dir=1)=>Number(dated(b))-Number(dated(a))||dir*sort(a.date,b.date)
  const dIndex=new Map(decisions.map(x=>[x,norm(['学术品味',JSON.stringify(x),x.cases.map(z=>L[voiceById.get(z.voice).person].name)].join(' '))]))
  function ideaLinks(fn){
    const items=decisions.filter(o=>o.cases.some(z=>fn(voiceById.get(z.voice)))||(o.more||[]).some(id=>fn(voiceById.get(id))))
    return items.length?`<div class="markedBooks"><small>学术品味 · 对读</small>${items.map(o=>btn('rDecide',o.id,`<span>${E(o.title)}</span>${icon('arrow',15)}`,'markedLink')).join('')}</div>`:''
  }
  function decisionSection(x,cards){
    const i=decisions.indexOf(x)
    return `<section class="decision" data-decision="${x.id}" style="--ink:${topicColors[i%topicColors.length]}">
      <div class="row"><div class="rCategory">对读 ${num(i+1)}　/　${E(x.theme)}</div>${btn('dShare',x.id,icon('share',17),'dAction','分享这组对读')}</div>
      <h2>${E(x.title)}</h2>
      <div class="dCases">${x.cases.map(z=>{
        const v=voiceById.get(z.voice),c=bk.get(z.book),who=v.person
        return `<section><div class="row">${person(who,40)}<small>${E(v.date)}</small></div>
          <h3>${E(z.label)}</h3><p>${E(z.note)}</p>
          <div class="dBtns">${btn('voice',V.indexOf(v),icon('book',15)+' 本人材料','subtle',v.type+' · '+v.title)}${btn('rScene',x.id+'.'+c.id+'.'+z.at,(cards.includes(c)?'读这段经历':'延伸阅读')+' '+icon('arrow',14),'textlink','阅读《'+c.title+'》')}</div></section>`
      }).join('')}</div>
      <div class="dNotes"><div class="rCategory">编者对读</div><p>${E(x.thought)}</p>
      <div class="dThink">${E(x.ask)}</div></div>
      ${(x.more||[]).length?'<div class="dMore"><span>再听一段</span>'+x.more.map(id=>{const v=voiceById.get(id);return btn('voice',V.indexOf(v),E(short(v.person).split(' ').at(-1))+' · '+E(v.title)+' '+icon('next',13),'dOutside')}).join('')+'</div>':''}
    </section>`
  }
  function focusDecision(i){
    const target=$$('.decision').find(e=>e.dataset.decision===i)
    if(!target)return
    scrollTo(0,scrollY+target.getBoundingClientRect().top-$('#nav').offsetHeight-16)
  }
  const readTabs=[['lab','实验室历程','历程'],['taste','学术品味','品味'],['bed','临床现场','临床'],['idea','选题练习','练习'],['paths','问题串读','串读'],['saved','我的收藏','收藏']]
  const rLabel=s=>readTabs.find(t=>t[0]===s)?.[1]||'研究深读'
  const rContext=()=>({shelf:st.shelf,lens:st.lens,by:st.by,dec:st.dec})
  const shelves=(name)=>btn('rJumpShelf',name,rLabel(name)+' '+icon('arrow',14),'textlink')
  function tableOfContents(){
    const mode=readTabs.some(t=>t[0]===st.shelf)?st.shelf:'lab'
    const sel=faceted.includes(st.lens)?st.lens:''
    const roles=[['family','患者与家人'],['rounds','医生与团队'],['records','病历与临床研究']]
    const by=mode==='bed'&&roles.some(z=>z[0]===st.by)?st.by:''
    const cards=books.filter(c=>(!sel||c.tags.includes(sel))&&(!by||c.clinic.view===by)&&(mode!=='saved'||saved.has(c.id))&&chapterIDs(c).some(id=>set.has(id)))
    let tabsHTML=tabs('rShelf',readTabs.map(([id,t,m])=>[id,`<span class="fullTab">${t}</span><span class="miniTab">${m}</span>`]),mode,'tabs readTabs')
    let hints={taste:'回到两位研究者做决定的那一刻。先读两人的公开讲述，再看编者的分析。',paths:'跟着同一个问题走进不同实验室。点标题读全篇，或跳到最值得对照的那一段。',lab:'从当年的病例、访谈与失败的尝试读起，看一组人怎样决定下一个问题。',bed:'先听患者、家人和医生怎样讲述各自的经历，再回到研究。点进正文可以核对每段经历的出处。',idea:'停在团队作决定的那一刻。逐个比较可选方案，然后对照研究者当时的选择。',saved:'收藏与保存的笔记仅在当前浏览器中。笔记可以导出，分享位置时不会附带。'}
    let entries=cards,unit='篇',scope='',listing=''
    if(mode==='paths'){
      entries=paths.filter(p=>p.stops.some(s=>cards.includes(bk.get(s.book))))
      unit='条'
      if(entries.length&&cards.length!==books.length)scope='<p class="threadHint">显示含匹配文章的路线，保留前后相关篇目供延伸阅读。</p>'
      listing=`<div class="threadGrid">${entries.map(p=>pathSection(p,cards)).join('')}</div>`
    }else if(mode==='taste'){
      entries=decisions.filter(x=>x.cases.some(z=>cards.includes(bk.get(z.book))&&set.has(voiceById.get(z.voice).person)))
      unit='组'
      if(entries.length>1)scope=`<div class="dTopics">${entries.map(o=>btn('rSelectDecision',o.id,E(o.theme),'rTag')).join('')}</div>`
      if(entries.length&&cards.length!==books.length)scope+='<p class="threadHint">每组至少一名研究者符合筛选，保留另一人的材料供对照。</p>'
      scope=btn('view','judge','进入「科学家的判断」 · 先自己选，再读后来的证据 '+icon('arrow',14),'textlink jLead')+scope
      listing=`<div class="decisionsList">${entries.map(o=>decisionSection(o,cards)).join('')}</div>`
    }else{
      if(mode==='bed')scope=`<div class="dTopics">${[['','全部视角'],...roles].map(([k,t])=>btn('rBy',k,t,'rTag'+(by===k?' on':''))).join('')}</div>`
      listing=`<div class="listGrid">${cards.map(c=>readingTile(c,mode)).join('')}</div>`
    }
    return `<div class="readIndex">${heading('研究深读','LAB HISTORIES',hints[mode])}
      <div class="readTools">${tabsHTML}<div class="toolSelect">${select('lens',faceted,sel,'全部主题')}${fieldSelect()}<small>${entries.length} ${unit}</small></div></div>${scope}
      ${mode==='saved'?memoShelf():''}
      ${entries.length?listing:`<div class="empty">${mode==='saved'&&!saved.size?'还没有收藏。点文章旁的书签即可保留。':`没有匹配的深读。${btn('rClear','','清除筛选','textlink')}`} ${btn('rReset','','浏览全部深读','textlink')}</div>`}
      <div class="shortLink"><div><h3>专题选读</h3><p>沿着问题线索，快速查阅有关联的研究。</p></div>${btn('stories','',`浏览 ${S.length} 篇短导读 ${icon('arrow',16)}`,'textlink')}</div></div>`
  }
  function sourceRow(id,no){
    const v=sourceIndex.get(id),ev=X[id],vi=V.indexOf(v),url=v.source||v.url
    const loc=(v.loc||v.journal||'')
    return `<div class="rRef"><span>${num(no+1)}</span><div><small>${E(v.date||v.year)} · ${E(v.type)}${v.person?' · '+E(short(v.person)):''}</small>
    ${ev?btn('event',id,E(titleOf(ev))+' '+icon('next',14),'rRefTitle'):vi>=0?btn('voice',vi,E(v.title)+' '+icon('next',14),'rRefTitle'):`<b class="rRefTitle">${E(v.title)}</b>`}
    ${v.originalTitle?`<div class="srcOriginal">${E(v.originalTitle)}</div>`:''}${loc?`<div class="srcLoc">${E(loc)}</div>`:''}
    <div class="inline wrapline">${ext(url,'原始出处')}${v.doi?ext('https://doi.org/'+v.doi,'DOI'):''}${v.preprint?ext(v.preprint.url,'此前预印本'):''}${ev?btn('event',id,'研究详情','subtle'):vi>=0?btn('voice',vi,'观点与解读','subtle'):''}</div></div></div>`
  }
  function evidence(c,refs){
    const nums=bookRefs(c)
    return `<div class="rEvid">${refs.map(id=>{
      let r=sourceIndex.get(id),name=r.originalTitle&&X[id]?titleOf(r):r.title
      let by=r.person?short(r.person).split(' ').at(-1)+' · ':r.journal?String(r.journal).slice(0,29)+' · ':''
      const s=by+vYear(r)+(r.person?' '+(r.type.includes('访谈')?'访谈':'观点'):!by?' '+r.type:'')
      return btn('rProof',c.id+'.'+id,`<i>${num(nums.indexOf(id)+1)}</i>${E(s)}`,'sourceBadge',name)
    }).join('')}</div>`
  }

  const noteSearch=Object.values(more).map(s=>[s,norm([s.title,s.originalTitle,s.id,s.loc,s.doi,s.url,s.type,s.authors,s.date].filter(Boolean).join(' ')),forSource(s.id)[0]])
  function findNoteRow([s,_,c]){
    const info=`<small>${E(s.type)}</small><span>${E(s.title)}</span>`
    return c?btn('rProof',c.id+'.'+s.id,info,'result'):ext(s.url,s.title)
  }
  function citingSections(id){
    return forSource(id).map(c=>{
      const where=[['clinic',c.clinic.heading,c.clinic],...c.steps.map((s,j)=>['s'+(j+1),s.heading,s]),
        ['choice','选题练习',c.choice],['plate',c.plate?.title,c.plate],['demo',c.demo?.heading||c.demo?.title,c.demo],['compare',c.compare?.heading,{refs:c.compare?.rows.flatMap(r=>r.refs)}]]
        .filter(a=>a[2]?.refs?.includes(id))
      return `<div class="markedBooks"><small>${E(c.title)}</small>${where.map(([at,t])=>btn('rOpen',c.id+'.'+at,`<span>${E(t||'阅读正文')}</span>${icon('next',14)}`,'markedLink')).join('')}</div>`
    }).join('')
  }
  function branchReading(f,ls){
    const people=new Set(ls.map(l=>l.id))
    const many=books.filter(c=>chapterIDs(c).some(id=>people.has(id))).sort((a,b)=>Number(b.people.some(i=>people.has(i)))-Number(a.people.some(i=>people.has(i))))
    if(!many.length)return ''
    return `<div class="row below"><h3>实验室历程</h3>${btn('fr',f,`阅读 ${many.length} 篇 ${icon('arrow',15)}`,'textlink')}</div><div class="markedBooks branchReading">${many.slice(0,3).map(c=>rbtn(c,'markedLink')).join('')}</div>`
  }
  function refsPane(key){
    let [id,ref]=key.split('.'), c=bk.get(id)
    const all=bookRefs(c)
    const rows=ref&&all.includes(ref)?[ref]:all
    return `<div class="kicker">研究深读 · ${rnum(c)}</div><h2>${E(c.title)}</h2>${rows.map(i=>sourceRow(i,all.indexOf(i))).join('')}${rows.length===1?btn('rProof',c.id,`全部资料 · ${all.length} ${icon('arrow',14)}`,'textlink'):''}${ref&&all.includes(ref)?'<h3 class="below">引用这份材料的段落</h3>'+citingSections(ref):''}`
  }
  const readSection=(id,cl,html)=>`<section data-section="${id}" class="rSection ${cl}">${html}</section>`

  // 笔记与图谱数据分别保存。只在本地浏览器显式保存，不进入地址、公开数据或文章打印稿。
  const memoKey='cardio-atlas.practice.1'
  const memos=new Map()
  try{
    const lines=JSON.parse(localStorage.getItem(memoKey)||'[]')
    if(Array.isArray(lines))for(let m of lines)if(m&&bk.has(m.book)&&typeof m.before==='string'&&typeof m.after==='string')memos.set(m.book,m)
  }catch{}
  function memoView(c){
    const m=memos.get(c.id)
    return `<details class="memoEdit"><summary>${icon('bookmark',15)} ${m?'查看我的判断':'先写下自己的选择'} ${icon('next',15)}</summary>
      <p>可以先写第一栏，读完研究者的决定后再回来补第二栏。笔记只留在当前浏览器，分享时不会附带。请勿写入可识别的就诊信息。</p>
      ${['我会怎样选？哪种结果会让我改变主意？','读完后，我想改动哪一步？'].map((text,k)=>`<label>${text}<textarea rows="3" maxlength="6000" id="memo${k}">${E(m?.[k?'after':'before']||'')}</textarea></label>`).join('')}
      <div class="memoButtons">${btn('memoSave',c.id,'保存到本机','primary')}${btn('memoDownload','','导出全部笔记','subtle')}${btn('memoClear',c.id,'清除此篇','subtle')}</div>
      <span class="memoStatus" aria-live="polite">${m?'上次保存于 '+E(new Date(m.updated).toLocaleString('zh-CN')):'尚未保存'}</span>
    </details>`
  }
  function writeMemo(book,erase=false){
    if(!bk.has(book)||!$('#memo0'))return
    const before=$('#memo0').value.trim(),after=$('#memo1').value.trim()
    if(!erase&&!before&&!after){say('请先写下判断或读后想法');return}
    if(erase&&!memos.has(book)&&!before&&!after){say('这一篇还没有笔记');return}
    if(erase&&!confirm('清除这篇的本地笔记和输入内容？'))return
    if(erase){memos.delete(book);$('#memo0').value='';$('#memo1').value=''}
    else memos.set(book,{book,before,after,updated:new Date().toISOString()})
    let status=erase?'本篇笔记已清除':'已保存在当前浏览器的“我的收藏”中'
    try{localStorage.setItem(memoKey,JSON.stringify([...memos.values()]))}
    catch{status=erase?'仅移除当前页面里的记录，浏览器未允许修改本地存储':'当前页面暂存，浏览器不允许持久保存。请在关闭前导出。'}
    $('.memoStatus').textContent=status
    say(status)
  }
  function memoShelf(){
    if(!memos.size)return ''
    const rows=[...memos.values()].sort((a,b)=>String(b.updated).localeCompare(String(a.updated)))
    return `<section class="memoList"><div class="row"><h3>选题笔记 · ${memos.size}</h3>${btn('memoDownload','','导出为 Markdown '+icon('out',14),'textlink')}</div>
      ${rows.map(m=>btn('rOpen',m.book+'.choice',`<strong>${E(bk.get(m.book).title)}</strong><span>${E(m.before||m.after)}</span>`,'memoItem')).join('')}
      <p>这里列出本机所有已保存的笔记。下面的文章收藏可以单独筛选。</p></section>`
  }
  function exportMemos(){
    if(!memos.size){say('还没有保存的笔记');return}
    const indent=s=>s?s.replace(/^/gm,'    '):'（未填写）'
    const items=books.filter(c=>memos.has(c.id)).map(c=>{
      const m=memos.get(c.id)
      return [`## ${c.title}`,c.place,'选题练习　'+c.choice.prompt,'### 当时的判断',indent(m.before),'### 读后的想法',indent(m.after),'### 资料回看',c.choice.refs.map(id=>{
        const ref=sourceIndex.get(id)
        return '- '+ref.title+' <'+(ref.source||ref.url)+'>'
      }).join('\n'),'图谱定位码　`'+hash({v:'read',paper:c.id,at:'choice'})+'`','保存于 '+m.updated].join('\n\n')
    })
    const out=['# 心血管研究图谱 · 选题笔记',...items].join('\n\n---\n\n')
    const down=document.createElement('a')
    down.href=URL.createObjectURL(new Blob([out+'\n'],{type:'text/markdown;charset=utf-8'}))
    down.download='心血管研究图谱-选题笔记.md'
    down.click()
    setTimeout(()=>URL.revokeObjectURL(down.href),8000)
  }

  function questionStop(c){
    let q=c.choice
    return readSection('choice','rChoice',`<div class="rCategory">选题练习　·　编者设问</div><h2>${E(q.prompt)}</h2><p class="choiceHint">点选方案，对照它能回答和会遗漏的问题。</p>
      ${memoView(c)}<div class="choices">${q.answers.map((a,k)=>`<details class="rOption"><summary><span>${String.fromCharCode(65+k)}</span><b>${E(a.title)}</b>${icon('plus',16)}</summary><div>${E(a.reason)}</div></details>`).join('')}</div>
      <details class="rFollow"><summary>看研究者怎样做 ${icon('next',16)}</summary>${deckText(q.follow)}${evidence(c,q.refs)}</details>`)
  }
  

  function digitColumns(m){
    const max=Math.max(1,...m.values)
    return `<div class="digitBars" role="img" aria-label="${E(m.name+'，末位数字和次数。'+m.values.map((n,i)=>`${i} 有 ${n} 次`).join('，'))}">
      ${m.values.map((n,i)=>`<div class="digitCol ${[0,5].includes(i)?'digitKey':''}"><div style="height:${n/max*100}%"><span>${n}</span></div><b>${i}</b></div>`).join('')}
    </div><div class="digitTitle">记录的最后一位　·　${E(m.range.join('–'))} 米　·　共 ${E(m.values.reduce((a,b)=>a+b,0))} 条</div>`
  }


  // 估计值和区间共用一条尺度。图按原文精度显示，虚线为随机排序。
  function rpIntervals(m){
    const at=v=>(v-.4)/.5*100+'%'
    return `<div class="irChart">${m.values.map((v,i)=>{
      const [lo,hi]=m.bounds[i]
      return `<div class="irRow"><div class="row"><b>${E(m.groups[i])}</b><span><strong>${v.toFixed(3)}</strong>　[${lo.toFixed(3)}, ${hi.toFixed(3)}]</span></div>
        <div class="irTrack" aria-hidden="true"><i style="left:${at(lo)};right:${100-(hi-.4)*200}%"></i><em style="left:${at(v)}"></em></div></div>`
    }).join('')}<div class="irScale">${[.4,.5,.6,.7,.8,.9].map(x=>`<span>${x.toFixed(1)}</span>`).join('')}</div></div>`
  }
  const weekOptions={hours:[3,12,24],episodes:[1,3,6,12]}
  const epValue=(name,x)=>weekOptions[name].includes(Number(x))?Number(x):name==='hours'?12:3
  function epFigure(hours,n){
    const days=['一','二','三','四','五','六','日']
    const length=hours/n,span=168/n
    const ep=Array.from({length:n},(_,i)=>{let start=(i+.5)*span-length/2;return [start,start+length]})
    const longest=length<1?Math.round(length*60)+' 分钟':(Math.round(length*100)/100)+' 小时'
    const rate=(hours/168*100).toFixed(2)+'%'
    const band=length<6?'不足六小时':length>12?'超过十二小时':'六到十二小时'
    return `<div class="eWeek" role="img" aria-label="模拟一周，共 ${n} 次发作，每次 ${longest}，房颤负担 ${rate}">
      <div class="eAxis"><span></span><div>${[0,6,12,18,24].map(t=>`<span>${t}</span>`).join('')}</div></div>
      ${days.map((d,i)=>`<div class="eDay"><b>周${d}</b><div>${ep.map(([a,b])=>{
        let left=Math.max(a-i*24,0),right=Math.min(b-i*24,24)
        return right>left?`<i style="left:${left/24*100}%;width:${(right-left)/24*100}%"></i>`:''
      }).join('')}</div></div>`).join('')}</div>
      <div class="epStats"><div><small>一周内发作</small><strong>${n} 次</strong></div><div><small>最长一次</small><strong>${longest}</strong></div><div><small>时间占比</small><strong>${rate}</strong></div></div>
      <div class="rcResult"><p>共 ${hours} 小时 ÷ 168 小时，房颤负担为 ${rate}。按最长一次，会落在「${band}」这档。${n===1?'把次数增加，看看时间占比还会变吗？':'如果病历上只留下“有过房颤”，上面这些差别就看不见了。'}</p></div>`
  }

  function rrGraph(t,n){
    const times=[0]
    for(let gap of t.rr)times.push(times.at(-1)+gap)
    const x=i=>+(22+516*times[i]/times.at(-1)).toFixed(1)
    const j=n-1, a=t.rr[j-2], b=t.rr[j-1], diff=Math.abs(a-b), ok=diff<=t.tolerance
    const marks=times.map((_,i)=>`<g ${i>=2?`data-do="rRR" data-id="${i+1}" style="cursor:pointer"`:''}>
        <line x1="${x(i)}" x2="${x(i)}" y1="${i===j?9:23}" y2="82" stroke="${i===j?'#a44632':i===j-1||i===j-2?'#18685d':'#8da1ad'}" stroke-width="${i===j?5:3}"/>
        <text x="${x(i)}" y="107" font-size="21" font-weight="${i===j?750:500}" fill="${i===j?'#923622':'#354f61'}">${i+1}</text>
        <rect x="${x(i)-19}" width="38" height="115" fill="transparent"/></g>`).join('')
    return `<svg viewBox="0 0 560 118" aria-hidden="true" text-anchor="middle">
       <rect x="${x(j-2)}" y="26" width="${x(j-1)-x(j-2)}" height="53" fill="#aed6c8"/>
       <rect x="${x(j-1)}" y="26" width="${x(j)-x(j-1)}" height="53" fill="#edc6af"/>
       <path d="M4 70H556" stroke="#657f8c" stroke-width="2"/>${marks}</svg>
       <div class="rrValues"><span>前两搏之间<b>${a} ms</b></span><span>紧邻的间期<b>${b} ms</b></span><span>相差<b>${diff} ms</b></span></div>
       <p class="rrReason"><strong>第 ${n} 搏${ok?'符合':'不符合'}。</strong> 第 ${n-2} 到 ${n-1} 搏间隔 ${a} 毫秒，第 ${n-1} 到 ${n} 搏间隔 ${b} 毫秒。相差 ${diff} 毫秒，${ok?'在':'超过'} ${t.tolerance} 毫秒${ok?'以内，可列为候选':'，继续找下一次间期接近的心搏'}。</p>`
  }
  function rrDemo(c){
    const t=c.demo, n=Number.isInteger(+st.beat)&&+st.beat>=3&&+st.beat<=1+t.rr.length?+st.beat:3
    const list=t.rr.map((x,i)=>i&&Math.abs(x-t.rr[i-1])<=t.tolerance?i+2:null).filter(Boolean)
    return readSection('demo','rPlate rRhythm',`<div class="rCategory">交互示意　·　模拟心搏间期</div><h2>${E(t.title)}</h2><p>${E(t.intro)}</p>
      <div class="rpSwitch" role="group" aria-label="选择要测的心搏">${t.rr.slice(1).map((x,i)=>`<button data-do="rRR" data-id="${i+3}" aria-pressed="${n===i+3}" aria-controls="rrGraph" aria-label="第 ${i+3} 搏">${i+3}</button>`).join('')}</div>
      <div id="rrGraph" aria-live="polite">${rrGraph(t,n)}</div>
      <details><summary>核对全部候选</summary><p>这段里符合条件的是第 ${list.join('、')} 搏。最初两搏缺少前文，无法判定。看第 ${list[0]} 和第 ${list.at(-1)} 搏，各自前面的间期都接近，实际时长却不同。选出这样的心搏，仍然不能保证每次收缩前的条件完全相同。</p></details>
      <div class="rpFoot">${E(t.foot)}</div>${evidence(c,t.refs)}`)
  }
  function rrChange(i){
    const t=bk.get(st.paper)?.demo
    if(!t||t.kind!=='rr'||!Number.isInteger(+i)||+i<3||+i>t.rr.length+1)return
    $$('[data-do="rRR"][aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===i)))
    $('#rrGraph').innerHTML=rrGraph(t,+i)
  }

  function episodeDemo(c){
    const t=c.demo
    const d={episodes:epValue('episodes',st.episodes),hours:epValue('hours',st.hours)}
    return readSection('demo','rPlate rEpisodes',`<div class="rCategory">交互示意　·　模拟心律记录</div><h2>${E(t.title)}</h2><p>${E(t.intro)}</p>
      <div class="epPick">${['hours','episodes'].map(k=>`<div><strong>${k==='hours'?'一周内的房颤总时长':'分成几次发作'}</strong>
      <div class="rpSwitch" role="group" aria-label="${k==='hours'?'房颤总时长':'发作次数'}">${weekOptions[k].map(n=>`<button data-do="rEp" data-id="${k}.${n}" aria-pressed="${d[k]===n}">${n}${k==='hours'?' 小时':' 次'}</button>`).join('')}</div></div>`).join('')}</div>
      <div id="epTimeline" aria-live="polite">${epFigure(d.hours,d.episodes)}</div><div class="rpFoot">${E(t.foot)}</div>${evidence(c,t.refs)}`)
  }
  function episodeState(){
    const picker=k=>epValue(k,$$('[data-do="rEp"][aria-pressed="true"]').find(b=>b.dataset.id.startsWith(k+'.'))?.dataset.id.split('.')[1])
    return {hours:picker('hours'),episodes:picker('episodes')}
  }
  function changeEpisodes(value){
    const group=value.split('.')[0]
    $$('[data-do="rEp"]').filter(b=>b.dataset.id.startsWith(group+'.')).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===value)))
    const d=episodeState()
    $('#epTimeline').innerHTML=epFigure(d.hours,d.episodes)
  }

  function plateHTML(c) {
    const t=c.plate
    const initial = t.series[Number(st.metric)] ? Number(st.metric) : 0
    return readSection('plate','rPlate',`<div class="rCategory">${t.kind==='digits'?'模拟数据　·　改变记录方式':'重读原始数据　·　编者绘制'}</div><h2>${E(t.title)}</h2><p>${E(t.intro)}</p>
      <div class="rpSwitch" role="group" aria-label="选择对照指标">${t.series.map((m,k)=>`<button data-do="rMetric" data-id="${k}" aria-controls="rp${k}" aria-pressed="${initial===k}">${E(m.name)}</button>`).join('')}</div>
      <div class="rpRegion" aria-live="polite">${t.series.map((m,k)=>{
        const max = Math.max(...m.values.map(Number))
        return `<div class="rpPlot" id="rp${k}" ${initial===k?'':'hidden'}><div class="row"><b>${E(m.name)}</b><small>${E(m.unit)}</small></div>
          ${t.kind==='interval'?rpIntervals(m):t.kind==='digits'?digitColumns(m):m.values.map((n,i)=>`<div class="rpItem ${i===(t.highlight??0)?'rpFocus':''}"><span>${E((m.groups||t.groups)[i])}</span><i aria-hidden="true"><em style="width:${Math.max(0,Number(n))/max*100}%"></em></i><strong>${E(n)}</strong></div>`).join('')}
          <p>${E(m.caption)}</p></div>`
      }).join('')}</div><div class="rpFoot">${E(t.foot)}</div>${evidence(c,t.refs)}`)
  }
  function selectMeasure(val){
    $$('.rPlate [data-do="rMetric"]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.id===val)))
    $$('.rPlate .rpPlot').forEach((el,k)=>el.hidden=k!==Number(val))
  }

  // 局部事件一律使用同一示意脉冲。两条纵轴独立，但整细胞曲线的比例在所有情形下都保持不变。
  const sparkOptions={count:[2,4,6],lag:[0,12,48]}
  const sparkValue=(key,n)=>sparkOptions[key].includes(Number(n))?Number(n):key==='count'?4:12
  function sparkPlot(count,lag){
    const w=480,base=141
    const line=(arr,floor,height)=>arr.map((v,x)=>(x?'L':'M')+x+' '+(floor-v*height).toFixed(2)).join('')
    let total=Array(w+1).fill(0),local=''
    for(let k=0;k<6;k++){
      let floor=k*22+18
      let a=total.map((_,x)=>{
        const r=(x-18-k*lag)/13
        return k>=count||r<=0?0:r*Math.exp(1-r)
      })
      a.forEach((val,i)=>total[i]+=val)
      local+=`<path stroke="#ccd8d6" fill="none" d="M0 ${floor} H${w}"/>`
      if(k<count)local+=`<path d="${line(a,floor,16)}" fill="none" stroke="#236b66" stroke-width="2.3"/>`
    }
    const peak=Math.max(...total),x=total.indexOf(peak),y=base-peak*21
    const caption=lag===0?'同一刻达到峰值，六个位置中有 '+count+' 处活动，合成的峰恰好是单次的 '+count+' 倍。':'时间越分散，峰就越低、越宽。点“同时”对照，同样 '+count+' 次活动，曲线下的总面积几乎不变。'
    return `<div class="demoKey">局部释钙　<span>每个位置各占一行</span></div><svg role="img" aria-label="${count} 个同样的脉冲${lag===0?'同时':'错开'}出现" preserveAspectRatio="none" viewBox="0 0 480 138">${local}</svg>
      <div class="demoKey">同时刻相加　<span>峰值为单次的 <b>${peak.toFixed(2)}</b> 倍</span></div>
      <svg role="img" aria-label="相加后最高为单次的 ${peak.toFixed(2)} 倍" preserveAspectRatio="none" viewBox="0 0 480 147">
      ${[2,4,6].map(t=>`<path stroke="#d7dfde" stroke-dasharray="5 5" d="M0 ${base-t*21}H480"/>`).join('')}
      <path d="${line(total,base,21)} L480 141 H0Z" fill="#e4c2ad" fill-opacity=".4"/>
      <path d="${line(total,base,21)}" stroke="#9e3d32" fill="none" stroke-width="2.6"/>
      <circle cx="${x}" cy="${y}" r="4.5" fill="#9e3d32"/></svg>
      <div class="demoTime">时间向右推进　⟶</div><p>${E(caption)}</p>`
  }
  function sparkDemo(c){
    const t=c.demo,count=sparkValue('count',st.count),lag=sparkValue('lag',st.lag)
    const toggles=(key,v,text,labels)=>`<div class="demoConfig"><span>${text}</span><div class="rpSwitch" role="group" aria-label="${text}">${sparkOptions[key].map((n,i)=>`<button data-do="rSpark" data-kind="${key}" data-id="${n}" aria-pressed="${v===n}">${labels[i]}</button>`).join('')}</div></div>`
    return readSection('demo','rPlate rDemo',`<div class="rCategory">交互示意　·　教学模型</div><h2>${E(t.heading)}</h2><p>${E(t.intro)}</p>
    ${toggles('count',count,'活动位置',['2 处','4 处','6 处'])}${toggles('lag',lag,'起始时间',['同时','略错开','分散'])}
    <div class="demoCanvas" aria-live="polite">${sparkPlot(count,lag)}</div><div class="rpFoot">这是等幅脉冲相加的数学示意，纵轴是相对量。切换时下图刻度固定，虚线每格为单次峰值的两倍。图中没有使用患者数据，也未模拟扩散和钙的回收。</div>${evidence(c,t.refs)}`)
  }
  const sparkSetting=key=>sparkValue(key,$('.rDemo button[data-kind="'+key+'"][aria-pressed=true]')?.dataset.id)
  function changeSpark(b){
    $$('.rDemo button[data-kind="'+b.dataset.kind+'"]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
    $('.demoCanvas').innerHTML=sparkPlot(sparkSetting('count'),sparkSetting('lag'))
  }

  // 根据 1998 年讲稿图 2 至图 4 画定性关系示意。借用内皮一项只展示讲稿中有依据的条带组合。
  const vesselDefaults=v=>({cut:v.cut==='strip'||v.wall==='near'?'strip':'ring',wall:['intact','lost','near'].includes(v.wall)?v.wall:'intact'})
  function vesselPlot({cut,wall}){
    const ok=wall!=='lost',borrow=wall==='near',ring=cut==='ring'
    const mark=wall==='intact'?'#14695c':'none'
    const fig=ring?`<circle cx="108" cy="80" r="55" fill="none" stroke="#bd6950" stroke-width="27"/><circle cx="108" cy="80" r="55" fill="none" stroke="#f3cbad" stroke-width="8"/><circle cx="108" cy="80" r="38" fill="none" stroke="${mark}" stroke-width="8" stroke-dasharray="14 1"/>`:
      `<g transform="translate(0 ${borrow?25:0})"><rect x="18" y="64" width="180" height="32" rx="5" fill="#bd6950"/><path d="M20 80H196" stroke="#f3cbad" stroke-width="9"/><path d="M20 60H196" stroke="${mark}" stroke-width="8" stroke-dasharray="16 2"/></g>
      ${borrow?`<rect x="24" y="22" width="168" height="20" rx="4" fill="#daaa91"/><path d="M25 46H191" stroke="#14695c" stroke-width="8" stroke-dasharray="16 2"/>
      ${[45,75,105,135,165].map(x=>`<path d="M${x} 58v20m-5-6l5 6 5-6" stroke="#14695c" stroke-width="2" fill="none"/>`).join('')}`:''}`
    let label=borrow?'另一片组织提供内皮':ok?'保留内皮':'去除内皮',result=borrow?'舒张反应恢复':ok?'出现舒张':'舒张消失'
    const detail=borrow?'这次用去内皮的横向条带贴近另一片保有内皮的组织。两片组织各司其职，提示有可扩散的物质传递信号。':ok?'内表面保留时，圆环和条带都能在预收缩后对乙酰胆碱产生舒张反应。':'无论圆环还是条带，去除内皮后都不再出现先前的舒张。此时平滑肌仍在，反应还可能转向收缩。'
    return `<div class="vesResult"><figure><svg viewBox="0 0 216 160" role="img" aria-label="${ring?'圆环':'条带'}，${label}">${fig}</svg><figcaption>${label}</figcaption></figure><div><small>加入乙酰胆碱后</small><b style="color:var(--${ok?'green':'red'})">${result}</b><p>${detail}</p></div></div>`
  }
  function vesselDemo(c) {
    let t=c.demo,v=vesselDefaults(st)
    const options=(k,items)=>items.map(([key,label])=>`<button data-do="rVessel" data-kind="${k}" data-id="${key}" aria-pressed="${v[k]===key}">${label}</button>`).join('')
    return readSection('demo','rPlate rDemo rVessel',`<div class="rCategory">交互示意　·　重读原图</div><h2>${E(t.heading)}</h2><p>${E(t.intro)}</p>
      <div class="demoConfig"><span>血管形状</span><div class="rpSwitch" role="group" aria-label="标本形状">${options('cut',[['ring','圆环'],['strip','条带']])}</div></div>
      <div class="demoConfig"><span>内皮来源</span><div class="rpSwitch" role="group" aria-label="内皮来源">${options('wall',[['intact','保留'],['lost','去除'],['near','借用']])}</div></div>
      <div class="vesselCanvas" aria-live="polite">${vesselPlot(v)}</div>
      <div class="rpFoot">示意图中，绿色表示内皮，赭色表示肌层。借用内皮时自动切换到讲稿中的条带组合。图示只比较变化方向，没有复刻原始张力曲线。</div>${evidence(c,t.refs)}`)
  }
  function vesselState(){
    let q=k=>$('.rVessel [data-kind="'+k+'"][aria-pressed=true]')?.dataset.id
    return vesselDefaults({cut:q('cut'),wall:q('wall')})
  }
  function changeVessel(b){
    let opts=vesselState(),k=b.dataset.kind
    opts[k]=b.dataset.id
    if(k==='wall'&&opts.wall==='near') opts.cut='strip'
    if(k==='cut'&&opts.cut==='ring'&&opts.wall==='near')opts.wall='intact'
    $$('.rVessel button[data-kind]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.id===opts[el.dataset.kind])))
    $('.vesselCanvas').innerHTML=vesselPlot(opts)
  }

  function trialDemo(c) {
    const t=c.demo, active=t.sets[Number(st.metric)]?Number(st.metric):0
    const half=t.halfRange||.35, x=n=>50+(n-1)*50/half
    const line=([label,hr,l,u])=>`<div class="rtLine"><span>${E(label)}</span><div class="rtTrack" aria-hidden="true"><i style="left:${x(l)}%;width:${x(u)-x(l)}%"></i><em style="left:${x(hr)}%"></em></div><strong>${hr.toFixed(2)} <span>（${l.toFixed(2)}–${u.toFixed(2)}）</span></strong></div>`
    return readSection('demo','rPlate rTrials',`<div class="rCategory">重读原始数据　·　试验结果</div><h2>${E(t.heading)}</h2><p>${E(t.intro)}</p>
      <div class="rpSwitch" role="group" aria-label="切换试验结果">${t.sets.map((m,k)=>`<button data-do="rMetric" data-id="${k}" aria-controls="rp${k}" aria-pressed="${active===k}">${E(m.label)}</button>`).join('')}</div>
      <div class="rpRegion" aria-live="polite">${t.sets.map((m,k)=>`<div class="rpPlot" id="rp${k}" ${active===k?'':'hidden'}>
        <div class="row"><b>${E(m.label)} · ${E(m.header)}</b><small>HR（95% CI）</small></div>
        <div class="rtTable">${m.rows.map(line).join('')}<div class="rtLine rtAxis" aria-hidden="true"><span></span><div class="rtTrack"><span>${(1-half).toFixed(2)}</span><b>1</b><span>${(1+half).toFixed(2)}</span></div></div></div>
        <p>${E(m.note)}</p></div>`).join('')}</div>
      <div class="rpFoot">${E(t.foot||'各项试验纳入的人群和终点有差别，图中没有合并估计，也不能据此给药物排序。')}</div>${evidence(c,t.refs)}`)
  }


  // 示意两种起点怎样留下同样的谱系记号。无比例含义。
  function tracePlot(t,step) {
    const q=t.modes[step]
    const arteries=`<g fill="none" stroke="#b65a47" stroke-linecap="round">
    <path stroke-width="15" d="M26 10 Q27 54 48 91Q59 116 42 158M312 10Q316 78 288 107L300 158"/>
    <path stroke-width="9" d="M43 80 Q66 62 98 62M298 85Q267 71 246 63M51 104Q73 112 96 124M288 104Q265 113 248 133"/></g>`
    const bed=`<g stroke="#76959a" stroke-width="2.1" fill="transparent" stroke-linecap="round"><path d="M98 62Q132 30 168 62T246 63M96 124Q135 147 168 121T248 133M98 62L122 100L96 124M246 63L218 97L248 133M122 100Q168 77 218 97M168 62L167 90L168 121M131 45L123 100L140 135M211 72L218 97L211 114M124 100L72 109M218 97L270 72M168 61L209 31M167 121L144 156"/></g>`
    const dot=(x,y,i=false)=>`<circle cx="${x}" cy="${y}" r="6" stroke="white" stroke-width="1.6" fill="#68368b"/>${i?`<circle cx="${x}" cy="${y}" r="11.8" stroke="#192e37" fill="none" stroke-width="2.1" stroke-dasharray="3 2"/>`:''}`
    const cell=(x,y,n)=>`<g data-do="rTrace" data-id="${n}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/>${dot(x,y,step===n)}<text x="${x}" y="31" text-anchor="middle" font-size="14" fill="#193b43" font-weight="600">${n===1?'甲':'乙'}</text></g>`
    return `<svg viewBox="0 0 338 249" role="img" aria-label="${E(q.alt)}">
      <g transform="translate(0 13) scale(1 .57)">${bed}${arteries}</g>
      ${cell(75,50,1)}${cell(167,64,2)}${dot(290,72)}${dot(45,63)}
      <g transform="translate(0 129) scale(1 .57)">${bed}${arteries}<path d="M98 62C133 37 126 84 167 82S209 79 246 63" fill="none" stroke="#b65a47" stroke-width="9" stroke-linecap="round"/></g>
      ${dot(167,176,true)}${dot(290,188)}${dot(45,179)}
      <g fill="#28434a" font-size="13"><text x="7" y="12">受伤前</text><text x="7" y="128">形成侧支后</text><text x="170" y="242" text-anchor="middle" font-weight="600">同一个终点读数</text></g>
      <path d="M150 111h37" stroke="#809ba5" stroke-width="1.2"/>
      ${step?`<path d="${step===1?'M77 63 Q119 140 161 157':'M167 78 L167 157'}" stroke="#533474" stroke-width="2" stroke-dasharray="4 4" fill="none"/><path d="${step===1?'M151 156L162 159L158 148':'M161 150L167 160L173 150'}" stroke="#533474" fill="none" stroke-width="2"/>`:''}
    </svg><div class="rTracerLegend"><span>动脉</span><span>毛细血管</span><span>有谱系记号</span></div>
    <div class="rcResult" aria-live="polite"><strong>${E(q.heading)}</strong><p>${E(q.body)}</p></div>`
  }
  function traceDemo(c){
    const t=c.demo,step=[1,2].includes(+st.origin)?+st.origin:0
    return readSection('demo','rPlate rTrace',`<div class="rCategory">推理示意　·　两种来源</div><h2>${E(t.heading)}</h2><p>${E(t.intro)}</p><div class="rpSwitch" role="group" aria-label="选择起点假设">${t.modes.map((q,i)=>`<button data-do="rTrace" data-id="${i}" aria-pressed="${i===step}">${E(q.name)}</button>`).join('')}</div>
      <div class="rTracer">${tracePlot(t,step)}</div><div class="rpFoot">${E(t.foot)}</div>${evidence(c,t.refs)}`)
  }
  function changeTrace(i){
    const t=bk.get(st.paper)?.demo, step=+i
    if(!t?.modes?.[step]||!$('.rTracer'))return
    $$('.rTrace button[data-do=rTrace]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===step)))
    $('.rTracer').innerHTML=tracePlot(t,step)
  }

  const carbonMix=x=>Number.isFinite(Number(x))&&x!=null&&x!==''?Math.max(0,Math.min(100,Math.round(Number(x)))):30
  function carbonReadout(t,n){
    const {first,annual,years:[a,b]}=t, end=first+annual.length-1, p=n/100,
      v=annual[a-first]*p+annual[b-first]*(1-p),cross=[]
    for(let i=1;i<annual.length;i++){
      const A=annual[i-1],B=annual[i]
      if(A!==B&&v>=Math.min(A,B)&&v<=Math.max(A,B)){
        const yr=first+i-1+(v-A)/(B-A)
        if(!cross.length||Math.abs(yr-cross.at(-1))>.001)cross.push(yr)
      }
    }
    const X=y=>42+(y-first)*408/(end-first),Y=w=>178-(w-0.9)*148
    const chartText=`两份 DNA 的碳贡献为 ${a} 年 ${n}% 和 ${b} 年 ${100-n}%。混合值 ${v.toFixed(3)}。`
    const tickList=[1950,1965,1980,1995,2010]
    const ticks=[1,1.2,1.4,1.6,1.8]
    const years=cross.map(x=>x.toFixed(1)).join('、')
    return `<svg viewBox="0 0 468 208" role="img" aria-label="北半球一区大气碳十四年均值，1950 到 2018 年。${chartText}水平线与曲线交于约 ${years} 年。">
      ${ticks.map(w=>`<line x1="42" x2="450" y1="${Y(w)}" y2="${Y(w)}" stroke="#cedbdd"/><text text-anchor="end" x="34" y="${Y(w)+4}">${w.toFixed(1)}</text>`).join('')}
      ${tickList.map(t=>`<text text-anchor="middle" x="${X(t)}" y="198">${t}</text>`).join('')}
      <text x="5" y="18">F¹⁴C</text>
      <g fill="none"><path d="${annual.map((w,i)=>(i?'L':'M')+X(i+first)+','+Y(w)).join('')}" stroke="#315e79" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M42 ${Y(v)}H450" stroke="#ad3d31" stroke-width="1.8" stroke-dasharray="6 3"/>
      ${[a,b].map((q,i)=>`<circle cx="${X(q)}" cy="${Y(annual[q-first])}" r="${3+3*(i?1-p:p)}" stroke="#315e79" fill="#315e79"/>`).join('')}
      ${cross.map(q=>`<circle cx="${X(q)}" cy="${Y(v)}" r="4.2" fill="white" stroke="#ad3d31" stroke-width="2.5"/>`).join('')}</g>
      ${[a,b].map(q=>`<text x="${X(q)+(q===a?8:0)}" y="${Y(annual[q-first])-12}" text-anchor="${q===a?'start':'middle'}" class="rcTick">${q}</text>`).join('')}
    </svg>
    <div class="rcLegend"><span>大气年均值</span><span>假设的混合样本</span></div>
    <div class="rcResult"><b>混合读数 ${v.toFixed(3)}</b><span>同样读数约见于 ${years} 年</span>
    <p>${n===0||n===100?'这时只有一个年份贡献了 DNA。最高点以外的某些读数，在峰前和峰后都能找到。':`样本里的碳只来自 ${a} 年和 ${b} 年。若把混合值当作一个年份去查，反而可能得到样本里根本没有的年代。`}</p></div>`
  }
  function carbonDemo(c){
    const t=c.demo,n=carbonMix(st.mix),[a,b]=t.years
    return readSection('demo','rPlate rCarbon',`<div class="rCategory">真实大气数据　·　假设样本</div><h2>${E(t.heading)}</h2><p>${E(t.intro)}</p>
      <div class="rcControls"><label for="carbonMix">向右拖，增加 1964 年这批 DNA 的份额</label>
      <div class="rcWeights"><span>${b} 年　<b id="rcNew">${100-n}%</b></span><span>${a} 年　<b id="rcOld">${n}%</b></span></div>
      <input id="carbonMix" type="range" min="0" max="100" step="1" value="${n}" aria-valuetext="${a} 年占 ${n}%，${b} 年占 ${100-n}%">
      <div class="rpSwitch" role="group" aria-label="选择样本构成">${[[0,'只看 '+b],[30,'按 3∶7 混合'],[100,'只看 '+a]].map(([i,q])=>`<button data-do="rCarbon" data-id="${i}" aria-pressed="${n===i}">${q}</button>`).join('')}</div></div>
      <div class="rcCanvas" aria-live="polite">${carbonReadout(t,n)}</div>
      <div class="rpFoot">${E(t.foot)}</div>
      <details class="rcDetails"><summary>年均值与计算方法</summary><p>${E(t.rule)}</p>
      <div class="rcNumbers">${t.annual.map((v,i)=>`<span>${i+t.first}　<b>${v.toFixed(4)}</b></span>`).join('')}</div></details>
      ${evidence(c,t.refs)}`)
  }
  function changeCarbon(x){
    const t=bk.get(st.paper)?.demo, el=$('#carbonMix')
    if(!el||t?.kind!=='carbon')return
    const n=carbonMix(x)
    el.value=n
    el.setAttribute('aria-valuetext',`${t.years[0]} 年占 ${n}%，${t.years[1]} 年占 ${100-n}%`)
    $('#rcOld').textContent=n+'%'
    $('#rcNew').textContent=100-n+'%'
    $$('.rCarbon [data-do=rCarbon]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.id)===n)))
    $('.rcCanvas').innerHTML=carbonReadout(t,n)
  }
  document.addEventListener('input',e=>{if(e.target.id==='carbonMix')changeCarbon(e.target.value)})


  // 简化的马鞍面 z = x² - y²。交线端点在单位圆上，穿过中心的每个截面都用同一条母线公式求值。
  function saddleAngle(v){
    return Number.isFinite(+v)&&v!==''?Math.min(90,Math.max(0,Math.round(+v))):90
  }
  function saddleFigure(n){
    const a=n*Math.PI/180, X=Math.cos(a),Y=Math.sin(a), k=X*X-Y*Y
    const view=(x,y,z)=>[144+122*(.823*x-.568*y),96+34*(.568*x+.823*y)-37*z]
    const dot=(pt,r,color)=>`<circle cx="${pt[0]}" cy="${pt[1]}" r="${r}" stroke="#fff" stroke-width="1.8" fill="${color}"/>`
    const sample=(fn,f=0,t=1,r=44)=>Array.from({length:r+1},(_,i)=>fn(f+(t-f)*i/r).map(x=>x.toFixed(2)).join(',')).join(' ')
    const curve=(pts,color,width,more='')=>`<polyline fill="none" stroke="${color}" stroke-width="${width}" points="${pts}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
    const ring=t=>view(Math.cos(t),Math.sin(t),Math.cos(2*t))
    const edge=sample(ring,0,2*Math.PI,132)
    const base=sample(t=>view(X*t,Y*t,k),-1,1)
    const cut=sample(t=>view(X*t,Y*t,k*t*t),-1,1)
    const bands=Array.from({length:19},(_,i)=>{
      const d=(i-9)/10,r=Math.sqrt(1-d*d)
      return [true,false].map(b=>curve(sample(t=>b?view(d,t,d*d-t*t):view(t,d,t*t-d*d),-r,r,25),'#66969b',.8)).join('')
    }).join('')
    const proj=t=>[144+113*t,95-38*k*t*t], y=95-38*k
    const above=n>45,flat=n===45
    const reading=flat?'中央点正好落在连线上':above?'中央点在连线的心房侧':'中央点在连线的心室侧'
    const note=flat?'这条切线的两端和中央一样高。再向任一方向转动，虚线就会和中央点分开。':above?'切到瓣环较低的两端时，中央点看起来向上越过了参考线。切回长轴方向，看看同一点。':'切到瓣环较高的两端时，中央点还在参考线下方。切换到四腔心方向，再看这一点。'
    const marks=(p,q,m)=>dot(p,5,'#255667')+dot(q,5,'#255667')+dot(m,5.6,'#ad3b2d')
    return `<div class="rvPanels">
      <div><b>空间里的瓣环</b><svg viewBox="0 0 288 185" role="img" aria-label="马鞍面及选中的 ${n} 度切面"><polygon points="${edge}" fill="#edeeee"/><g opacity=".58">${bands}</g>${curve(edge,'#285c68',3.4)}${curve(base,'#495959',1.6,'stroke-dasharray="5 5"')}${curve(cut,'#b04c3f',3.4)}${marks(ring(a),ring(Math.PI+a),view(0,0,0))}</svg></div>
      <div><b>沿红线剖开看　·　${n}°</b><svg viewBox="0 0 288 185" role="img" aria-label="${reading}">
      <text x="144" y="25" text-anchor="middle" fill="#486670">左心房</text><text x="144" y="172" text-anchor="middle" fill="#486670">左心室</text>
      <polygon fill="#edd8ca" opacity=".62" points="${sample(proj,-1,1)}"/>
      ${curve('16,'+y+' 272,'+y,'#3e5c64',1.8,'stroke-dasharray="5 4"')}${curve(sample(proj,-1,1),'#b04c3f',3.4)}
      ${marks(proj(-1),proj(1),proj(0))}</svg></div></div>
      <div class="rcResult"><b>${reading}</b><p>${note}</p></div>`
  }
  function saddleDemo(c){
    let t=c.demo, n=saddleAngle(st.angle)
    return readSection('demo','rPlate rSaddle',`<div class="rCategory">交互示意　·　超声几何</div><h2>${E(t.heading)}</h2><p>${E(t.intro)}</p>
      <div class="rcControls"><div class="rpSwitch" role="group" aria-label="选择切面方向">${[[0,'长轴方向'],[45,'中间方向'],[90,'四腔心方向']].map(([i,s])=>`<button data-do="rAngle" data-id="${i}" aria-pressed="${i===n}">${s}</button>`).join('')}</div>
      <input id="valveCut" aria-label="切面转角" type="range" min="0" max="90" step="1" value="${n}" aria-valuetext="${n} 度"></div>
      <div id="valveRead" aria-live="polite">${saddleFigure(n)}</div>
      <div class="rpFoot">以马鞍曲面表示合拢的瓣叶，起伏经过夸大。角度只表示两种方向之间的相对旋转，不能套用为实际探头角度。示意图没有模拟乳头肌、腱索或病理变形。</div>${evidence(c,t.refs)}`)
  }
  function changeAngle(x){
    const el=$('#valveCut')
    if(!el)return
    const n=saddleAngle(x)
    el.value=n
    el.setAttribute('aria-valuetext',n+' 度')
    $$('.rSaddle [data-do=rAngle]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.id)===n)))
    $('#valveRead').innerHTML=saddleFigure(n)
  }
  document.addEventListener('input',e=>{if(e.target.id==='valveCut')changeAngle(e.target.value)})


  // 每个小格表示一份发表病例记录。滑块只改变假定情形，观察到的两组数量始终固定。
  function missData(t,i,g) {
    const pos=t.rows[Number(i)]?Number(i):t.rows.length-1
    const [label,yes,obs]=t.rows[pos],n=t.n
    const empty=n-obs,prop=Math.round(yes/obs*empty)
    const guess=Number.isInteger(+g)&&g!==''&&g!==null?Math.min(empty,Math.max(0,Number(g))):prop
    return {label,pos,yes,obs,empty,n,prop,guess}
  }
  const pct=(n,t)=>(100*n/t).toFixed(1)+'%'
  function missStatic({label,yes,obs,empty,n}){
    return `<div class="missingLegend"><span><i></i>符合 ${yes}</span><span><i></i>不符合 ${obs-yes}</span><span><i></i>缺少记录 ${empty}</span></div>
      <div class="missGrid" role="img" aria-label="${E(label)}，${n} 份记录中 ${yes} 份符合，${obs-yes} 份不符合，${empty} 份缺少资料">${Array.from({length:n},(_,k)=>`<i class="${k<yes?'mYes':k<obs?'mNo':'mNull'}"></i>`).join('')}</div>
      <p>有记录的 ${obs} 人中，${yes} 人符合「${E(label)}」，占 <strong>${pct(yes,obs)}</strong>。</p>`
  }
  function missSim({label,yes,obs,empty,n,prop,guess}){
    const more=yes+guess
    return `<div class="row"><span>假设另有 <b>${guess}</b> 人符合</span><strong>${more} / ${n}　${pct(more,n)}</strong></div>
      <div class="missBar" aria-hidden="true"><i style="width:${pct(yes,n)}"></i><i style="width:${pct(guess,n)}"></i><i style="width:${pct(empty-guess,n)}"></i><i style="width:${pct(obs-yes,n)}"></i></div>
      <div class="missRange"><span>${pct(yes,n)}</span><span>全组可能范围</span><span>${pct(yes+empty,n)}</span></div>
      <p>${guess===0?'取下限，就得假设所有缺少记录的人都不符合。':guess===empty?'取上限，就得假设所有缺少记录的人都符合。':guess===prop?'按已记录者的比例估算，人数取整。假如医生更常记录异常值，这个估算就可能偏高。':'斜线部分都是假设。无论怎样拖动，已记录者中符合的比例仍是 '+pct(yes,obs)+'。'}</p>`
  }
  function missingDemo(c){
    const t=c.demo,a=missData(t,st.item,st.guess)
    return readSection('demo','rPlate rMissing',`<div class="rCategory">病例汇总　·　缺失数据与假设</div><h2>${E(t.title)}</h2><p>${E(t.intro)}</p>
      <div class="rpSwitch" role="group" aria-label="选择化验项目">${t.rows.map(([name],i)=>`<button data-do="rItem" data-id="${i}" aria-pressed="${a.pos===i}">${E(name)}</button>`).join('')}</div>
      <div id="mObserved" aria-live="polite">${missStatic(a)}</div>
      <div class="rcControls"><b>剩下的 <span id="mLeft">${a.empty}</span> 人中，有几人符合？</b>
      <div class="rpSwitch" role="group" aria-label="假设缺失病例的情况">${[['none','一个也没有',0],['same','比例相似',a.prop],['all','全部符合',a.empty]].map(([k,title,n])=>`<button data-do="rGuess" data-id="${k}" aria-pressed="${a.guess===n}">${title}</button>`).join('')}</div>
      <input type="range" id="mGuess" aria-label="假设缺少记录者中符合的人数" aria-valuetext="${a.guess} 人" min="0" max="${a.empty}" step="1" value="${a.guess}"></div>
      <div id="mModel" class="rcResult" aria-live="polite">${missSim(a)}</div>
      <div class="rpFoot">${E(t.foot)}</div>${evidence(c,t.refs)}`)
  }
  const mCurrent=()=>$('.rMissing [data-do="rItem"][aria-pressed="true"]')?.dataset.id
  function changeMissing(item,guess){
    const el=$('#mGuess')
    if(!el)return
    const t=bk.get(st.paper).demo,a=missData(t,item,guess)
    if(guess==='all')a.guess=a.empty
    if(guess==='none')a.guess=0
    if(mCurrent()!==String(a.pos)){
      $('#mObserved').innerHTML=missStatic(a)
      $('#mLeft').textContent=a.empty
      $$('.rMissing [data-do="rItem"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.id)===a.pos)))
    }
    el.max=a.empty
    el.value=a.guess
    el.setAttribute('aria-valuetext',a.guess+' 人')
    $$('.rMissing [data-do="rGuess"]').forEach(b=>b.setAttribute('aria-pressed',String(({none:0,same:a.prop,all:a.empty})[b.dataset.id]===a.guess)))
    $('#mModel').innerHTML=missSim(a)
  }
  document.addEventListener('input',e=>{if(e.target.id==='mGuess')changeMissing(mCurrent(),e.target.value)})

  function renderDemo(c){
    if(c.demo.kind==='rr')return rrDemo(c)
    if(c.demo.kind==='episodes')return episodeDemo(c)
    if(c.demo.kind==='missing')return missingDemo(c)
    if(c.demo.kind==='saddle')return saddleDemo(c)
    if(c.demo.kind==='trace')return traceDemo(c)
    if(c.demo.kind==='carbon') return carbonDemo(c)
    if(c.demo.kind==='trials') return trialDemo(c)
    return c.demo.kind==='endothelium'?vesselDemo(c):sparkDemo(c)
  }

  function readState(){
    let metric=$('.rPlate [data-do="rMetric"][aria-pressed="true"]')?.dataset.id
    return {...st,...($('#rrGraph')?{beat:$('[data-do="rRR"][aria-pressed="true"]').dataset.id}:$('#epTimeline')?episodeState():$('#mGuess')?{item:mCurrent(),guess:$('#mGuess').value}:$('#valveCut')?{angle:$('#valveCut').value}:$('.rTrace')?{origin:$('.rTrace button[aria-pressed=true]').dataset.id}:$('#carbonMix')?{mix:$('#carbonMix').value}:$('.rVessel')?vesselState():$('.rDemo')?{count:sparkSetting('count'),lag:sparkSetting('lag')}:{}),at:getReadAt(),metric:metric==='0'?null:metric}
  }
  function compareStudies(c){
    if(!c.compare)return ''
    let t=c.compare
    return readSection('compare','rCompare',`<div class="rCategory">证据对读　·　编者整理</div><h2>${E(t.heading)}</h2><table><thead><tr>${t.columns.map(k=>`<th scope="col">${E(k)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(({cells,refs})=>`<tr>${cells.map((v,i)=>`<td><small>${E(t.columns[i])}</small>${E(v)}${i===0?evidence(c,refs):''}</td>`).join('')}</tr>`).join('')}</tbody></table>`)
  }
  const getReadAt=()=>Array.from(document.querySelectorAll('main [data-section]')).filter(e=>e.getBoundingClientRect().top<($('#nav').offsetHeight+105)).at(-1)?.dataset.section||'top'
  let readingFrame=0
  function scrollReading(){
    if(st.v!=='read'||!bk.has(st.paper)||readingFrame)return
    readingFrame=requestAnimationFrame(()=>{
      readingFrame=0
      let a=$('.rArticle')
      if(!a)return
      let t= getReadAt()
      let btns=$$('.rToc [data-do="rAt"]')
      btns.forEach(b=>b.classList.toggle('rHere',b.dataset.id===t))
      let pro=$('#rMeter')
      if(pro)pro.style.width=Math.min(100,Math.max(0,(scrollY/(document.documentElement.scrollHeight-innerHeight))*100))+'%'
    })
  }
  addEventListener('scroll',scrollReading,{passive:true})
  function pointTo(t){
    let target=$$('main [data-section]').find(e=>e.dataset.section===t)
    if(!target)return
    document.querySelector('.rMobileToc')?.removeAttribute('open')
    let y=target.getBoundingClientRect().top+scrollY-$('#nav').offsetHeight-22-($('.rSticky')?.offsetHeight||0)
    window.scrollTo(0,t==='top'?0:Math.max(0,y))
    scrollReading()
  }
  function readingPage(){
    const c=bk.get(st.paper)
    if(!c)return tableOfContents()
    const moreReads=uniq([...c.see,...books.filter(q=>q.tags.some(t=>c.tags.includes(t))).map(q=>q.id),...books.map(q=>q.id)]).filter(i=>bk.has(i)&&i!==c.id).slice(0,3)
    const all=bookRefs(c)
    let items=[['top','开篇'],['clinic','临床现场']]
    c.steps.forEach((s,i)=>{
      items.push(['s'+(i+1),s.heading])
      if(i+1===c.choice.after)items.push(['choice','选题练习'])
      if(i+1===c.plate?.after)items.push(['plate',c.plate.kind==='digits'?'交互示意':'重读原始数据'])
      if(i+1===c.demo?.after)items.push(['demo',c.demo.kind==='trials'?'重读试验结果':'交互示意'])
    })
    if(c.compare)items.push(['compare','证据对读'])
    items.push(['end','从选题中学什么'],['sources','资料与延伸阅读'])
    let toc=`<div class="rToc">${items.map(([id,t])=>btn('rAt',id,E(t),/^(s\d+|top|end)$/.test(id)?'':'rSpecial')).join('')}</div>`
    let steps=c.steps.map((s,i)=>readSection('s'+(i+1),'rStep',`<div class="rCategory">${E(s.time)}</div><h2>${E(s.heading)}</h2>${deckText(s.body)}${evidence(c,s.refs)}`)+(i+1===c.choice.after?questionStop(c):'')+(i+1===c.plate?.after?plateHTML(c):'')+(i+1===c.demo?.after?renderDemo(c):'')).join('')
    let vlist=all.map(k=>sourceIndex.get(k)).filter(v=>V.includes(v)).sort((u,v)=>voiceByDate(u,v))
    let clinic=c.clinic
    return `<div class="reader" style="--ink:${rColor(c)}"><div class="rMeter"><div id="rMeter"></div></div>
      <div class="readerBar">${btn('rIndex','',icon('back',15)+(' '+(judgmentMap.has(st.judge)?'科学家的判断':rLabel(st.shelf))),'subtle')}<div class="inline">${smallMark(c,true)}${btn('rProof',c.id,icon('book',16)+' 本文出处','subtle')}${btn('rPrint','','打印','subtle')}</div></div>
      <div class="rColumns"><aside class="rAside"><div class="eyebrow">本文目录</div>${toc}${pathArrow(c)}</aside>
      <article class="rArticle">${pathStrip(c)}
        <section data-section="top" class="rIntro"><div class="rCategory">研究深读　/　${rnum(c)}　　${E(c.place)}</div><h1>${E(c.title)}</h1>
          <div class="rLabline">${c.people.map(i=>person(i,35)).join('')}</div><p>${E(c.deck)}</p>
          <div class="readTags">${c.tags.map(t=>btn('rLens',t,E(t),'rTag')).join('')}</div></section>
        <div class="rSticky"><details class="rMobileToc"><summary>本文目录 ${icon('next',15)}</summary>${toc}${btn('rIndex','','返回深读目录','goNext')}</details>${pathArrow(c)||btn('rAt','top','回到开篇 ↑','goNext')}</div>
        ${readSection('clinic','rClinical',`<div class="rCategory">临床现场　/　${E(clinic.kind)}</div><h2>${E(clinic.heading)}</h2>${deckText(clinic.body)}${evidence(c,clinic.refs)}`)}
        ${steps}${compareStudies(c)}
        ${readSection('end','rEnd',`<div class="rCategory">从选题中学什么　·　编者分析</div>${deckText(c.lesson)}<div class="rNext"><strong>还有一问</strong>${deckText(c.next)}</div>`)}
        ${readSection('sources','rSources',`<h2>资料与延伸阅读</h2><p>本文由编者据公开资料撰写。人物和患者经历为中文转述，章内编号可查原文。选题练习为阅读提示，不作为个人诊疗建议。</p>
          ${vlist.length?`<div class="rVoices">${vlist.map(v=>btn('voice',V.indexOf(v),`<span>${E(vYear(v))} · ${E(short(v.person).split(' ').at(-1))}</span><b>${E(v.title)}</b>${icon('next',14)}`,'voiceLine')).join('')}</div>`:''}
          <details class="rFullRefs"><summary>全部出处与原文链接 · ${all.length} ${icon('plus',16)}</summary>${all.map((id,i)=>sourceRow(id,i)).join('')}</details>
          ${c.also?.length?`<div class="rLabline">${c.also.map(i=>person(i,30)).join('')}</div>`:''}
          ${jRelated(j=>j.cases.some(z=>z.book===c.id))}${pathStrip(c,true)}${markedBooks(moreReads.map(i=>bk.get(i)),'接着读')}
          <div class="row">${btn('rIndex','',icon('back')+(judgmentMap.has(st.judge)?' 科学家的判断':' 深读目录'),'textlink')}${btn('rAt','top','回到开篇','subtle')}</div>`)}
      </article></div></div>`
  }

  function readAction(k,i,b){
    switch(k){
      case 'rJumpShelf':nav({v:'read',...keep(),shelf:i});break
      case 'rClear':nav({v:'read',shelf:st.shelf});break
      case 'rBy':setState({by:i});break
      case 'dShare':share({...st,dec:i});break
      case 'rSelectDecision': if(i===st.dec)focusDecision(i);else setState({dec:i});break
      case 'rDecide':nav({v:'read',shelf:'taste',dec:i});focusDecision(i);break
      case 'rScene':{
        const [dec,paper,at]=i.split('.')
        nav({v:'read',...keep(),...rContext(),dec,paper,at})
        break
      }
      case 'rPath':{
        const [path,id,at]=i.split('.')
        if(!bk.has(id)||!pathById(path)?.stops.some(s=>s.book===id))break
        nav({v:'read',...keep(),shelf:'paths',lens:st.lens,path,paper:id,at})
        break
      }
      case 'rOpen':{
        const [id,t]=i.split('.')
        if(!bk.has(id))break
        const base=st.v==='read'?{...keep(),...rContext()}:{}
        if(st.v==='read'&&st.paper===id){closePanel();pointTo(t||'top')}
        else nav({v:'read',...base,paper:id,at:t})
        break
      }
      case 'rRR':rrChange(i);break
      case 'rEp':changeEpisodes(i);break
      case 'rItem':changeMissing(i);break
      case 'rGuess':changeMissing(mCurrent(),i);break
      case 'rAngle':changeAngle(i);break
      case 'rTrace':changeTrace(i);break
      case 'rCarbon':changeCarbon(i);break
      case 'rVessel':changeVessel(b);break
      case 'rSpark':changeSpark(b);break
      case 'rMetric':selectMeasure(i);break
      case 'rProof':pop('proof',i);break
      case 'rShelf':setState({shelf:i==='lab'?'':i,by:'',dec:'',path:''});break
      case 'rLens':nav({v:'read',lens:i});break
      case 'rReset':nav({v:'read'});break
      case 'rIndex':{
        if(judgmentMap.has(st.judge)){judgmentAction('jBack');break}
        const path=st.path
        nav({v:'read',...keep(),...rContext()})
        if(st.shelf==='taste'&&st.dec)focusDecision(st.dec)
        else if(scrollCache.has(lastBody))window.scrollTo(0,scrollCache.get(lastBody))
        else if(pathById(path)) {
          const section=$$('.threadCard').find(e=>e.dataset.path===path)
          if(section)scrollTo(0,scrollY+section.getBoundingClientRect().top-$('#nav').offsetHeight-18)
        }
        break
      }
      case 'rSave':{
        const c=bk.get(i)
        if(saved.has(i))saved.delete(i);else saved.add(i)
        try {localStorage.setItem(savedKey,JSON.stringify([...saved]));say(saved.has(i)?'已收藏到当前浏览器':'已取消收藏')}catch{say('此浏览器只允许当次收藏')}
        if(st.shelf==='saved'&&!st.paper){lastBody='';render('keep')}
        else b.outerHTML=smallMark(c,!!st.paper)
        break
      }
      case 'rAt': pointTo(i); break
      case 'memoSave':writeMemo(i);break
      case 'memoClear':writeMemo(i,true);break
      case 'memoDownload':exportMemos();break
      case 'rPrint':window.print();break
      default:return false
    }
    return true
  }
  let printClosed=[]
  addEventListener('beforeprint',()=>{
    printClosed=$$('.rArticle details:not([open]):not(.rMobileToc):not(.memoEdit)')
    printClosed.forEach(e=>e.open=true)
  })
  addEventListener('afterprint',()=>printClosed.forEach(e=>e.open=false))


  // 跨实验室对读。页面位置可共享，读者的选择只驻留本页内存。
  const judgments=data.judgments||[], judgmentMap=new Map(judgments.map(j=>[j.id,j]))
  const jMatches=(j,predicate)=>j.cases.some(c=>c.people.some(predicate))
  const jQuery=j=>norm(['科学家的判断',JSON.stringify(j),...j.cases.flatMap(c=>c.people.map(i=>L[i].name+' '+L[i].org+' '+(L[i].alias||'')))].join(' '))
  const jIndex=new Map(judgments.map(j=>[j,jQuery(j)]))
  const jPicks=new Map()
  const jStep=()=>['evidence','compare'].includes(st.phase)?st.phase:'before'
  const jThemes=()=>judgments.filter(j=>jMatches(j,p=>set.has(p)))
  const jActive=(items=jThemes())=>items.find(j=>j.id===st.judge)||items[0]
  const stages=[['before','当时的线索'],['evidence','后来的证据'],['compare','放在一起读']]
  const jCaseLabel=(j,n)=>j.cases[n].people.map(p=>short(p).split(' · ')[0].split(' ').at(-1)).join(' 与 ')
  function jRelated(ok) {
    const use=judgments.filter(ok)
    return !use.length?'':`<div class="markedBooks jRelated"><small>科学家的判断 · 跨实验室对读</small>${use.map(j=>btn('jOpen',j.id,`<span>${E(j.title)}</span>${icon('next',14)}`,'markedLink')).join('')}</div>`
  }
  function jWhere(j,z,n){
    return `<div class="jNames">${z.people.map(p=>person(p,35)).join('')}</div><div class="jPlace">${E(z.place)}　·　${E(z.when)}</div>`
  }
  function jCheck(j,z,n){
    const current=jPicks.get(j.id+'.'+n)
    return `<div class="jQuestion"><h3>${E(z.ask)}</h3><div role="group" aria-label="${E(z.ask)}">${z.options.map((o,k)=>`<button data-do="jPick" data-id="${n}.${k}" class="jOption" aria-pressed="${current===k}" aria-controls="jHelp${n}"><i>${String.fromCharCode(65+k)}</i><span>${E(o.title)}</span></button>`).join('')}</div>
      <p class="jFeedback" id="jHelp${n}" aria-live="polite">${z.options[current]?E(z.options[current].note):'选择一条思路，看看它能回答什么。'}</p></div>`
  }
  function jThen(j,z,n){
    const chosen=z.options[jPicks.get(j.id+'.'+n)]
    const c=bk.get(z.book)
    return `${chosen?`<div class="jYour">你先想到的做法　${E(chosen.title)}</div>`:''}
      <div class="jReport"><small>取舍依据　·　${E(z.from)}</small><h3>${E(z.decisionTitle)}</h3><p>${E(z.chosen)}</p>
      <small>后来的证据　·　${E(z.outcomeFrom)}</small><h3>${E(z.outcomeTitle)}</h3><p>${E(z.then)}</p></div>
      <div class="jLimit"><small>编者分析　·　证据的边界</small><p>${E(z.limit)}</p></div>
      <div class="jRefs"><small>查原始材料　·　沿用深读篇内序号</small>${evidence(c,z.refs)}</div>
      ${btn('jRead',n,'回到研究历程 '+icon('arrow',15),'textlink',c.title)}`
  }
  function jCompare(j){
    const extra=bk.get(j.link[0])
    return `<div class="jCompare"><div class="jCompareBody"><div class="rCategory">编者对读</div>
    <div class="jSummary">${j.cases.map((z,n)=>btn('jRead',n,E(jCaseLabel(j,n))+' '+icon('arrow',14),'textlink')).join('')}</div>
    <section><h3>他们怎样作判断</h3><p>${E(j.shared)}</p></section>
    <section><h3>哪里不能照搬</h3><p>${E(j.difference)}</p></section></div>
    <div><div class="jAsk"><div class="rCategory">下次读论文时试试</div><p>${E(j.tip)}</p></div>
      <div class="jCompanion"><small>再看一组材料</small><p>${E(j.aside)}</p>${btn('jRead','more',E(extra.title)+' '+icon('next',15),'textlink')}</div></div></div>`
  }
  function judgmentPage(){
    const cards=jThemes(), j=jActive(cards), stage=jStep(),i=stages.findIndex(([x])=>x===stage)
    const start=heading('科学家的判断','RESEARCH DECISIONS','回到答案揭晓以前。先替两支团队各选一条路，再看他们实际做了什么，哪些证据改变了判断。')
    if(!j)return start+empty('当前条件没有匹配的对读')
    const n=judgments.indexOf(j),next=cards[(cards.indexOf(j)+1)%cards.length]
    return `<div class="jPage">${start}
      <div class="jPicker" aria-label="对读主题">${cards.map(q=>`<button data-do="jTopic" data-id="${q.id}" aria-pressed="${q===j}"><i>${num(judgments.indexOf(q)+1)}</i>${E(q.theme)}</button>`).join('')}</div>
      ${cards.length<judgments.length?'<p class="jNotice">每组至少有一人符合当前条件，另一方保留作比较。</p>':''}
      <article class="jSheet" data-judge="${j.id}">
        <div class="jOpening">
        <div class="row"><div class="rCategory">对读 ${num(n+1)}　/　${E(j.theme)}</div>${btn('jShare','','分享此页 '+icon('share',15),'subtle')}</div>
        <h2>${E(j.title)}</h2><p>${E(j.intro)}</p>
        </div><div class="jStages" role="group" aria-label="阅读进度">${stages.map(([k,label],ix)=>`<button data-do="jStage" data-id="${k}" aria-pressed="${k===stage}"><i>${ix+1}</i>${label}</button>`).join('')}</div>
        ${stage==='compare'?jCompare(j):`<div class="jColumns">${j.cases.map((z,n)=>`<section class="jCase">
          ${jWhere(j,z,n)}
          ${stage==='before'?`<p class="jClue">${E(z.clues)}</p>${jCheck(j,z,n)}`:jThen(j,z,n)}
          </section>`).join('')}</div>`}
        <div class="jMove"><div class="jNote">${stage==='before'?'备选方案和提示由编者拟写，不计分。选择仅在本次打开期间保留，不随链接分享。':stage==='evidence'?'回忆与原始论文分开标注。点资料编号，可查看对应段落及原始出处。':'在“研究深读”里还可以按问题查找更多短篇对读。'}</div>
        <div class="jActions">${i>0?btn('jStage',stages[i-1][0],icon('back',13)+stages[i-1][1],'subtle'):''}
        ${i<2?btn('jStage',stages[i+1][0],(i?'对照两组判断':'看后来的证据')+' '+icon('arrow',15),'jNext'):next!==j?btn('jTopic',next.id,'下一组 · '+E(next.theme)+' '+icon('arrow',15),'jNext'):btn('jStage','before','重新读一遍','jNext')}</div></div>
      </article>
      <div class="row jMore"><div><h3>更多关于学术品味的讨论</h3><p>从选择方向到接手实验室，${decisions.length} 组短篇对读都能回到当事人的材料。</p></div>${shelves('taste')}</div>
    </div>`
  }
  function jFocus(){
    const elem=$('.jSheet')
    if(elem&&elem.getBoundingClientRect().top<$('#nav').offsetHeight)
      scrollTo(0,scrollY+elem.getBoundingClientRect().top-$('#nav').offsetHeight-12)
  }
  function judgmentAction(k,i,b){
    const j=jActive()
    if(k==='jOpen'){nav({v:'judge',judge:i});return true}
    if(k==='jBack'&&judgmentMap.has(st.judge)){nav({v:'judge',...keep(),judge:st.judge,phase:jStep()});return true}
    if(!j||st.v!=='judge')return false
    switch(k){
      case 'jTopic':view('judge',{judge:i});break
      case 'jStage':setState({judge:j.id,phase:i},true);jFocus();break
      case 'jShare':share({...st,judge:j.id,phase:jStep()});break
      case 'jRead':{
        const [paper,at]=i==='more'?j.link:[j.cases[i].book,j.cases[i].at]
        nav({v:'read',...keep(),paper,at,judge:j.id,phase:jStep()})
        break
      }
      case 'jPick':{
        const [n,a]=i.split('.').map(Number)
        jPicks.set(j.id+'.'+n,a)
        const box=b.closest('.jQuestion')
        box.querySelectorAll('.jOption').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'))
        box.querySelector('.jFeedback').textContent=j.cases[n].options[a].note
        break
      }
      default:return false
    }
    return true
  }

const index = new Map(
  labs.map((l) => [
    l,
    norm(
      [
        l.name,
        l.group || l.name + ' Lab',
        l.alias,
        O[l.org].alias,
        aff(l).flat().join(' '),
        l.fields.map((f) => [F[f].name, F[f].topics, F[f].q]),
        l.tags,
        l.bio,
        l.question,
        l.route,
        A.filter((e) => rel(e, l.id)).map((e) => es.get(e)),
        V.filter((v) => v.person === l.id).map((v) => [v.title,v.summary,v.analysis]), l.taste, l.future,
        l.url,
      ].join(' '),
    ),
  ]),
)
const mentor = (id) => family.filter((r) => r.to === id),
  students = (id) => family.filter((r) => r.from === id)
// 路由仅在井号内存储导航状态。地址中不包含头像数据。
let st = {},
  list = [],
  set = new Set(),
  sub = 'overview',
  story = 0,
  lastBody = '',
  mapCtl = null,
  previousFocus = null,
  dialogHistory = [],
  scrollCache = new Map(),
  lastHash = '',
  toastTimer
function hydrate(el = document) {
  for (let i of el.querySelectorAll('img[data-pic]')) {
    let id = i.dataset.pic
    i.decoding = 'async'
    if (!i.closest('dialog')) i.loading = 'lazy'
    i.src = pictures[id]
    i.removeAttribute('data-pic')
  }
  for (let i of el.querySelectorAll('[data-plate]')) i.src = plate
}
function say(s) {
  $('#notice').textContent = s
  $('#notice').classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#notice').classList.remove('show'), 2600)
}
const parse = () => Object.fromEntries(new URLSearchParams(location.hash.slice(1)))
const hash = (p) =>
  '#' + new URLSearchParams(Object.entries(p).filter(([k, v]) => v != null && v !== '')).toString()
const keep = () => Object.fromEntries(filters.map((k) => [k, st[k] || '']))
function nav(v, params = {}, replace = false, preserve = false) {
  let p = { ...v, ...params },
    h = hash(p)
  if (h === location.hash && pane.open && !p.open) {
    pane.close()
    return
  }
  if (location.hash) scrollCache.set(lastBody, scrollY)
  history[replace ? 'replaceState' : 'pushState'](null, '', h)
  render(preserve ? 'keep' : 'new')
}
const setState = (x, stay = false, rep = false) => nav(st, { open: '', id: '', cam: '', ...x }, rep, stay)
const view = (v, p = {}) => nav({ v, ...keep() }, p)
const pop = (open, id = '', replace = false) => {
  if (pane.open && st.open && !(open === st.open && String(id) === st.id) && !replace)
    dialogHistory.push([st.open, st.id, pane.scrollTop])
  nav(st, { open, id: String(id) }, !!st.open, true)
}
function closePanel() {
  dialogHistory = []
  if (st.open) {
    nav(st, { open: '', id: '' }, true, true)
  } else if (pane.open) pane.close()
}
function eligible(a, p) {
  return (
    (!p.org || p.org === a[0]) &&
    (!p.country || p.country === a[2]) &&
    (!p.status || (p.status === 'now' ? current(a) : !current(a)))
  )
}
function filtered(p) {
  return labs.filter(
    (l) =>
      (!p.who || p.who === l.id) &&
      (!p.star || l.star) &&
      (!p.field || l.fields.includes(p.field)) &&
      (!p.also || l.fields.includes(p.also)) &&
      (!p.tags || p.tags.split(',').every((t) => l.tags.includes(t))) &&
      aff(l).some((a) => eligible(a, p)) &&
      (!p.q || matches(index.get(l), p.q)),
  )
}
function bar() {
  let on = filters.filter((k) => st[k] && k !== 'star')
  return `<div class="filterbtns">${btn('star', '', icon('star', 15) + ' Star', 'light' + (st.star ? ' starred' : ''), '只看编辑精选人物')}${btn('filters', '', icon('filter', 17) + ' 筛选' + (on.length ? ' · ' + on.length : ''), 'light' + (on.length ? ' on' : ''))}</div>`
}
function chips() {
  if (!filters.some((k) => st[k])) return ''
  const labels = {
    also: st.also ? '交叉 · ' + F[st.also]?.name : '',
    field: F[st.field]?.name,
    tags: st.tags?.split(',').join(' + '),
    status: st.status === 'now' ? '现任' : '历史与荣休',
    who: L[st.who]?.name,
    star: '★ Star',
  }
  return `<div class="chips">${filters
    .filter((k) => st[k])
    .map((k) => btn('remove', k, E(labels[k] || st[k]) + icon('close', 12), 'chip'))
    .join('')}${btn('clear', '', '全部重置', 'subtle')}<small>${list.length} 位研究者</small></div>`
}
function render(how = 'back') {
  const old = lastBody
  st = parse()
  if (!navs.some((a) => a[0] === st.v)) st.v = 'home'
  if (!F[st.field]) delete st.field
  if (!F[st.also] || st.also === st.field) delete st.also
  if (!L[st.who]) delete st.who
  const body = { ...st }
  delete body.open
  delete body.id
  lastBody = hash(body)
  let changed = lastBody !== old
  if (changed) {
    list = filtered(st)
    set = new Set(list.map((l) => l.id))
    mapCtl = null
    sub = homeNav.some((a) => a[0] === st.tab) ? st.tab : 'overview'
    $('#nav').innerHTML =
      `<div class="navin wrap">${btn('start', '', `<i>${icon('logo', 28)}</i><span>Cardio <em>Atlas</em></span>`, 'logo', '回到图谱首页')}<nav>${navs.map(([v, n]) => btn('view', v, '<span class="navWide">'+n+'</span><span class="navMini">'+(({read:'深读',judge:'判断',home:'方向',map:'地图',voice:'观点',tree:'师承'})[v]||n)+'</span>', v === st.v ? 'active' : '',n)).join('')}</nav><div class="navtools">${btn('search', '', icon('search', 17) + '<span>搜索人物、论文…</span><kbd>/</kbd>', 'searchbtn', '全局搜索')}${btn('share', '', icon('share', 20), 'square', '分享此视图')}${btn('about', '', icon('info', 19), 'square', '关于图谱与资料来源')}</div></div>`
    main.innerHTML = `<div class="wrap">${{ home, map: mapPage, tree: treePage, labs: labPage, time: timePage, voice: voicePage, read: readingPage, judge: judgmentPage }[st.v]()}</div>`
    if (st.v === 'map') initMap()
    if (st.v === 'tree') {
      let el = $('.treewrap')
      if (el) {
        let t = $('.treeperson:not(.related)')
        el.scrollLeft =
          st.who && t ? t.offsetLeft + 83 - el.clientWidth / 2 : (el.scrollWidth - el.clientWidth) / 2
        $('.treeList').scrollLeft = Math.max(0, ($('.treeList .on')?.offsetLeft || 0) - 12)
      }
    }
    $('#foot').innerHTML =
      `<div class="wrap"><span>Cardio Atlas　·　心血管研究图谱　/　${data.version}</span>${btn('about', '', '资料来源与收录方法 ' + icon('out', 14), 'subtle')}</div>`
    hydrate()
    if (how !== 'keep') window.scrollTo(0, how === 'back' ? scrollCache.get(lastBody) || 0 : 0)
    if (st.v === 'home' && sub !== 'overview' && how === 'new')
      window.scrollTo(0, Math.max(0, $('.sectionNav').getBoundingClientRect().top + scrollY - 88))
    if (st.v==='read'&&bk.has(st.paper)){
      if(st.at&&(how==='new'||(how==='back'&&!scrollCache.has(lastBody))))pointTo(st.at)
      scrollReading()
    }
    if(st.v==='read'&&st.shelf==='taste'&&!st.paper&&st.dec&&(how==='new'||(how==='back'&&!scrollCache.has(lastBody))))focusDecision(st.dec)
    if ($('.active')) $('nav').scrollLeft = $('nav .active').offsetLeft - $('nav').offsetLeft - 60
  }
  if (st.open) detail()
  else {
    if (pane.open) pane.close()
    dialogHistory = []
  }
  document.title =
    [
      st.open === 'lab' && L[st.id]?.name,
      st.open === 'story' && S[st.id]?.title,
      st.open === 'org' && st.id,
      st.v==='read' && bk.get(st.paper)?.title,
      st.v==='judge' && jActive()?.title,
      F[st.field]?.name,
      navs.find((a) => a[0] === st.v)[1],
    ].find(Boolean) + ' · 心血管研究图谱'
}

const labCount = (ls) => uniq(ls.map((l) => l.group || l.id)).length
const fLabs = (f) => list.filter((l) => l.fields.includes(f))
// 首页专题与五大问题组。
function feature() {
  let a = S[story]
  return `<div class="row"><span class="kicker">${icon('book', 15)} 专题选读</span>${btn('stories', '', `全部 ${S.length} 篇 ${icon('next', 13)}`, 'subtle')}</div>${btn('story', story, `<h3>${a.title}</h3><p>${a.desc}</p>`, 'feattext')}<div class="row">${btn('story', story, `开始阅读 ${icon('arrow', 17)}`, 'textlink')}<div class="inline">${btn('prevStory', '', icon('back', 15), 'circ', '上一篇')}<small class="serial">${num(story + 1)} / ${num(S.length)}</small>${btn('nextStory', '', icon('next', 15), 'circ', '下一篇')}</div></div>`
}
function hero() {
  return `<section class="hero"><div class="intro"><div class="eyebrow"><span class="atlasEn">CARDIOVASCULAR RESEARCH ATLAS</span> <span class="editionNote">深读版</span></div><h1>心血管研究图谱</h1><p>从病房里的疑问出发，读实验室怎样选题、求证和改变判断。</p><div class="metrics">${[
    [books.length, '实验室深读'],
    [labs.length, '研究者'],
    [A.length, '研究节点'],
    [V.length, '公开观点'],
  ]
    .map(([n, lab], i) => btn('view', ['read', 'labs', 'time', 'voice'][i], `<strong>${n}</strong>${lab}`))
    .join(
      '',
    )}</div></div><div class="plate">${btn('plate', '', `<img data-plate alt="格雷解剖学第 491 图，心脏后面观">`, '', '放大解剖图及查看出处')}</div><aside id="feature">${newFeature()}</aside></section>`
}
const symbols = [
  `<path d="M1 18h7l3-7 5 16L21 3l4 15h9"/>`,
  `<path d="M16 29C-3 17 1 6 9 6q5 0 7 5 5-9 12-3 8 8-12 21ZM16 11v6l-5 4m5-4 5 3m-5-3v8"/>`,
  `<ellipse cx="10" cy="11" rx="8" ry="5" transform="rotate(-30 10 11)"/><ellipse cx="23" cy="23" rx="8" ry="5" transform="rotate(-30 23 23)"/><path d="M7 12l5-3m9 15 4-2M2 24l7 4m14-24 6 4"/>`,
  `<path d="M12 32V22Q12 16 5 13L1 11M22 32V22Q22 16 29 13L33 11M17 27V19M17 16 6 8M17 16 28 8M6 8 7 2M6 8 1 6M28 8l-1-6m1 6 5-2"/>`,
  `<path d="M6 2C6 17 28 17 28 32M28 2C28 17 6 17 6 32M7 6h20M10 11h14M7 28h20m-17-5h14"/>`,
]
function overview() {
  return `<div class="atlasgrid">${G.map((g, i) => {
    let v = list.filter((l) => g.fields.some((f) => l.fields.includes(f))),
      ids = uniq([
        ...g.fields.flatMap((f) => F[f].picks.slice(0, 2)),
        ...v.filter((x) => x.star).map((x) => x.id),
        ...v.map((l) => l.id),
      ]).filter((id) => set.has(id) && pictures[id] && v.includes(L[id]))
    if (ids.length < 3) ids = uniq([...ids, ...v.map((l) => l.id)])
    return `<section class="group" style="--ink:${g.color}"><div class="row"><svg width="36" height="36" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${symbols[i]}</svg><span class="serial">0${i + 1}</span></div><h3>${g.name}</h3><p>${g.q}</p><div class="branches">${g.fields.map((f) => btn('field', f, `<span>${F[f].name}</span><small>${fLabs(f).length}</small>${icon('next', 13)}`, fLabs(f).length ? '' : 'dim')).join('')}</div><div class="row">${faces(ids, 4, 31)}<small>${v.length} 人</small></div></section>`
  }).join(
    '',
   )}</div>${filters.some(k=>st[k])?'':shortShelf()}<div class="row below"><h2>顺着研究线索读</h2>${btn('tab', 'connections', '全部联系 ' + icon('arrow'), 'textlink')}</div>${relationList(
    ['morrell-humbert', 'ware-sliwa', 'lifton-levy', 'cheng-voigt', 'brown-hobbs', 'mcalpine-natarajan']
      .map((k) => R.find((r) => r.id === k))
      .filter((r) => r && (set.has(r.from) || set.has(r.to))),
    true,
  )}`
}
function relationList(edges, teaser = false) {
  return edges.length
    ? `<div class="relations">${edges.map((r) => `<article><div class="pair"><div>${person(r.from, 38)}</div>${btn('edge', r.id, `<i></i><span>${E(r.type)}</span><i></i>`, 'wire', '阅读关系 · ' + r.title)}<div>${person(r.to, 38)}</div></div>${btn('edge', r.id, `<span>${E(r.title)}</span>${icon('arrow', 15)}`, 'reltext')}</article>`).join('')}</div>`
    : empty('没有符合条件的联系')
}
function labCards(ls) {
  if (!ls.length) return empty()
  return `<div class="labs">${ls.map((l) => `<article>${btn('lab', l.id, `<div class="rowname">${av(l.id, 49)}<div><b>${E(l.name)} ${star(l.id)}</b><small>${E(l.group || l.status + ' · ' + l.city)}</small></div></div><p>${E(st.star && l.whyStar ? l.whyStar : l.question)}</p>`, 'labhead')}${orgbtn(l.org)}<div class="inline wrapline">${l.fields.map(fieldBtn).join('')}</div></article>`).join('')}</div>`
}
function branch() {
  let base = filtered({ ...st, field: '' }),
    f = st.field || Object.keys(F).find((k) => fLabs(k).length) || 'rhythm',
    d = F[f],
    ls = fLabs(f).sort((a, b) => Number(b.star) - Number(a.star))
  let rs = R.filter((r) => ls.some((l) => l.id === r.from || l.id === r.to) && !isTree(r))
  return `<div class="branchlayout"><aside class="dir">${G.map((g) => `<div><small>${g.name}</small>${g.fields.map((k) => btn('field', k, `${F[k].name}<small>${base.filter((l) => l.fields.includes(k)).length}</small>`, k === f ? 'on' : '')).join('')}</div>`).join('')}</aside><div class="fill"><div class="paper branchHead" style="--ink:${d.color}"><div class="row"><div class="kicker">${d.name}</div><span class="muted">${ls.length} 位研究者</span></div><h2>${d.q}</h2><p>${d.about}</p><div class="inline wrapline">${d.topics.map((t) => `<span class="micro">${t}</span>`).join('')}</div>
 <div class="inline wrapline space">${btn('ft', f, icon('clock') + ' 方向时间轴', 'textlink')}${btn('fm', f, icon('globe') + ' 机构分布', 'textlink')}${btn('fv', f, icon('book') + ' 研究者观点', 'textlink')}</div></div>
 ${
   ls.length
     ? `<h3 class="blockTitle">代表性研究路线</h3>${uniq([...d.picks, ...ls.map((l) => l.id)])
         .filter((i) => ls.includes(L[i]))
         .slice(0, 3)
         .map((id) => `<div class="route">${person(id, 38)}<p>${E(L[id].route)}</p></div>`)
         .join('')}`
     : ''
 }
 ${branchReading(f,ls)}
 ${rs.length ? `<div class="row below"><h3>研究联系</h3>${btn('morelinks', f, `共 ${rs.length} 条 ` + icon('arrow', 15), 'textlink')}</div>${relationList(rs.slice(0, 2))}` : ''}
 <h3 class="blockTitle">相关实验室</h3>${labCards(ls)}</div></div>`
}
function tagButtons(ls, action = 'tag') {
  const sel = st.tags?.split(',') || []
  return `<div class="tagcloud">${taglist
    .map((t) => [t, ls.filter((l) => l.tags.includes(t)).length])
    .filter(([t, n]) => n || sel.includes(t))
    .map(([t, n]) => btn(action, t, E(t) + ` <small>${n}</small>`, sel.includes(t) ? 'chosen' : ''))
    .join('')}</div>`
}
function cross() {
  const combos = [
    ['单细胞', '空间组学'],
    ['房颤', '离子通道'],
    ['遗传学', '家系研究'],
    ['免疫', '动物模型'],
    ['临床试验', '营养'],
    ['炎症', '克隆性造血'],
  ]
  return `<div class="paper"><h3>哪些团队同时在做这两件事？</h3><p>可以组合两个研究方向，再叠加方法或疾病标签。数字表示同时符合当前条件的人数。</p><div class="toolrow">${fieldSelect()} × ${select(
    'also',
    Object.values(F)
      .filter((f) => f.id !== st.field)
      .map((f) => [f.id, f.name + ' · ' + filtered({ ...st, also: f.id }).length]),
    st.also,
    '交叉方向',
  )}</div><div class="inline wrapline">${combos
    .filter((ts) => labs.some((l) => ts.every((t) => l.tags.includes(t))))
    .map((ts) => btn('combo', ts.join(','), ts.join(' × '), 'light'))
    .join(
      '',
    )}</div>${tagButtons(list)}</div><div class="row below"><h3>交叉结果 · ${list.length} 人</h3>${btn('clear', '', '重置筛选', 'subtle')}</div>${labCards(list)}`
}
function connections() {
  let rs = R.filter((r) => (set.has(r.from) || set.has(r.to)) && (!st.type || st.type === r.type))
  return `<div class="toolrow">${fieldSelect()}${select('type', uniq(R.map((r) => r.type)), st.type, '全部关系')}${select('who', peopleOpts(), st.who, '全部研究者')}<small>共 ${rs.length} 条 · 点击连线阅读全文，保留关联的另一方</small></div>${relationList(rs)}`
}
const fieldSelect = () =>
  select(
    'field',
    Object.values(F).map((f) => [f.id, f.name]),
    st.field,
    '全部方向',
  )
const peopleOpts = (ls = labs) => ls.map((l) => [l.id, l.name]).sort((a, b) => sort(a[1], b[1]))
function home() {
  return `${sub === 'overview' ? hero() : ''}<div class="sectionNav row">${tabs('tab', homeNav, sub)}${bar()}</div>${chips()}${{ overview, branch, cross, connections }[sub]()}`
}
function heading(title, over, desc) {
  return `<div class="pagehead"><div><div class="eyebrow">${over}</div><h1>${title}</h1><p>${desc}</p></div>${bar()}</div>${chips()}`
}
const sortLabs = (ls) => [...ls].sort((a, b) => Number(b.star) - Number(a.star) || sort(a.name, b.name))
function labPage() {
  return (
    heading(
      '实验室与人物',
      'PEOPLE & LABS',
      `收录 ${labs.length} 位研究者的工作。共建实验室的两位负责人各有独立小传。`,
    ) +
    `<div class="toolrow">${fieldSelect()}${select('country', countries, st.country, '国家与地区')}${select('org', names, st.org, '大学、研究所与医院')}${select('who', peopleOpts(), st.who, '全部研究者')}<small>${list.length} 位研究者</small></div>${labCards(sortLabs(list))}`
  )
}

const titleOf = (e) => e.cn || e.title
const evsrc = (e) =>
  ext(
    e.source,
    e.journal
      ? e.journal + ' · ' + (e.referenceYear || e.year)
      : /pubmed/.test(e.source)
        ? 'PubMed'
        : '原始出处',
  )
// 里程碑与公开观点共用同一套人员编号。
function milestone(e, simple = false) {
  const t = e.originalTitle || e.title
  return `<div class="ev" style="--ink:${F[e.field].color}"><time>${e.year}</time><div><div class="inline wrapline">${fieldBtn(e.field)}<span class="badge">${E(e.type)}</span>${e.key ? '<small class="gold">关键进展</small>' : ''}</div>${btn('event', e.id, E(titleOf(e)), 'eventtitle')}
 ${simple ? '' : `<p>${E(e.finding)}</p>`}<div class="inline wrapline names">${e.relation ? `<small>${E(e.relation)}</small>` : ''}${e.people.map((id) => person(id, 23)).join('')}</div>
 <details><summary>背景、突破与遗留问题</summary><div class="prose"><h4>当时的难题</h4><p>${E(e.context)}</p><h4>怎样推进</h4><p>${E(e.finding)}</p><h4>接下来要解释什么</h4><p>${E(e.limits)}</p></div><div class="ref">${E(t)}<br>${evsrc(e)} ${e.preprint ? ext(e.preprint.url,'此前预印本') : ''} ${e.doi ? ext('https://doi.org/' + e.doi, 'DOI ' + e.doi) : ''}</div></details></div></div>`
}
function timePage() {
  let mode = st.mode || 'all'
  let lo = +st.lo || 0,
    hi = +st.hi || yearMax
  let years = uniq(A.map((e) => e.year)).sort((x, y) => y - x)
  let ls = A.filter(
    (e) =>
      (!st.field || e.field === st.field) &&
      e.people.some((i) => set.has(i)) &&
      (mode !== 'key' || e.key) &&
      (mode !== 'recent' || e.year >= yearMax - 2) &&
      e.year >= lo &&
      e.year <= hi &&
      (!st.q ||
        matches(es.get(e), st.q) ||
        e.people.some((i) => matches(norm(L[i].name + ' ' + L[i].org + ' ' + L[i].tags), st.q))),
  )
  ls.sort((a, b) => (st.order === 'old' ? 1 : -1) * (a.year - b.year))
  return (
    heading(
      '研究里程碑',
      'MILESTONES',
      `从 ${Math.min(...years)} 到 ${yearMax} 年。以工作首次发表或正式刊期为轴，展开可读实验背景与证据边界。`,
    ) +
    `<div class="toolrow">${fieldSelect()}${select('who', peopleOpts(), st.who, '全部研究者')}${select('lo', [...years].reverse(), st.lo, '起始年')}<span>至</span>${select('hi', years, st.hi, '截止年')}${select('order', [['old', '由早到晚']], st.order, '由近到远')}</div>
 <div class="row timebar">${tabs(
   'mode',
   [
     ['all', '全部记录'],
     ['key', '关键进展'],
     ['recent', `${yearMax - 2} 年以来`],
   ],
   mode,
   'pills',
 )}<small>${ls.length} 条</small></div>
 <div class="readcol">${ls.length ? ls.map((e) => milestone(e)).join('') : empty(lo > hi ? '起始年份晚于截止年份' : '没有符合条件的研究')}</div>`
  )
}
function voiceCard(v) {
  return `<article class="voiceCard"><div class="row">${person(v.person, 36)}<small>${E(v.date)}</small></div><div class="meta">${E(v.type)}</div>${btn('voice', V.indexOf(v), E(v.title), 'eventtitle')}<div class="prose"><h4>公开材料转述</h4><p>${E(v.summary)}</p><div class="analysis"><h4>编者分析</h4><p>${E(v.analysis)}</p></div></div>
 <div class="row">${ext(v.source, '查看出处')}${btn('voice', V.indexOf(v), '关联阅读 ' + icon('arrow', 14), 'subtle')}</div></article>`
}
function voicePage() {
  const opts = labs.filter((l) => V.some((v) => v.person === l.id))
  let ls = V.filter(
    (v) =>
      set.has(v.person) &&
      (!st.compare || (dated(v) && V.some((j) => j.person === v.person && dated(j) && vYear(j) !== vYear(v)))),
  )
  if (st.compare) ls.sort((a, b) => sort(short(a.person),short(b.person)) || voiceByDate(a,b))
  else ls.sort((a, b) => voiceByDate(a,b,-1))
  return (
    heading(
      '科学家公开观点',
      'IN THEIR WORDS',
      '访谈、讲座、回忆与观点文章。正文为中文转述，编者的理解单独列出。',
    ) +
    `<div class="toolrow">${fieldSelect()}${select('who', peopleOpts(opts), st.who, '全部研究者')}${btn('compare', '', icon('clock', 15) + ' 跨年对读', st.compare ? 'light on' : 'light')}<small>共 ${ls.length} 则</small>${shelves('taste')}</div>${ls.length ? `<div class="voices">${ls.map(voiceCard).join('')}</div>` : empty()}`
  )
}
const fcolors = ['#3a7067', '#9d423c', '#946727', '#496e88']
// 在有向无环图中按弱连通分量分组，计算每个人的代数。
function treeComponents() {
  let parts = [],
    remaining = new Set(family.flatMap((r) => [r.from, r.to]))
  while (remaining.size) {
    let ids = [remaining.values().next().value]
    for (let i = 0; i < ids.length; i++) {
      const v = ids[i]
      remaining.delete(v)
      for (let r of family)
        if (r.from === v || r.to === v) for (let n of [r.from, r.to]) if (!ids.includes(n)) ids.push(n)
    }
    const depth = (i) => mentor(i).reduce((m, r) => Math.max(m, depth(r.from) + 1), 0)
    const down = (i) => students(i).reduce((m, r) => Math.max(m, down(r.to) + 1), 0)
    const max = Math.max(...ids.map(depth))
    const place = (i) =>
      mentor(i).length ? Math.max(...mentor(i).map((r) => place(r.from) + 1)) : max - down(i)
    const gen = ids.map(place),
      levels = Array.from({ length: Math.max(...gen) + 1 }, (_, j) => ids.filter((i, n) => gen[n] === j))
    parts.push({ ids, levels, links: family.filter((r) => ids.includes(r.from)), key: levels[0][0] })
  }
  return parts.sort((a, b) => b.levels.length - a.levels.length || b.ids.length - a.ids.length)
}
const families = treeComponents()
function treePage() {
  let ts = families.filter((c) => c.ids.some((id) => set.has(id))),
    c = ts.find((t) => t.key === st.root || t.ids.includes(st.root)) || ts[0]
  let head = heading(
    '学术师承',
    'ACADEMIC LINEAGES',
    `按有公开依据的指导关系绘制。共同署名另收在研究联系中。每个分支保留筛选对象的上下代。`,
  )
  if (!c) return head + empty('这些人物目前没有已核实的指导关系')
  const w = Math.max(
      innerWidth < 680 ? 345 : 600,
      Math.max(...c.levels.map((l) => l.length)) * (innerWidth < 680 ? 172 : 184),
    ),
    h = c.levels.length * 188 - 60
  let xy = {},
    nodes = ''
  c.levels.forEach((ids, row) =>
    ids.forEach((id, col) => {
      let x = ((col + 0.5) * w) / ids.length,
        y = row * 188 + 11
      xy[id] = { x, y }
      nodes += `<div style="top:${y}px;left:${x - 83}px" class="treeperson ${set.has(id) ? '' : 'related'}">${btn('lab', id, av(id, 42) + `<b>${E(short(id))} ${star(id)}</b><small>${E(L[id].city)}</small>`)}</div>`
    }),
  )
  let paths = '',
    labels = ''
  c.links.forEach((r, i) => {
    const a = xy[r.from],
      b = xy[r.to],
      y = a.y + 105,
      ty = b.y,
      idx = mentor(r.to).indexOf(r)
    const color = fcolors[['博士', '博士后', '共同指导', '科研训练'].indexOf(r.type)] || fcolors[0]
    const offset = mentor(r.to).length > 1 ? (-1 + idx * 2) * 23 : 0,
      xx = b.x + offset
    const bend = y + (ty - y) * (0.46 + offset / 240)
    const d = `M${a.x},${y} C${a.x},${bend + 10} ${xx},${bend - 8} ${xx},${ty}`
    let px = (a.x + xx) * 0.5,
      py = (y + ty) * 0.5
    if (c.levels[xy[r.from].y === 11 ? 0 : 1]?.length > 1 && mentor(r.to).length === 1) {
      px = 0.2 * a.x + 0.8 * xx
      py = ty - 24
    }
    if (mentor(r.to).length > 1) {
      px = b.x + (idx === 0 ? -38 : 38)
      py = ty - 21
    }
    paths += `<g data-do="edge" data-id="${r.id}" class="edgepath"><path d="${d}" stroke="${color}" stroke-width="1.7" ${r.type === '科研训练' ? 'stroke-dasharray="4 4"' : ''}/><path d="${d}" stroke="transparent" stroke-width="18"/><path d="M${xx - 4} ${ty - 6}l4 6 4-6" fill="${color}"/></g>`
    labels += `<div class="treelabel" style="left:${px}px;top:${py}px;color:${color}">${btn('edge', r.id, r.type, '', L[r.from].name + ' · ' + L[r.to].name + ' · ' + r.type)}</div>`
  })
  return (
    head +
    `<div class="toolrow">${fieldSelect()}${select('who', peopleOpts(labs.filter((l) => family.some((r) => [r.from, r.to].includes(l.id)))), st.who, '按人物定位')}<small>${ts.length} 组谱系 · 点击连线或中间的关系名查看依据</small></div><div class="split"><aside class="treeList">${ts.map((g) => btn('root', g.key, `<b>${E(g.levels[0].map(short).join(' / '))}</b><small>${g.levels.length} 代　${g.ids.length} 人 · ${F[L[g.key].fields[0]].name}</small>`, g === c ? 'on' : '')).join('')}</aside><div class="fill"><div class="paper treewrap"><div class="treecanvas" style="width:${w}px;height:${h}px"><svg width="${w}" height="${h}" fill="none">${paths}</svg>${nodes}${labels}</div></div><p class="muted note">自上而下阅读，虚线表示科研训练。窄屏可横向滚动画布。下方列出同一组的全部连线。</p>${relationList(c.links)}</div></div>`
  )
}

const W = 1080,
  H = 475
const projection = ([lon, lat]) => [(lon + 180) * 3, (86 - lat) * 3.18]
let geo = ''
// 还原 Natural Earth TopoJSON 差分弧，并处理跨越日界线的面。
function geography() {
  if (geo) return geo
  const { scale, translate } = world.transform
  const arcs = world.arcs.map((a) => {
    let x = 0,
      y = 0
    return a.map(([i, j]) => {
      x += i
      y += j
      return projection([x * scale[0] + translate[0], y * scale[1] + translate[1]]).map((v) => +v.toFixed(2))
    })
  })
  const ring = (a) => {
    let pts = a.flatMap((i) => (i < 0 ? arcs[~i].slice().reverse() : arcs[i]))
    let prev = pts[0][0]
    return (
      'M' +
      pts
        .map(([x, y]) => {
          while (x - prev > W / 2) x -= W
          while (x - prev < -W / 2) x += W
          prev = x
          return [x, y]
        })
        .join('L') +
      'Z'
    )
  }
  geo = world.objects.countries.geometries
    .filter((g) => g.id !== '010')
    .map(
      (g) =>
        `<path d="${(g.type === 'MultiPolygon' ? g.arcs.flat() : g.arcs).map(ring).join('')}" fill-rule="evenodd" vector-effect="non-scaling-stroke"/>`,
    )
    .join('')
  return geo
}
const visibleOrgs = () =>
  names.filter((o) => list.some((l) => aff(l).some((a) => a[0] === o && eligible(a, st))))
function mapPage() {
  return (
    heading(
      '全球机构地图',
      'INSTITUTIONS',
      `覆盖 ${countries.length} 个国家和地区。位置按城市标注，含任职、科研训练与历史工作地点。`,
    ) +
    `<div class="toolrow">${select('country', countries, st.country, '国家与地区')}${select(
      'org',
      names.filter((o) => !st.country || O[o].country === st.country),
      st.org,
      '全部机构',
    )}${fieldSelect()}${select(
      'status',
      [
        ['now', '现任'],
        ['past', '历史与荣休'],
      ],
      st.status,
      '全部关联',
    )}${select('who', peopleOpts(), st.who, '全部研究者')}</div>
 <div class="mapgrid"><div><div id="mapbox"><svg id="map" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="全球研究机构位置"><g id="moving"><g fill="none" stroke="#cad8d6" opacity=".65" stroke-width=".6">${Array.from({ length: 13 }, (_, i) => `<path vector-effect="non-scaling-stroke" d="M${90 * i} 0V480"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<path vector-effect="non-scaling-stroke" d="M0 ${projection([0, 60 - 30 * i])[1]}H1080"/>`).join('')}</g><g fill="#fbf9ef" stroke="#b3bfba" stroke-width=".8">${geography()}</g></g><g id="marks"></g></svg><div class="zoom">${btn('zoom', 'in', icon('plus'), '', '放大')}${btn('zoom', 'out', icon('minus'), '', '缩小')}${btn('zoom', 'fit', icon('reset'), '', '恢复世界地图')}</div><div class="mapkey"><i></i> 现任　<i></i> 历史或荣休</div></div><p class="note muted">滚轮或双指缩放，拖动平移。圆点中的数字是邻近的机构数。点击圆点查看机构，点右侧机构名阅读贡献。</p></div><div class="orglist"><div id="mapcount"></div><div id="mapitems"></div></div></div>`
  )
}
function initMap() {
  let os = visibleOrgs(),
    svg = $('#map'),
    pointers = new Map(),
    zoom = 1,
    x = 0,
    y = 0,
    last = null,
    pinch = 0,
    selectGroup = null,
    block = false
  const now = (o) => list.some((l) => holds(l, o) && st.status !== 'past')
  const el = $('#mapitems')
  const pts = os.map((o) => {
    let [x, y] = projection(O[o].coordinates)
    return { x, y, o }
  })
  let clusters = []
  function items(keys) {
    $('#mapcount').innerHTML =
      `<b>${keys.length} 家机构</b>${selectGroup ? btn('allmarkers', '', '显示全部', 'subtle') : ''}`
    el.innerHTML = keys.length
      ? keys
          .sort((a, b) => orgLabs(b).length - orgLabs(a).length)
          .map((k) => {
            let rows = orgLabs(k).filter((l) => set.has(l.id)),
              o = O[k]
            return btn(
              'org',
              k,
              `<small>${E(o.country)} · ${E(o.city)}　${now(k) ? '现任' : '历史或荣休'}</small><b>${E(k)} ${icon('next', 14)}</b><span>${uniq(
                rows.flatMap((l) => l.fields),
              )
                .slice(0, 3)
                .map((k) => F[k].name)
                .join(' / ')}</span>`,
              'orgitem',
            )
          })
          .join('')
      : empty()
    el.scrollTop = 0
  }
  function draw() {
    zoom = Math.max(1, Math.min(70, zoom))
    x = Math.min(0, Math.max(W - W * zoom, x))
    y = Math.min(0, Math.max(H - H * zoom, y))
    $('#moving').setAttribute('transform', `translate(${x} ${y}) scale(${zoom})`)
    let factor = Math.max(0.88, Math.min(2.25, W / svg.clientWidth))
    clusters = []
    for (let p of pts) {
      let px = p.x * zoom + x,
        py = p.y * zoom + y
      let c = clusters.find((c) => Math.hypot(px - c.x, py - c.y) < 30 * factor)
      if (c) {
        let n = c.os.length
        c.x = (c.x * n + px) / (n + 1)
        c.y = (c.y * n + py) / (n + 1)
        c.os.push(p.o)
      } else clusters.push({ x: px, y: py, os: [p.o] })
    }
    $('#marks').innerHTML = clusters
      .map((c, i) => {
        let n = c.os.length,
          r = n > 1 ? 13.5 : 8.5,
          active = c.os.some((o) => selectGroup?.includes(o))
        return `<g role="button" tabindex="0" class="mark" data-i="${i}" transform="translate(${c.x} ${c.y}) scale(${factor})"><title>${E(c.os.slice(0, 5).join(' · '))}</title><circle r="${r + 5}" fill="${active ? '#ba873e' : '#8e3d33'}" opacity="${active ? 0.45 : 0.13}"/><circle r="${r}" stroke="#fff" stroke-width="1.7" fill="${c.os.some(now) ? '#9d3733' : '#386764'}"/>${n > 1 ? `<text y="4" font-size="12" font-family="Arial" fill="white" text-anchor="middle">${n}</text>` : ''}</g>`
      })
      .join('')
  }
  function change(z, px = W / 2, py = H / 2) {
    let next = Math.min(70, Math.max(1, z)),
      m = next / zoom
    x = px - (px - x) * m
    y = py - (py - y) * m
    zoom = next
    draw()
  }
  function focus(a) {
    if (!a.length) return
    let xx = a.map((p) => p.x),
      yy = a.map((p) => p.y),
      w = Math.max(...xx) - Math.min(...xx),
      h = Math.max(...yy) - Math.min(...yy)
    zoom = Math.max(1, Math.min(10, W / (w + 90), H / (h + 42)))
    x = W / 2 - zoom * (Math.min(...xx) + w / 2)
    y = H / 2 - zoom * (Math.min(...yy) + h / 2)
    draw()
  }
  function pick(i) {
    if (block || i == null) return
    let c = clusters[i]
    if (!c) return
    if (c.os.length === 1) {
      pop('org', c.os[0])
      return
    }
    selectGroup = c.os
    items(c.os.slice())
    focus(pts.filter((p) => c.os.includes(p.o)))
    if (innerWidth < 900) $('#mapcount').scrollIntoView({ block: 'center', behavior: 'instant' })
  }
  function coord(e) {
    let q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    return [q.x, q.y]
  }
  svg.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      change(zoom * (e.deltaY > 0 ? 0.79 : 1.27), ...coord(e))
    },
    { passive: false },
  )
  svg.onpointerdown = (e) => {
    const p = coord(e)
    pointers.set(e.pointerId, p)
    svg.setPointerCapture(e.pointerId)
    last = { p, ix: e.target.closest('[data-i]')?.dataset.i }
    block = false
    if (pointers.size === 2) {
      let [a, b] = [...pointers.values()]
      pinch = Math.hypot(a[0] - b[0], a[1] - b[1])
      block = true
    }
  }
  svg.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return
    let p = coord(e),
      a = pointers.get(e.pointerId)
    pointers.set(e.pointerId, p)
    if (pointers.size === 1) {
      let dx = p[0] - a[0],
        dy = p[1] - a[1]
      if (!block && Math.hypot(p[0] - last.p[0], p[1] - last.p[1]) > 4) block = true
      if (block) {
        x += dx
        y += dy
        draw()
      }
    } else {
      let [a, b] = [...pointers.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (pinch > 0) change((zoom * d) / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
      pinch = d
      block = true
    }
  }
  svg.onpointerup = (e) => {
    pointers.delete(e.pointerId)
  }
  svg.onclick = (e) => {
    if (!block) pick(last?.ix ?? e.target.closest('[data-i]')?.dataset.i)
    last = null
  }
  svg.onpointercancel = (e) => {
    block = true
    pointers.delete(e.pointerId)
  }
  svg.onkeydown = (e) => {
    if (e.key === 'Enter') pick(e.target.closest('[data-i]')?.dataset.i)
  }
  mapCtl = (what) => {
    if (what === 'pose') return [zoom, x, y].map((n) => +n.toFixed(3)).join(',')
    if (what === 'in' || what === 'out') change(zoom * (what === 'in' ? 1.6 : 0.625))
    else {
      selectGroup = null
      items(os.slice())
      if (what === 'fit') {
        zoom = 1
        x = y = 0
        draw()
      }
    }
  }
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  items(os.slice())
  draw()
  if (st.org || st.country || st.who) focus(pts)
  if (st.cam) {
    let camera = st.cam.split(',').map(Number)
    if (camera.length === 3 && camera.every(Number.isFinite)) {
      ;[zoom, x, y] = camera
      draw()
    }
  }
}

// 各视图的统一详情面板。
const explain = `<section class="prose"><h2>怎样读这张图谱</h2><p>本版以心血管生物学、疾病机制、人类遗传和人群研究为主。收录能检验重要假说的临床试验和队列，未系统覆盖材料、器械与临床操作。按科学问题选取代表作品，内容覆盖至 2026 年。它是一份可扩展的选集，不能当作全球机构实力排名或个人诊疗建议。</p>
<h3>科学家的判断</h3><p>每组比较两段研究经历。读到“当时的线索”时，你可以先决定下一步想做什么。“后来的证据”区分当事人回忆与原始研究，资料编号沿用对应深读篇的顺序。对照结论和备选方案由编者拟写，无法据此还原当事人当时的全部想法。这里的选择只在当前页面内存保留，刷新即清空，分享时仅带上主题和步骤。</p><h3>研究深读</h3><p>沿一段研究经历，分别阅读当事人回忆、当年论文和后续检验。临床现场可来自患者公开访谈、诊疗回顾、患者报告结局或病历研究，材料类型在每篇内注明。研究设计的选择题由编者拟写，备选方案不代表研究者本人实际考虑过。点击正文下方的资料编号，查看相应来源、出处定位或文献详情。“学术品味”把不同当事人的选择并列，编者分析单列。选题笔记只在主动保存后写入当前浏览器，可在“我的收藏”导出。分享定位码、打印文章和导出图谱数据都不附带私人笔记。</p><h3>收录和计数</h3><p>人物按研究者计，团队按共同实验室去重。部分条目为历史研究路线、队列负责人或科研训练阶段，不能等同于仍在独立招生的实验室。机构名称包括现任单位与训练、任职等历史节点，任职依据所链接页面，变动可能滞后。地图用城市近似坐标。交叉归属使分支人数不可直接相加。</p>
<p><span class="gold">★ Star</span> 是编者推荐的阅读入口，侧重提出新问题、建立方法、跨越多层证据或公开反思充分的研究者。人物页的选题解读、下一问、专题及研究间的比较均为编者分析。对谈与讲座保留公开材料的日期、类型和原始链接，以中文转述，不当作逐字引语。</p><h3>证据和连线</h3><p>师承仅列有履历、访谈或机构材料支持的训练关系。仅明确接受过学术指导时，标为“科研训练”。研究承接或互补表示可以对照阅读，未必意味着直接交流。竞争指不同团队同期解答同一个问题，争议指结果或解释的分歧。未收录关系不代表不存在。</p><p>研究节点含正式论文、试验、综述、预印本和历史材料。部分外部复核也列在其检验的研究路线下，论文署名以文献原页为准。年份可采用首次在线发表年或卷期年，遇跨年请参见来源。预印本在本版保留原始状态，后续可能已有正式版本。关键进展由编者选出，近期研究取最近三个收录年份。</p><h3>资料与图片</h3><p>每项研究、观点、关系均可点开查看来源。论文元数据主要取自 ${ext('https://europepmc.org/', 'Europe PMC')}。人像来自科研机构、获奖档案等公开页面，人物页提供照片出处，版权归原权利人。没有核实的照片使用人形图标。若要公开再发布，请先确认各图片授权。</p><p>底图为 ${ext('https://github.com/topojson/world-atlas', 'world-atlas')} 转制的 ${ext('https://www.naturalearthdata.com/', 'Natural Earth')} 1∶1.1 亿地理数据，仅用于机构示意。扉页采用 ${ext('https://commons.wikimedia.org/wiki/File:Gray491.png', 'Gray’s Anatomy 第 491 图')}。</p><h3>分享与维护</h3><p>地址中的井号之后记录当前视图、筛选与详情。离线使用时请一并传递同一版本的网页，再用“分享”里的定位码打开。部署至静态网站后可直接复制完整地址。源码包中修改 atlas.json 后运行 node build.cjs 即可生成新版本。</p>${btn('download', '', '导出结构化数据', 'primary')}</section>`
function block(title, html) {
  return html ? `<section class="block"><h3>${title}</h3>${html}</section>` : ''
}
function listEvs(ev, all = false) {
  return `<div class="miniEvents">${ev
    .slice(0, all ? ev.length : 6)
    .map((e) =>
      btn(
        'event',
        e.id,
        `<time>${e.year}</time><span>${E(titleOf(e))}${e.type === '预印本' ? ' <em>预印本</em>' : ''}</span>${icon('next', 13)}`,
      ),
    )
    .join('')}</div>`
}
function edgeBlocks(rs, id) {
  return rs
    .map((r) => {
      let i = id === r.from ? r.to : r.from
      return `<div class="edgeRow">${person(i, 29)}${btn('edge', r.id, `<small>${E(r.type)} ·</small> ${E(r.title)} ${icon('next', 13)}`, 'subtle')}</div>`
    })
    .join('')
}
function labDetail(l) {
  let id = l.id,
    ev = A.filter((e) => e.people.includes(id)).sort((a, b) => a.year - b.year),
    vs = V.filter((v) => v.person === id).sort((a,b)=>voiceByDate(a,b)),
    rs = R.filter((r) => !isTree(r) && (r.from === id || r.to === id)),
    m = mentor(id),
    s = students(id),
    latest = ev.at(-1)
  return `<div class="rowname profile">${pictures[id] ? btn('portrait', id, av(id, 88), '', '查看公开照片') : av(id, 88)}<div><div class="kicker">${E(l.group || '研究者档案')}　·　${E(l.status)}</div><h2>${E(l.name)} ${star(id)}</h2>${orgbtn(l.org)}</div></div><div class="inline wrapline">${l.fields.map(fieldBtn).join('')}</div>
 <p>${E(l.bio)}</p>${l.whyStar ? `<div class="reco"><span class="gold">★ 推荐读法</span>　${E(l.whyStar)}</div>` : ''}<div class="inline wrapline">${ext(l.url, '实验室或机构档案')}${l.photoSource && pictures[id] ? ext(l.photoSource, '照片出处') : ''}${btn('mapPerson', id, icon('globe', 14) + ' 机构足迹', 'subtle')}</div>
 ${[...(l.concurrent || []), ...(l.past || [])].map((a) => `<div class="past">${orgbtn(a[0])} · ${E(a[3])} ${ext(a[4], '依据')}</div>`).join('')}
 ${markedBooks(forPerson(id),'研究深读 · 关联人物与研究')}${ideaLinks(v=>v.person===id)}${jRelated(j=>jMatches(j,p=>p===id))}
 <div class="question"><small>核心问题</small><h3>${E(l.question)}</h3><p>${E(l.route)}</p></div><div class="inline wrapline">${l.tags.map((t) => btn('jumpTag', t, E(t), 'micro')).join('')}</div>
 ${block('选题与方法 <small>编者解读</small>', `<p>${E(l.taste)}</p><p class="next"><b>可追问</b>　${E(l.future)}</p>`)}
 ${block('最近收录的工作', `<div class="callout"><small>${latest.year} · ${E(latest.type)}</small>${btn('event', latest.id, E(titleOf(latest)) + ' ' + icon('out', 16), 'eventtitle')}<p>${E(latest.finding)}</p></div>`)}
 ${block('研究历程与代表作', listEvs(ev, true) + btn('timeline', id, '查看完整时间轴 ' + icon('arrow'), 'textlink'))}
 ${block('学术师承', m.length || s.length ? `<div class="mentorbox">${m.length ? `<small>导师</small>${edgeBlocks(m, id)}` : '<small>上游指导关系待补</small>'}<div class="self">${person(id, 33)}</div>${s.length ? `<small>学生与受指导者</small>${edgeBlocks(s, id)}` : '<small>下游指导关系待补</small>'}</div>${btn('lineage', id, '打开多代谱系 ' + icon('tree'), 'textlink')}` : '<span class="muted">暂未收录有直接出处的指导关系。</span>')}
 ${block('研究联系', edgeBlocks(rs, id))}
 ${block('公开观点', vs.map(voiceCard).join('') || `<span class="muted">暂未收录可充分核对的访谈或观点材料。</span>`)}`
}
function orgDetail(o) {
  let a = O[o],
    ls = orgLabs(o),
    by = uniq(ls.flatMap((l) => l.fields)).sort(
      (a, b) => ls.filter((l) => l.fields.includes(b)).length - ls.filter((l) => l.fields.includes(a)).length,
    )
  let desc = (l) => {
    let affil = aff(l).find((q) => q[0] === o),
      was = !current(affil)
    return `<div class="orgwho">${person(l.id, 40)} <small>${E(affil[3])}</small><p>${E(was ? l.bio : l.route)}</p>${ext(affil[4], was ? '历史关联出处' : '个人与机构资料')}</div>`
  }
  return `<div class="eyebrow">${E(a.country)}　/　${E(a.city)}</div><h2>${E(o)}</h2><p>本图谱收录 ${ls.length} 位相关研究者。方向按入选人数排列，历史关联者的研究经历可能跨越多家机构。</p><div class="inline wrapline">${by.map(fieldBtn).join('')}</div>${block(
    '当前任职',
    ls
      .filter((l) => holds(l, o))
      .map(desc)
      .join(''),
  )}${block(
    '历史关联与荣休',
    ls
      .filter((l) => !holds(l, o))
      .map(desc)
      .join(''),
  )}${btn('orgMap', o, '在地图上定位 ' + icon('globe'), 'primary')}`
}
function eventDetail(e) {
  const next = A.filter((a) => a !== e && a.people.some((i) => e.people.includes(i)))
    .sort((a, b) => Math.abs(e.year - a.year) - Math.abs(e.year - b.year))
    .slice(0, 5)
    .sort((a, b) => a.year - b.year)
  return `<div class="inline wrapline"><span class="kicker">${e.year} · ${E(e.type)}</span>${fieldBtn(e.field)}</div><h2>${E(titleOf(e))}</h2>
 ${e.relation ? `<p class="note">${E(e.relation)}</p>` : ''}<div class="inline wrapline">${e.people.map((i) => person(i, 32)).join('')}</div><div class="prose">${block('起点与瓶颈', `<p>${E(e.context)}</p>`)}${block('怎样推进', `<p>${E(e.finding)}</p>`)}${block('影响与局限', `<p>${E(e.limits)}</p>`)}</div>
 <div class="ref">${E(e.originalTitle || e.title)}<br>${e.authors ? `<details><summary>文献署名与出处</summary>${E(e.authors)}</details>` : ''}${evsrc(e)} ${e.preprint ? ext(e.preprint.url,'此前预印本') : ''} ${e.doi ? ext('https://doi.org/' + e.doi, 'DOI ' + e.doi) : ''}</div>${markedBooks(forSource(e.id))}${next.length ? block('同一研究者的前后工作', listEvs(next)) : ''}`
}
function edgeDetail(r) {
  const ev = A.filter(
    (e) => (e.people.includes(r.from) && e.people.includes(r.to)) || r.sources.includes(e.source),
  )
  return `<div class="kicker">${isTree(r) ? '学术师承' : '研究联系'}　·　${E(r.type)}</div><h2>${E(r.title)}</h2><div class="row linking">${person(r.from, 46)}${icon('arrow')}${person(r.to, 46)}</div><p>${E(r.body)}</p>${r.sources.map((s, i) => ext(s, '依据 ' + (i + 1))).join('　')}${ev.length ? block('相关工作', listEvs(ev)) : ''}
 ${markedBooks(forPerson(r.from).filter(c=>chapterIDs(c).includes(r.to)))}${[r.from, r.to].map((id) => block(person(id, 30), `<p>${E(L[id].route)}</p>`)).join('')}${isTree(r) ? btn('lineage', r.from, icon('tree') + ' 在谱系中查看', 'primary') : ''}`
}
function voiceDetail(v) {
  const other = V.filter((u) => u !== v && u.person === v.person)
  return (
    voiceCard(v) + (v.loc?'<p class="note">'+E(v.loc)+'</p>':'')+ markedBooks(forSource(v.id))+ideaLinks(a=>a.id===v.id)+
    block('对照研究', listEvs(A.filter((e) => e.people.includes(v.person)).sort((a, b) => a.year - b.year))) +
    block('同一人的其他公开材料', other.map(voiceCard).join(''))
  )
}
const storiesNav = () =>
  S.map((s, i) =>
    btn(
      'story',
      i,
      `<small>${num(i + 1)} / ${E(s.tag)}</small><h3>${E(s.title)}</h3><p>${E(s.desc)}</p>`,
      'storyItem',
    ),
  ).join('')
function storyDetail(s) {
  return `<div class="kicker">专题选读　/　${E(s.tag)}　·　编者导读</div><h2>${E(s.title)}</h2>${s.steps.map(([t, d, ids], i) => `<div class="chapter"><h3><span>${num(i + 1)}</span> ${E(t)}</h3><p>${E(d)}</p>${listEvs(ids.map((id) => X[id]))}${s.extra && !i ? ext(...[s.extra[1], s.extra[0]]) : ''}</div>`).join('')}${block(
    '当事人怎样说',
    s.voices
      .flatMap((id) => V.filter((v) => v.person === id).sort((a,b)=>voiceByDate(a,b)))
      .map(voiceCard)
      .join(''),
  )}${markedBooks(forStory(s))}${btn('stories', '', '全部专题 ' + icon('arrow'), 'primary')}`
}
function detail() {
  let id = st.id,
    kind = st.open
  if (kind === 'search') {
    searchBox()
    return
  }
  if (kind === 'filters') {
    filterBox()
    return
  }
  let obj = {
    lab: L[id],
    portrait: pictures[id] && id,
    org: O[id] && id,
    event: X[id],
    voice: voiceById.get(id) || V[id],
    edge: R.find((r) => r.id === id),
    story: S[id],
    proof:id && bk.has(id.split('.')[0]) && id,
    stories: 1,
    about: 1,
    plate: 1,
  }[kind]
  if (!obj) {
    closePanel()
    return
  }
  const html = {
    portrait: (id) =>
      `<h2>${E(L[id].name)}</h2><img class="portraitLarge" data-pic="${id}" alt="${E(L[id].name)}">${L[id].photoCredit?`<p>${E(L[id].photoCredit)}</p>`:''}<p>${ext(L[id].photoSource, '照片原始出处')} ${L[id].photoLicense?ext(L[id].photoLicense,'授权说明'):''}</p>`,
    lab: labDetail,
    org: orgDetail,
    event: eventDetail,
    voice: voiceDetail,
    edge: edgeDetail,
    story: storyDetail,
    proof:refsPane,
    stories: storiesNav,
    about: () => explain,
    plate: () =>
      `<img data-plate class="fullplate" alt="心脏后面观"><h3>心脏后面观 · 图 491</h3><p>心脏后面可见左心房、肺静脉入口和冠状窦。蓝色标出部分静脉回流路径。</p>${ext('https://commons.wikimedia.org/wiki/File:Gray491.png', 'Gray’s Anatomy · 1918 版')}`,
  }[kind](obj)
  show(html, kind)
}
function show(html, kind = '') {
  pane.className = kind
  pane.innerHTML = `<div class="panelbar">${dialogHistory.length ? btn('back', '', icon('back', 16) + ' 返回', 'subtle') : '<span>Cardio <i>Atlas</i></span>'}<div class="inline">${['search', 'filters', 'share'].includes(kind) ? '' : btn('share', '', icon('share', 18), 'square', '分享此页')}${btn('close', '', icon('close', 21), 'square', '关闭')}</div></div><div class="panelbody">${html}</div>`
  if (!pane.open) pane.showModal()
  pane.scrollTop = 0
  hydrate(pane)
}

// 筛选、检索、分享与事件委托。
function filterBox() {
  let row = (k, label, vs) => `<label>${label}${select(k, vs, st[k], '不限')}</label>`
  show(
    `<h2>组合筛选</h2><form id="filtering"><div class="formgrid">${row(
      'field',
      '研究方向',
      Object.values(F).map((f) => [f.id, f.name]),
    )}${row(
      'also',
      '同时研究',
      Object.values(F).map((f) => [f.id, f.name]),
    )}${row('country', '国家与地区', countries)}${row('org', '机构', names)}${row('status', '机构关联', [
      ['now', '现任'],
      ['past', '历史与荣休'],
    ])}${row('who', '研究者', peopleOpts())}<label>关键词<input type="search" name="q" placeholder="人物、学校、论文…" value="${E(st.q)}"></label></div><label class="check"><input type="checkbox" name="star" ${st.star ? 'checked' : ''}> ★ 仅看编辑精选</label><h4>交叉标签 · 同时满足</h4><div class="tagcloud">${taglist.map((t) => btn('pick', t, E(t), st.tags?.split(',').includes(t) ? 'chosen' : '')).join('')}</div><div class="row formbar">${btn('clear', '', '重置所有条件', 'subtle')}<button class="primary" type="submit" id="apply">应用</button></div></form>`,
    'filters',
  )
  let form = $('#filtering'),
    params = () => ({
      ...Object.fromEntries($$('#filtering select').map((z) => [z.dataset.key, z.value])),
      star: form.elements.star.checked ? '1' : '',
      q: form.elements.q.value.trim(),
      tags: $$('#filtering .tagcloud .chosen')
        .map((b) => b.dataset.id)
        .join(','),
    })
  form.onsubmit = (e) => {
    e.preventDefault()
    let p = params()
    setState({
      ...p,
      lo: '',
      hi: '',
      type: '',
      mode: '',
      compare: '',
      tab: st.v === 'home' && p.field && sub === 'overview' ? 'branch' : st.tab,
    })
  }
  function update() {
    let n = filtered(params()).length
    $('#apply').textContent = `查看结果 · ${n} 人`
  }
  form.oninput = update
  update()
}
function searchBox() {
  show(
    `<div class="searchbar">${icon('search', 21)}<input id="query" type="search" autocomplete="off" placeholder="搜研究者、机构、论文、临床经历或 DOI" value="${E(st.q)}" aria-label="全局搜索"></div><div id="results"></div>`,
    'search',
  )
  let input = $('#query')
  function update() {
    const q = input.value.trim(),
      el = $('#results')
    if (!q) {
      el.innerHTML = `<h4>常用检索</h4><div class="tagcloud">${['房颤', '心肌再生', 'TBX5', 'PCSK9', '克隆性造血', '单细胞', 'Framingham', '围产期', '肺动脉高压', '学术品味', '科学家的判断', '2026'].map((t) => btn('term', t, t)).join('')}</div><h4>研究深读</h4>${books.slice(0,3).map(c=>rbtn(c)).join('')}<h4>专题选读</h4>${storiesNav()}`
      return
    }
    let yes = (s) => matches(norm(s), q),
      ls = labs
        .filter((l) => matches(index.get(l), q))
        .sort((a, b) => Number(yes(b.name + (b.group || ''))) - Number(yes(a.name + (a.group || '')))),
      papers = A.filter((e) => matches(es.get(e), q)),
      dirs = Object.values(F).filter((f) => yes([f.name, f.topics, f.q])),
      os = names.filter((o) => yes(o + (O[o].alias || '') + O[o].city + O[o].country)),
      vs = V.filter((v) => yes(v.title + v.summary+v.analysis)), rb = books.filter(c=>matches(bookText.get(c),q)), jHits=judgments.filter(j=>matches(jIndex.get(j),q)), pairs=decisions.filter(x=>matches(dIndex.get(x),q)), refs=noteSearch.filter(z=>matches(z[1],q))
    function res(t, a, m) {
      return a.length
        ? `<h4>${t} · ${a.length}</h4>${a.slice(0, 7).map(m).join('')}${a.length > 7 ? `<details><summary>其余 ${a.length - 7} 条</summary>${a.slice(7).map(m).join('')}</details>` : ''}`
        : ''
    }
    el.innerHTML =
      `<div class="row below">${btn('match', q, `筛选相关研究者 · ${ls.length} 人 ${icon('arrow', 15)}`, 'textlink')}<small>全库搜索</small></div>` +
      res('研究方向', dirs, (f) => fieldBtn(f.id)) +
      res('科学家的判断',jHits,x=>btn('jOpen',x.id,E(x.title),'result'))+res('学术品味',pairs,x=>btn('rDecide',x.id,E(x.title),'result'))+res('研究深读', rb, (c) => rbtn(c)) + res('研究者与团队', ls, (l) =>
        btn(
          'lab',
          l.id,
          av(l.id, 30) + `<span>${E(l.name)} ${star(l.id)} <small>${E(l.org)}</small></span>`,
          'result',
        ),
      ) +
      res('机构', os, (o) => btn('org', o, icon('pin') + E(o), 'result')) +
      res('论文与里程碑', papers, (e) =>
        btn('event', e.id, `<small>${e.year}</small>${E(titleOf(e))}`, 'result'),
      ) +
      res('病友手记、论文与补充资料', refs, findNoteRow) +
      res('公开观点', vs, (v) => btn('voice', V.indexOf(v), E(v.title), 'result'))
    if (!ls.length && !papers.length && !os.length && !dirs.length && !vs.length && !rb.length && !jHits.length && !pairs.length && !refs.length)
      el.innerHTML = '<div class="empty">没有匹配结果，请试试姓氏、基因名或论文关键词。</div>'
    hydrate(el)
  }
  input.oninput = update
  input.onkeydown = (e) => {
    if (e.key === 'Enter') $('#results .result,#results .field,#results [data-do="match"]')?.click()
  }
  update()
  input.focus()
  input.select()
}
function share(custom) {
  const local = location.protocol === 'file:',
    code = hash(custom|| (st.v === 'map' && mapCtl ? { ...st, cam: mapCtl('pose') } : st.v==='read'&&st.paper?readState():st))
  show(
    `<h2>分享此视图</h2><p>${local ? '当前是离线文件。请将同一份 HTML 发给对方，再分享下方定位码。对方在网页右上角打开分享，粘贴定位码即可跳转。' : '链接包含当前视图、筛选条件与打开的详情。'}</p><input id="copytext" readonly value="${E(local ? code : location.href.split('#')[0] + code)}">${btn('copy', '', icon('link') + (local ? ' 复制定位码' : ' 复制网址'), 'primary')}<h4>跳转到分享的位置</h4><input id="paste" placeholder="粘贴定位码或含 # 的网址">${btn('go', '', '打开位置', 'light')}`,
    'share',
  )
}
async function copy() {
  let i = $('#copytext')
  i.select()
  try {
    await navigator.clipboard.writeText(i.value)
  } catch {
    if (!document.execCommand('copy')) {
      $('[data-do=copy]').textContent = '已选中，请复制'
      return
    }
  }
  $('[data-do=copy]').textContent = '已复制 ✓'
}
function act(k, i, b) {
  const openers = [
    'lab',
    'org',
    'event',
    'edge',
    'story',
    'stories',
    'voice',
    'portrait',
    'plate',
    'about',
    'search',
    'filters',
  ]
  if(judgmentAction(k,i,b)||readAction(k,i,b))return
  if (openers.includes(k)) {
    pop(k, k==='voice'&&V[i]?V[i].id:i)
    return
  }
  const clearTags = () => new Set(st.tags?.split(',').filter(Boolean) || [])
  switch (k) {
    case 'start':
      nav({ v: 'home' })
      break
    case 'view':
      view(i, i === 'home' && st.field ? { tab: 'branch' } : {})
      break
    case 'tab':
      setState({ tab: i, field: i === 'overview' ? '' : st.field, type: '' })
      break
    case 'prevStory':
    case 'nextStory':
      story = (story + (k === 'nextStory' ? 1 : homeReads.length - 1)) % homeReads.length
      $('#feature').innerHTML = newFeature()
      break
    case 'star':
      setState({ star: st.star ? '' : '1' }, true)
      break
    case 'clear':
      nav({ v: st.v, tab: st.tab, shelf: st.shelf })
      break
    case 'remove':
      setState({ [i]: '' }, true)
      break
    case 'combo':
      setState({ tags: i }, true)
      break
    case 'jumpTag':
      nav({ v: 'home', tab: 'cross', tags: i })
      break
    case 'tag': {
      let a = clearTags()
      if (a.has(i)) a.delete(i)
      else a.add(i)
      setState({ tags: [...a].join(',') }, true)
      break
    }
    case 'pick':
      b.classList.toggle('chosen')
      $('#filtering').oninput()
      break
    case 'field':
      if (st.open) nav({ v: 'home', tab: 'branch', field: i })
      else view('home', { tab: 'branch', field: i, also: st.also === i ? '' : st.also })
      break
    case 'fr':
    case 'ft':
    case 'fm':
    case 'fv':
      view({ fr: 'read', ft: 'time', fm: 'map', fv: 'voice' }[k], { field: i })
      break
    case 'morelinks':
      setState({ tab: 'connections', field: i })
      break
    case 'match':
      nav({ v: 'labs', q: i })
      break
    case 'mode':
      setState({ mode: i }, true)
      break
    case 'compare':
      setState({ compare: st.compare ? '' : '1' }, true)
      break
    case 'zoom':
      mapCtl?.(i)
      break
    case 'allmarkers':
      mapCtl?.('all')
      break
    case 'root':
      setState({ root: i }, true)
      break
    case 'mapPerson':
      nav({ v: 'map', who: i })
      break
    case 'orgMap':
      nav({ v: 'map', org: i })
      break
    case 'timeline':
      nav({ v: 'time', who: i, order: 'old' })
      break
    case 'lineage':
      nav({ v: 'tree', root: i })
      break
    case 'close':
      if (pane.className === 'share' && st.open) {
        detail()
        break
      }
      closePanel()
      break
    case 'back': {
      let z = dialogHistory.pop()
      if (z) {
        pop(z[0], z[1], true)
        pane.scrollTop = z[2]
      } else closePanel()
      break
    }
    case 'term':
      $('#query').value = i
      $('#query').oninput()
      break
    case 'share':
      share()
      break
    case 'copy':
      copy()
      break
    case 'go': {
      let val = $('#paste').value.trim().split('#').pop()
      let p = Object.fromEntries(new URLSearchParams(val))
      if (navs.some(([v]) => p.v === v)) {
        pane.close()
        lastBody=''
        nav(p)
      } else $('#paste').value = '定位码无效，请重新粘贴'
      break
    }
    case 'download': {
      let a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
      a.download = 'atlas.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 5000)
      break
    }
  }
}
document.addEventListener('click', (e) => {
  let b = e.target.closest('[data-do]')
  if (b) {
    e.preventDefault()
    act(b.dataset.do, b.dataset.id, b)
  } else if (e.target === pane) {
    let r = pane.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closePanel()
  }
})
document.addEventListener('change', (e) => {
  let b = e.target,
    k = b.dataset.key
  if (!k || pane.contains(b)) return
  let p = { [k]: b.value }
  if (k === 'field' && st.also === b.value) p.also = ''
  if (k === 'country') p.org = ''
  if (k === 'who' && st.v === 'tree') p.root = b.value
  setState(p, true)
})
document.addEventListener('keydown', (e) => {
  if (!pane.open && e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) {
    e.preventDefault()
    pop('search')
  }
})
pane.oncancel = (e) => {
  e.preventDefault()
  act('close')
}
history.scrollRestoration = 'manual'
window.addEventListener('popstate', () => {
  dialogHistory = []
  render()
})
render('new')

