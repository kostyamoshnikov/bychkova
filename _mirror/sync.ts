import {model,type Portfolio} from './model'
const origin='https://yulia-bychkova-dance.devotedsnipe8.chatgpt.site'
const key='yb-public-v1'
export function normalize(raw:any){
 if(raw?.format!=='yb-1')throw Error('Unknown response')
 const v=model.parse(raw.data)
 if(!v.photos.length||v.photos.some(p=>p.hidden)||!v.seo||!v.press)throw Error('Invalid public edition')
 v.photos=v.photos.map(p=>({...p,src:/^\/images\/53878[568]\.jpg$/.test(p.src)?p.src.slice(0,-4)+'.webp':origin+p.src}))
 return v
}
export function sync(apply:(d:Portfolio)=>void){
 let previous=''
 const use=(raw:any)=>{
  const data=normalize(raw)
  const serial=JSON.stringify(raw)
  if(previous===serial)return
  apply(data)
  previous=serial
  try{localStorage.setItem(key,serial)}catch{}
 }
 try{
  const c=localStorage.getItem(key)
  if(c)use(JSON.parse(c))
 }catch{}
 async function refresh(){
  const controller=new AbortController()
  const cancel=setTimeout(()=>controller.abort(),9000)
  try{
   const r=await fetch(origin+'/api/portfolio',{credentials:'omit',cache:'no-store',mode:'cors',redirect:'error',signal:controller.signal,referrerPolicy:'no-referrer'})
   if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))return
   use(await r.json())
   document.documentElement.dataset.portfolio='live'
  }catch{document.documentElement.dataset.portfolio='fallback'}
  finally{clearTimeout(cancel)}
 }
 void refresh()
 window.addEventListener('pageshow',e=>{if(e.persisted)void refresh()})
}
