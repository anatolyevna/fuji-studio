/* Service worker : Fuji Studio fonctionne hors ligne. Les favoris passent par Supabase (non interceptés). */
var CACHE='fuji-v6';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-180.png?v=2','./icon-192.png?v=2','./icon-512.png?v=2'];
var LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
var FONTS='https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap';
self.addEventListener('install',function(e){self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL).catch(function(){}).then(function(){return c.add(new Request(LIB,{mode:'no-cors'})).catch(function(){})}).then(function(){
    return fetch(FONTS).then(function(res){if(!res.ok)return;var cp=res.clone();return c.put(FONTS,cp).then(function(){return res.text()}).then(function(css){
      var urls=(css.match(/url\((https:[^)]+)\)/g)||[]).map(function(x){return x.slice(4,-1)});
      return Promise.all(urls.map(function(u){return fetch(u).then(function(r){if(r.ok)return c.put(u,r)}).catch(function(){})}))})}).catch(function(){})})}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function fromCache(){return caches.match('./index.html',{ignoreSearch:true}).then(function(h){return h||caches.match('./',{ignoreSearch:true})})}
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.pathname.endsWith('/version.json'))return;
  if(u.hostname.endsWith('supabase.co'))return;
  var same=u.origin===self.location.origin;
  if(same&&(r.mode==='navigate'||u.pathname.endsWith('/index.html'))){
    e.respondWith(fetch(r.url,{cache:'no-store'}).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put('./index.html',cp)})}return res}).catch(function(){return fromCache()}));
    return}
  if(same||u.hostname==='cdn.jsdelivr.net'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(r).then(function(hit){var net=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res}).catch(function(){return hit});return hit||net}))}
});
