import {z} from 'zod/v4';

const text=(max:number)=>z.string().trim().min(1).max(max)
const url=z.string().trim().max(800).refine(v=>{
  try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password}
  catch{return false}
})
const address=(v:string)=>{try{return new URL(v)}catch{return null}}
const ticket=url.refine(v=>address(v)?.origin==='https://aelita-production.ru')
const telegram=url.refine(v=>address(v)?.origin==='https://t.me')
const vk=url.refine(v=>['vk.com','vk.ru','www.vk.com','www.vk.ru'].includes(address(v)?.hostname||''))
const instagram=url.refine(v=>['www.instagram.com','instagram.com'].includes(address(v)?.hostname||''))
const social=z.union([telegram,vk,instagram])
const pic=z.object({hidden:z.boolean().optional(),src:z.string().regex(/^(\/images\/53878[3-9]\.jpg|\/api\/photos\/[0-9a-f-]{36})$/),alt:text(220),altEn:z.string().trim().max(220).optional(),credit:z.string().trim().max(120),focus:z.number().min(0).max(100)})
const work=z.object({video:url.or(z.literal('')).optional(),name:text(120),year:text(4).regex(/^\d{4}$/),role:text(150),about:text(1800),url:url.or(z.literal(''))})
const entry=z.object({title:text(110),type:text(45),body:text(12000),url:social.or(z.literal('')),source:z.enum(["Telegram","ВКонтакте","Instagram","Дневник"]).optional(),key:z.string().max(150).optional()})
const event=z.object({nameEn:z.string().trim().max(140).optional(),locationEn:z.string().trim().max(140).optional(),name:text(140),location:text(140),date:text(16).refine(v=>/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)&&Number.isFinite(Date.parse(v+'+03:00'))),url:ticket.or(z.literal(''))})
const pressText=z.object({title:text(280),source:text(260),date:z.string().trim().max(80),about:text(3000),action:text(110)})
export const pressItem=z.object({id:text(64).regex(/^kup-[a-zA-Z0-9-]+$/),section:z.enum(['press','stage','research']),url,ru:pressText,en:pressText.optional()})
export const model=z.object({
 seo:z.object({title:text(140),description:text(360),socialTitle:text(140),socialDescription:text(360)}).optional(),
 press:z.array(pressItem).max(80).refine(rows=>new Set(rows.map(i=>i.id)).size===rows.length).optional(),
 name:text(64),roles:text(90),bio:text(2400),background:z.string().trim().max(3500).optional(),quote:text(360),email:z.string().trim().email().max(170),channel:telegram,vk:vk.or(z.literal("")),instagram:instagram.or(z.literal("")),
 photos:z.array(pic).min(1).max(48).refine(rows=>rows.some(p=>!p.hidden)),works:z.array(work).max(60),diary:z.array(entry).max(80),events:z.array(event).max(100),
 posts:z.array(telegram).max(80)
})
export type Portfolio=z.infer<typeof model>
export type Snapshot={live:Portfolio,draft:Portfolio|null,revision:number,changed:string}
export function upcoming(events:Portfolio['events'],now:number){
  return events.filter(e=>Date.parse(e.date+'+03:00')>now).sort((a,b)=>a.date.localeCompare(b.date))
}


export function visible(d:Portfolio):Portfolio{
  return {...d,photos:d.photos.filter(p=>!p.hidden)}
}
