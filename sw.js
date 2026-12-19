// خدمة بسيطة بدون تخزين مؤقت، فقط ليعتبر المتصفح الموقع قابلاً للتثبيت
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
