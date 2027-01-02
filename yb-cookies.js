(()=>{const box=document.querySelector('.yb-cookie');if(!box)return;
const key='yb-cookie-notice-v1',now=Date.now();let seen=0;
try{seen=Number(localStorage.getItem(key))}catch{}
if(!(seen>0&&seen<=now&&now-seen<15552000000))box.hidden=false;
box.querySelector('button').addEventListener('click',()=>{box.hidden=true;try{localStorage.setItem(key,String(Date.now()))}catch{}})
})();

// Optional analytics. Dismissing the essential storage notice is not consent.
;(()=>{
 'use strict';
 const id=115468058,host='yulia-bychkova.ru',key='analytics-opt-in-'+id;
 const en=document.documentElement.lang==='en';
 const enabled=()=>{try{const ts=Number(localStorage.getItem(key));return ts>0&&ts<=Date.now()&&Date.now()-ts<15552000000}catch{return false}};
 const button=document.querySelector('[data-analytics-choice]');
 const active=()=>enabled()&&location.hostname===host&&location.protocol==='https:';
 function boot(){
   if(!active()||window.portfolioMetrics)return;
   window.portfolioMetrics=true;
   window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};
   window.ym.l=Date.now();
   const script=document.createElement('script');
   script.referrerPolicy='no-referrer';script.async=true;
   script.src='https://mc.yandex.ru/metrika/tag.js?id='+id;
   window.ym(id,'init',{ssr:true,clickmap:false,trackLinks:false,webvisor:false,trackHash:false,accurateTrackBounce:true,
     url:location.origin+location.pathname,referrer:''});
   document.head.append(script);
 }
 if(button){
   const label=()=>button.textContent=enabled()?(en?'Turn off analytics':'Отключить аналитику'):(en?'Allow Yandex Metrica':'Разрешить Яндекс Метрику');
   label();
   button.addEventListener('click',()=>{
     try{
       if(enabled()){localStorage.removeItem(key);window.ym?.(id,'destruct');location.reload();return}
       localStorage.setItem(key,String(Date.now()));label();boot()
     }catch{button.textContent=en?'Storage unavailable. Analytics off.':'Хранилище недоступно. Аналитика выключена.'}
   });
 }
 boot();
 window.addEventListener('storage',e=>{if(e.key===key||!e.key){if(!enabled()&&window.portfolioMetrics)location.reload();else boot()}});
 const goals=new Set(['brief_start','brief_draft','brief_copy','brief_mail_open','brief_submit','account_open','support_open','ticket_open']);
 const goal=name=>{
   if(!active()||!goals.has(name)||!window.ym)return;
   try{window.ym(id,'reachGoal',name);window.ym(id,'params',{contact_action:name})}catch{}
 };
 window.portfolioGoal=goal;
 document.addEventListener('click',e=>{
   const a=e.target.closest('a,button');
   if(!a)return;
   if(a.id==='copy-letter')goal('brief_copy');
   if(a.matches('[data-bot-launch]'))goal('support_open');
   if(a.href?.startsWith('mailto:')&&!a.matches('[data-online-choice]'))goal('brief_mail_open');
   if(a.href?.includes('/kabinet'))goal('account_open');
   if(a.matches('[data-ticket]'))goal('ticket_open');
 },true);
})();

// Keep the last links reachable before a cookie choice, including at larger text sizes.
;(() => {
  function setup(){
    const banner = document.querySelector('.yb-cookie');
    const end = document.querySelector('.yb-use');
    if (!banner || !end) return;
    const sync = () => {
      const rect = banner.getBoundingClientRect();
      const style = getComputedStyle(banner);
      const visible = style.position === 'fixed' && style.visibility !== 'hidden' &&
        rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
      if (visible) end.style.setProperty('padding-bottom', Math.ceil(innerHeight - rect.top + 22) + 'px','important');
      else end.style.removeProperty('padding-bottom');
    };
    sync();
    if (window.ResizeObserver) new ResizeObserver(sync).observe(banner);
    new MutationObserver(sync).observe(banner,{attributes:true,attributeFilter:['class','hidden','open','style']});
    window.addEventListener('resize',sync,{passive:true});
    window.addEventListener('pageshow',sync);
    banner.addEventListener('transitionend',sync);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',setup,{once:true});
  else setup();
})();
