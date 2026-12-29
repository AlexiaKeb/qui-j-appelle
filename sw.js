/* Hors connexion : l'appli reste utilisable. En ligne, on prend toujours la version du site ; la copie ne sert qu'en secours. */
const V = 'qja-d817a83929', FICHIERS = ['./', 'style.css', 'icones.js', 'donnees.js', 'rendu.js', 'config.js', 'compte.js', 'app.js', 'fonts/archivo.woff2', 'logo.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('qja-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location).href;
  if (e.request.method !== 'GET' || !u.href.startsWith(base) || !FICHIERS.includes(u.href.split(/[?#]/)[0].slice(base.length) || './')) return;
  const copie = () => caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }));
  /* La page elle-même est toujours redemandée au site, pour avoir la dernière version dès l'ouverture */
  const reseau = (e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (!r.ok) throw r; return r; });
  /* Réseau lent : la copie sert, sauf si la page demande une version plus récente du fichier (sinon ancien et nouveau se mélangent) */
  const v = u.searchParams.get('v'), pareil = !v || 'qja-' + v === V;
  const attente = new Promise(ok => pareil && setTimeout(() => copie().then(c => c && ok(c)), 2500));
  e.respondWith(Promise.race([reseau, attente]).catch(() => copie().then(c => c || Response.error())));
});
