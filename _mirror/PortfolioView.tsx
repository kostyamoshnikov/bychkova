'use client'
import {useEffect,useRef,useState} from 'react'
import {ChevronLeft, ChevronRight, X, Menu, Plus, Minus, Copy, Check, Expand} from 'lucide-react'
import type {Portfolio} from './model'
function upcoming(events:Portfolio['events'],now:number){
  return events.filter(e=>Date.parse(e.date+'+03:00')>now).sort((a,b)=>a.date.localeCompare(b.date))
}

function Mark(){
 return <span aria-hidden className="monogram"><i>Ю</i>Б</span>
}
function Text({value}:{value:string}){
 return <>{value.split(/\n{2,}/).filter(Boolean).map((part,i)=><p key={i}>{part}</p>)}</>
}
const two=(n:number)=>String(n).padStart(2,'0')
function Controls({index,size,move}:{index:number,size:number,move:(direction:number)=>void}){
 if(size<2)return null
 return <div className="controls">
   <div className="progress" aria-live="polite"><span>{two(index+1)}</span><i><b style={{width:((index+1)/size)*100+'%'}}/></i><span>{two(size)}</span></div>
   <button aria-label="Предыдущий кадр" onClick={()=>move(-1)}><ChevronLeft/></button>
   <button aria-label="Следующий кадр" onClick={()=>move(1)}><ChevronRight/></button>
 </div>
}
function Sheet({title,close,children,photo=false}:{title:string,close:()=>void,children:React.ReactNode,photo?:boolean}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
   const el=ref.current!
   el.showModal()
   const old=document.body.style.overflow
   document.body.style.overflow='hidden'
   return ()=>{el.close();document.body.style.overflow=old}
 },[])
 return <dialog ref={ref} aria-label={title} className={photo?'stage-view':'reading'} onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <button className="closer" aria-label="Закрыть" onClick={close}><X/></button>
  {children}
 </dialog>
}

