import {sync} from './edition.js'
function el<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,cls?:string){
 const a=document.createElement(tag)
 if(text)a.textContent=text
 if(cls)a.className=cls
 return a
}
function link(target:string,css=''){
 const a=el('a',undefined,css);a.href=target;a.target='_blank';a.rel='noopener noreferrer';return a
}
const language=document.documentElement.lang==='en'?'en':'ru'
sync(data=>{
 for(const section of ['press','stage','research']){
  const box=document.getElementById(section)!
  const rows=data.press!.filter(t=>t.section===section&&t[language])
  const tab=document.querySelector<HTMLElement>('.tabs a[href="#'+section+'"]')
  if(tab)tab.hidden=!rows.length
  box.hidden=!rows.length
  const items=rows.map(t=>{
   const v=t[language]!,article=el('article')
   article.id=t.id
   const info=el('div',v.source,'meta');info.style.whiteSpace='pre-line'
   if(v.date)info.append(el('time',v.date))
   const body=el('div'),h=el('h3'),title=link(t.url)
   title.textContent=v.title.replace('Tochka Curie','Tochka Cuire');h.append(title);body.append(h,el('p',v.about))
   const action=link(t.url,'action');action.setAttribute('aria-label',v.action+' · '+title.textContent)
   action.append(el('span',v.action,'under'))
   article.append(info,body,action);return article
  })
  box.replaceChildren(box.querySelector('h2')!,...items)
 }
 const hash=location.hash.slice(1)
 if(hash.startsWith('kup-')&&document.getElementById(hash)&&window.scrollY===0)document.getElementById(hash)?.scrollIntoView()
})
