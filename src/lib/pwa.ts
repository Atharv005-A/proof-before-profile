export async function registerOfflineApp(){
 if(!('serviceWorker' in navigator))return;
 const host=window.location.hostname.toLowerCase();const first=host.split('.')[0]??'';
 const blocked=!import.meta.env.PROD||window.self!==window.top||(['lovable.app','gpt-eng.com','gptengineer.run'].some(d=>host.endsWith('.'+d))&&(/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first)||/^project--.+-dev$/.test(first)))||['lovableproject.com','lovableproject-dev.com','beta.lovable.dev'].some(d=>host===d||host.endsWith('.'+d))||new URLSearchParams(window.location.search).get('sw')==='off';
 if(blocked){for(const r of await navigator.serviceWorker.getRegistrations()){if(new URL(r.active?.scriptURL??r.installing?.scriptURL??r.waiting?.scriptURL??location.href).pathname==='/sw.js')await r.unregister();}return;}
 const registration=await navigator.serviceWorker.register('/sw.js');await registration.update();if(location.pathname==='/assess'){try{const cache=await caches.open('skillproof-assessment');if(!await cache.match('/assess'))await cache.add('/assess');}catch{}}
}
