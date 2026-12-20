(()=>{const box=document.querySelector('.yb-cookie');if(!box)return;
const key='yb-cookie-notice-v1',now=Date.now();let seen=0;
try{seen=Number(localStorage.getItem(key))}catch{}
if(!(seen>0&&seen<=now&&now-seen<15552000000))box.hidden=false;
box.querySelector('button').addEventListener('click',()=>{box.hidden=true;try{localStorage.setItem(key,String(Date.now()))}catch{}})
})();