export default function PortfolioView({data:d,now,mirror=false}:{data:Portfolio,now:number,mirror?:boolean}){
 const [hero,setHero]=useState(0),[photo,setPhoto]=useState<number|null>(null),[menu,setMenu]=useState(false)
 const [article,setArticle]=useState<number|null>(null),[work,setWork]=useState<number|null>(null)
 const [copied,setCopied]=useState(false),[time,setTime]=useState(now)
 const start=useRef<number|null>(null)
 const photos=d.photos, total=photos.length
 const turn=(n:number)=>setHero(i=>(i+total+n)%total)
 const view=(n:number)=>setPhoto(i=>i===null?null:(i+total+n)%total)
 const swipe=(cb:(n:number)=>void)=>({
   onTouchStart:(e:React.TouchEvent)=>{start.current=e.touches[0]?.clientX},
   onTouchEnd:(e:React.TouchEvent)=>{if(start.current!==null){const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>55)cb(dx<0?1:-1);start.current=null}}
 })
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu(false)
   if(photo!==null){if(e.key==='ArrowRight')view(1);if(e.key==='ArrowLeft')view(-1)}
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[photo,total])
 useEffect(()=>{
  const tick=()=>setTime(Date.now())
  const id=setInterval(tick,15000)
  window.addEventListener('focus',tick)
  return ()=>{clearInterval(id);window.removeEventListener('focus',tick)}
 },[])
 const schedule=upcoming(d.events,time)
 const profile=photos.find(v=>v.src==='/images/538787.jpg')||photos[1]||photos[0]
 const links=[['about','О Юлии'],...(d.works.length?[['works','Постановки']]:[]),['dates','Афиша'],['photos','Фотографии'],...(d.diary.length||d.posts.length?[['journal','Дневник']]:[])]
 const name=d.name.split(/\s+/)
 const bio=d.bio.split(/\n\n+/)
 async function copy(){
  try{await navigator.clipboard.writeText(d.email);setCopied(true);setTimeout(()=>setCopied(false),2400)}
  catch{window.prompt('Скопируйте адрес',d.email)}
 }
 return <div className="portfolio" id="top">
  <header className="mast">
    <a className="identity" href="#top" onClick={()=>setMenu(false)} aria-label={d.name+' · начало'}><Mark/></a>
    <nav id="primary" className={menu?'open':''} aria-label="По сайту">{links.map(([id,text])=><a key={id} href={'#'+id} onClick={()=>setMenu(false)}>{text}</a>)}{!mirror&&<a href="/kabinet">Кабинет</a>}</nav>
    <a className="contact-link" href="#contact" onClick={()=>setMenu(false)}>Связаться</a>
    <button className="menu-toggle" aria-label={menu?'Закрыть меню':'Открыть меню'} aria-controls="primary" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
  </header>
  <main>
   <section className="hero" aria-label="Обложка" {...swipe(turn)}>
    <button className="hero-shot" onClick={()=>setPhoto(hero)} aria-label="Развернуть фотографию">
     <img key={photos[hero].src} src={photos[hero].src} alt={photos[hero].alt} fetchPriority="high" style={{objectPosition:'50% '+photos[hero].focus+'%'}}/>
    </button>
    <div className="hero-type">
     <div className="eyebrow">{d.roles}</div>
     <h1 className={name.slice(1).join(' ').length>9?'long':''}>{name.length>1?<><i>{name[0]}</i>{' '}<span>{name.slice(1).join(' ')}</span></>:d.name}</h1>
    </div>
    <Controls index={hero} size={total} move={turn}/>
   </section>
   <section id="about" className="bio wrap">
    <div><h2 className="section-label">О Юлии</h2>
      <p className="intro">{bio[0]}</p>
      {bio.length>1&&<div className="muted bio-text"><Text value={bio.slice(1).join('\n\n')}/></div>}
      {d.background&&<details className="credentials">
        <summary>Образование и работа в театре<Plus aria-hidden/><Minus aria-hidden/></summary>
        <div className="bio-text muted"><Text value={d.background}/></div>
      </details>}
      <div className="bio-links"><a className="under" href="https://yulia-bychkova.ru/press/">Пресса и архив</a>
      <a className="under" href="https://koroche-dance.ru/" target="_blank" rel="noopener noreferrer">Танцевальная компания «Короче»</a></div>
    </div>
    <button className="portrait" aria-label="Посмотреть портрет" onClick={()=>setPhoto(photos.indexOf(profile))}><img loading="lazy" src={profile.src} alt={profile.alt}/></button>
   </section>
   {d.works.length>0&&<section id="works" className="wrap works">
     <h2 className="title">Постановки</h2>
     {d.works.map((v,i)=><div className="piece" key={i}>
      <h3><button aria-controls={'performance-'+i} aria-expanded={work===i} onClick={()=>setWork(work===i?null:i)}>
       <small>{v.year}</small><span>{v.name}</span>{i===work?<Minus/>:<Plus/>}
      </button></h3>
      <div id={'performance-'+i} hidden={work!==i} className="piece-open">
       <strong>{v.role}</strong><Text value={v.about}/>
       {v.video&&<a href={v.video} className="under" target="_blank" rel="noopener noreferrer" style={{marginRight:22}}>Смотреть видео</a>}
       {v.url&&<a href={v.url} className="under" target="_blank" rel="noopener noreferrer">Подробнее о постановке</a>}
      </div>
     </div>)}
   </section>}
   <section id="dates" className="wrap dates">
    <h2 className="title">Афиша</h2>
    <div>{schedule.length?schedule.map((s,i)=><article className="date" key={i}>
      <time dateTime={s.date+':00+03:00'}>{new Date(s.date+'+03:00').toLocaleDateString('ru-RU',{year:'numeric',month:'long',day:'numeric',timeZone:'Europe/Moscow'})} · {s.date.slice(11)} МСК</time>
      <h3>{s.name}</h3><p>{s.location}</p>
      {s.url&&<a className="pill" href={s.url} target="_blank" rel="noopener noreferrer" onClick={e=>{if(Date.parse(s.date+'+03:00')<=Date.now()){e.preventDefault();setTime(Date.now())}}}>Билеты в «Аэлите»</a>}
    </article>):<><p>Новые даты появятся здесь. Анонсы показов Юлия публикует и в своём канале.</p>
    <a href={d.channel} target="_blank" rel="noopener noreferrer" className="pill">Читать в Telegram</a></>}</div>
   </section>
   <section id="photos" className="photos">
     <div className="wrap"><h2 className="title">Фотографии</h2></div>
     <div className="collage">{photos.map((v,i)=><button onClick={()=>setPhoto(i)} key={v.src+i} aria-label={v.alt}><img loading="lazy" src={v.src} alt={v.alt} style={{objectPosition:'50% '+v.focus+'%'}}/><Expand aria-hidden/></button>)}</div>
   </section>
   {(d.diary.length>0||d.posts.length>0)&&<section id="journal" className="wrap journal">
    <div className="row-title"><h2 className="title">Дневник</h2><a href={d.channel} className="under" target="_blank" rel="noopener noreferrer">@{d.channel.split('/')[3]}</a></div>
    {d.quote&&<blockquote>«{d.quote}»</blockquote>}
    <div className="articles">
     {d.diary.map((entry,i)=><button key={i} onClick={()=>setArticle(i)}><small>{entry.type}</small><span>{entry.title}</span><p>{entry.body}</p><b className="under">Читать</b></button>)}
    </div>
    {!!d.posts.length&&<details className="post-links"><summary>Публикации в Telegram ({d.posts.length})</summary><div>{d.posts.map((u,i)=><a key={i} href={u} target="_blank" rel="noopener noreferrer">Пост {u.split('?')[0].split('/').filter(Boolean).pop()}</a>)}</div></details>}
   </section>}
  </main>
  <footer id="contact"><div className="wrap">
    <h2 className="section-label">Сотрудничество</h2>
    <div className="contact-body"><div><p>Постановки, гастроли и приглашения</p>{!mirror&&<a href="/kabinet#proposal" style={{display:"block",textDecoration:"underline",fontSize:"1rem",marginBlock:"14px"}}>Предложить постановку спектакля</a>}{mirror&&<p><a className="under" href={'mailto:'+d.email+'?subject='+encodeURIComponent(d.name+' · Занятия и мастермайнды')}>Спросить о занятиях и мастермайндах</a></p>}<p>{!mirror&&"При поддержке "}АЭЛИТА ПРОДАКШЕН</p></div>
      <div className="email"><a href={'mailto:'+d.email+'?subject='+encodeURIComponent(d.name+' · Сотрудничество')}>{d.email}</a>
        <button aria-label={copied?'Скопировано':'Скопировать почту'} onClick={copy}>{copied?<Check/>:<Copy/>}</button>
      </div>
    </div>
    <div className="end">{!mirror&&<a href="/kabinet">Программы и личный кабинет</a>}<a href="#top" aria-label="В начало"><Mark/></a><a href={d.channel} target="_blank" rel="noopener noreferrer">Telegram</a>{d.vk&&<a href={d.vk} target="_blank" rel="noopener noreferrer">ВКонтакте</a>}{d.instagram&&<a href={d.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}<a href="https://aelita-production.ru/yulia-bychkova/" target="_blank" rel="noopener noreferrer">Юлия в «Аэлите»</a></div>
    <p className="developer-credit">Разработка сайта — <a href="https://aelita-production.ru/" target="_blank" rel="noopener noreferrer">продюсерская компания «АЭЛИТА ПРОДАКШЕН»</a></p>
  </div></footer>
  {photo!==null&&<Sheet title="Фотогалерея" close={()=>setPhoto(null)} photo>
    <div className="full" {...swipe(view)}>
     <img src={photos[photo].src} alt={photos[photo].alt}/>
     <div><span>{photos[photo].credit}</span><Controls size={total} index={photo} move={view}/></div>
    </div>
  </Sheet>}
  {article!==null&&<Sheet title={d.diary[article].title} close={()=>setArticle(null)}>
    <article><small>{d.diary[article].source||'Telegram'} · {d.diary[article].type}</small>
    <h2>{d.diary[article].title}</h2><Text value={d.diary[article].body}/>
    <a className="under" href={d.diary[article].url||(d.diary[article].source==='Instagram'?d.instagram:d.diary[article].source==='ВКонтакте'?d.vk:d.channel)||d.channel} target="_blank" rel="noopener noreferrer">{d.diary[article].url?'Открыть публикацию':d.diary[article].source==='Instagram'?'Instagram':d.diary[article].source==='ВКонтакте'?'ВКонтакте':'Канал Юлии в Telegram'}</a></article>
  </Sheet>}
 </div>
}
