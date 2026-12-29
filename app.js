(() => {
  const { esc, svg, tel, gros, enedis, cat, urgences, ligne, hero, corps } = RENDU;
  const $ = id => document.getElementById(id), F = QJA.fiches, parId = id => F.find(f => f.id === +id);
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let dep = lire('qui-j-appelle-dep', ''), nums = lire('qui-j-appelle-numeros', {}), q = '';
  if (!QJA.deps.some(d => d[0] === dep)) dep = '';
  let ecran = { e: 'home' }, cache = false, delicat = false;
  const TITRE = document.title;

  /* Pub : jamais sur une fiche délicate, et plus du tout pendant une visite où une fiche délicate a été ouverte */
  const sansPub = s => s.e === 'fiche' ? !!parId(s.id).sansPub : s.e === 'cat' && ['danger', 'violences', 'ecoute'].includes(s.k);
  const secret = s => s.e === 'fiche' ? !!parId(s.id).secret : s.e === 'cat' && ['violences', 'ecoute'].includes(s.k);
  window.aePubCan = () => !parle && !micro && !cache && !delicat && !q && !sansPub(ecran);
  const compte = (...k) => { if (window.CNT && !delicat) CNT.add(k); };

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');
  const VIDES = new Set('je me on de du la le les un une ma mon mes suis ai est dans par fait faire se chez moi voler a et j l d qui que en au aux ne pas plus il elle y sens sent aidez vite svp stp bonjour allo comment quoi faut numero appeler appelle veux voudrais tres ca cette ce vient fais quelqu quelque fils fille mere pere frere soeur femme'.split(' '));
  const INDEX = F.map(f => [f, norm([f.t, f.who, f.num, f.num.replace(/\s/g, ''), f.mots || '', f.seo].join(' ')).replace(/[^a-z0-9]+/g, ' ')]);
  const sing = w => w.length > 4 ? w.replace(/[sx]$/, '') : w;
  function chercher(t) {
    const mots = norm(t).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !VIDES.has(w)); if (!mots.length) return null;
    const note = INDEX.map(([f, h]) => [f, mots.filter(w => ` ${h} `.includes(w.length < 4 ? ` ${w} ` : ` ${sing(w)}`)).length]).filter(x => x[1]);
    const tout = note.filter(x => x[1] === mots.length);
    return (tout.length ? tout : note.sort((a, b) => b[1] - a[1])).map(x => x[0]).slice(0, 8);
  }
  const rang = f => ligne(f, f.secret ? '#' : `#f${f.id}`, ` data-f="${f.id}"`);
  const selDep = vide => `<select id="dep" aria-label="Mon département"><option value="">${vide}</option>${QJA.deps.map(([n, l]) => `<option value="${n}"${n === dep ? ' selected' : ''}>${esc(l)} (${n})</option>`).join('')}</select>`;
  const barre = (retour, fuir) => `<div class="barre"><button class="rond" data-retour aria-label="${retour}">${svg('arrow-left', 26)}</button>${voix ? haut : ''}${fuir ? '<button class="fuir" data-fuir>Quitter vite</button>' : ''}</div>`;

  /* Lecture à voix haute, avec la voix du téléphone : chaque case s'allume pendant qu'elle est lue. S'arrête dès qu'on change d'écran */
  const voix = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window, mot = (i, t) => `${svg(i, 26)}<span>${t}</span>`, haut = `<button class="ecouter" data-lire aria-label="Écouter la page">${mot('speaker-high', 'Écouter')}</button>`;
  let parle = null;
  const oral = t => t.replace(/\u00a0/g, ' ').replace(/[«»]/g, '').replace(/LGBT\+/g, 'L G B T plus').replace(/24h\/24/g, '24 heures sur 24').replace(/€\/min/g, 'euros la minute').replace(/(\d)h(\d\d)/g, '$1 heures $2').replace(/(\d)h\b/g, '$1 heures').replace(/SMS/g, 'S M S')
    .replace(/\b(\d\d)(\d\d)\b/g, '$1 $2').replace(/\d(?: ?\d)*(?: \d+){2,}/g, n => n.split(' ').join(', '));
  function taire() { if (!parle) return; parle = null; speechSynthesis.cancel(); document.querySelectorAll('.lu').forEach(x => x.classList.remove('lu')); const b = document.querySelector('[data-lire]'); if (b) { b.innerHTML = mot('speaker-high', 'Écouter'); b.setAttribute('aria-label', 'Écouter la page'); } }
  function lireTout() {
    if (parle) return taire();
    const m = $('main'), tous = s => [...m.querySelectorAll(s)].filter(x => x.offsetParent), txt = x => x.innerText.replace(/\s*\n+\s*/g, '. ');
    let l = ecran.e === 'home' ? (q ? [] : [...$('urg').querySelectorAll('a')].map(x => [x, x.getAttribute('aria-label')])).concat(tous('#cats a, #res .row, .vide').map(x => [x, txt(x)]))
      : ecran.e === 'mine' ? tous('h1, .tuile label').map(x => [x, txt(x)])
      : tous('h1, .aide, .row, .carte .who, .carte .call, .carte .second, .carte .meta, .carte .alt, .gestes li').map(x => [x, x.classList.contains('call') && /^(tel|sms):/.test(x.getAttribute('href') || '') ? x.getAttribute('aria-label') || txt(x) : txt(x)]);
    if (!l.length) return;
    const voixFr = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)), v = voixFr.find(x => /FR/i.test(x.lang.slice(2)) && x.localService) || voixFr[0], moi = parle = {};
    speechSynthesis.cancel();
    moi.u = l.map(([x, t], i) => { const u = new SpeechSynthesisUtterance(oral(t)); u.lang = 'fr-FR'; u.rate = .92; if (v) u.voice = v;
      u.onstart = () => { if (parle !== moi) return; document.querySelectorAll('.lu').forEach(y => y.classList.remove('lu')); x.classList.add('lu'); if (!x.closest('#urg')) x.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
      u.onerror = () => { if (parle === moi) taire(); }; if (i === l.length - 1) u.onend = () => { if (parle === moi) taire(); }; return u; });
    const b = document.querySelector('[data-lire]'); b.innerHTML = mot('stop', 'Arrêter'); b.setAttribute('aria-label', 'Arrêter la lecture');
    moi.u.forEach(u => speechSynthesis.speak(u));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) taire(); }); addEventListener('pagehide', taire);

  function resultats() {
    const r = chercher(q);
if (!r) return '';
    return `<h2>Résultats</h2><div class="rows">${r.map(rang).join('')}</div>${r.length ? '' : '<p class="vide">Rien trouvé. Essayez un mot plus simple. En cas de danger, appelez le <a href="tel:112">112</a>.</p>'}`;
  }
  const VUES = {
    home: () => `<div class="col home"><div class="titre"><h1>Qui j’appelle&nbsp;?</h1>${voix ? haut : ''}</div>
<div class="cherche"><label class="q">${svg('magnifying-glass', 28)}<span class="sr">Que se passe-t-il ?</span><input id="q" type="search" placeholder="Que se passe-t-il ?" autocomplete="off" enterkeyhint="search" value="${esc(q)}"></label>${microNon ? '' : `<button class="micro" data-micro aria-label="Parler au lieu d’écrire">${svg('microphone', 28, '#FFC93C', '#fff')}</button>`}</div><p class="vide aidemicro" id="aidemicro" role="status" hidden></p>
<nav class="cats" id="cats" aria-label="Situations"${chercher(q) ? ' hidden' : ''}>${[...QJA.cats].sort((a, b) => (b.k === 'violences') - (a.k === 'violences')).map(c => `<a href="#" data-c="${c.k}" class="${['violences', 'danger'].includes(c.k) ? 'large' : ''}" style="background:${c.c}">${svg(c.ic, 54)}<span>${c.t}</span></a>`).join('')}</nav>
<div id="res" class="rows" aria-live="polite">${resultats()}</div>
<p class="pied"><a href="presentation/">Présentation</a><a href="numero/">Tous les numéros</a><button data-partage>Partager l’appli</button><br><a href="mentions-legales/">Mentions légales</a><a href="confidentialite/">Confidentialité</a><a href="cgu/">CGU</a></p></div>`,
    cat: ({ k }) => { const c = cat(k), v = k === 'violences'; return `<div class="bande" style="background:${c.c}"><div class="col">${barre('Retour à l’accueil', v)}<div class="tete"><h1>${c.t}</h1>${svg(c.ic, 96)}</div>${v ? '<p class="aide">Quelqu’un arrive ? <b>« Quitter vite »</b> cache cette page derrière une fausse liste de courses. Pour revenir, touchez le titre <b>« Liste de courses »</b>.</p>' : ''}</div></div><div class="col liste"><div class="rows">${F.filter(f => f.c === k).map(rang).join('')}</div>${v ? '<p class="meta fin">Pensez aussi à effacer l’historique du navigateur.</p>' : ''}</div>`; },
    fiche: ({ id }) => { const f = parId(id); return `<div class="bande haut" style="background:${cat(f.c).c}"><div class="col">${barre('Retour', f.c === 'violences')}${hero(f)}</div></div>${corps(f, contact(f))}`; },
    mine: () => `<div class="col mine"><div class="tete"><h1>Mes numéros</h1>${voix ? haut : ''}</div><div class="tuiles">${QJA.mesNumeros.map(([l, i, c], n) => `<div class="tuile" style="background:${c}"><label>${svg(i, 64)}<span>${l}</span><input type="tel" id="n${n}" data-n="${esc(l)}" value="${esc(nums[l] || '')}" placeholder="Ajouter" autocomplete="off"></label><div data-b="${esc(l)}">${appelMien(l)}</div></div>`).join('')}</div><p class="meta fin">Ils restent sur ce téléphone. Personne d’autre ne les voit.</p></div>`
  };
  const propre = v => String(v || '').replace(/[^\d+]/g, '');
  const appelMien = l => propre(nums[l]).length > 1 ? `<a class="call" href="tel:${propre(nums[l])}">${svg('phone', 24, '#FFC93C', '#fff')}Appeler</a>` : '';
  function contact(f) {
    if (f.par === 'antipoison') {
      const d = QJA.deps.find(x => x[0] === dep), [ville, n] = QJA.centres[d ? d[2] : 'paris'];
      return `<p class="who">Centre antipoison de ${ville}</p>${gros(n)}${selDep('Mon département')}<p class="meta">Tous les centres répondent, où que vous soyez.</p>`;
    }
    if (f.par === 'enedis') {
      const n = dep && enedis(dep);
      return `<p class="who">${f.who}</p>${n ? gros(n, f.who) : dep ? '<p class="alt">Ici, le réseau n’est pas géré par Enedis. Le numéro de dépannage est sur votre facture d’électricité.</p>' : ''}${selDep('Choisir mon département')}`;
    }
    if (f.mine) {
      const m = ['Urgence eau', 'Plombier'].filter(l => appelMien(l));
      return `<p class="who">${f.who}</p>${m.map(l => `<a class="call" href="tel:${propre(nums[l])}">${svg('phone', 34, '#FFC93C', '#fff')}<span>${l}</span></a>`).join('')}<a class="${m.length ? 'second' : 'call'}" href="#mes-numeros">${m.length ? '' : svg('note-pencil', 34, '#FFC93C', '#fff')}<span>${m.length ? 'Modifier mes numéros' : 'Mes numéros'}</span></a>`;
    }
  }

  function dessiner(garder) {
    taire();
    $('main').innerHTML = VUES[ecran.e](ecran);
    $('nav').querySelectorAll('a').forEach((a, i) => { (ecran.e === 'mine') === !!i ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    document.body.classList.toggle('accueil', ecran.e === 'home');
    if (!garder) scrollTo(0, 0);
  }
  /* Les écrans délicats ne laissent aucune trace dans l'adresse ni dans l'historique : « retour » ramène à l'accueil */
  const adresse = s => s.e === 'fiche' && !secret(s) ? `#f${s.id}` : s.e === 'mine' ? '#mes-numeros' : location.pathname + location.search.replace(/[?&]s=\w+/, '');
  function aller(s, remplacer) {
    finMicro();
    const avant = ecran; if (s.e !== 'home') q = '';
    ecran = s; if (secret(s)) delicat = true;
    const place = remplacer || secret(avant), n = (history.state?.n || 0) + (place ? 0 : 1);
    history[place ? 'replaceState' : 'pushState']({ ...(secret(s) ? { e: 'home' } : s), n }, '', adresse(s));
    dessiner(); if (s.e === 'fiche' && !secret(s)) compte(`f_${s.id}`);
  }
  function fuir() { finMicro(); cache = true; q = ''; ecran = { e: 'home' }; history.replaceState({ e: 'home' }, '', location.pathname); dessiner(); $('courses').hidden = false; document.title = 'Liste de courses'; }
  const depuisAdresse = () => { const h = location.hash.slice(1), f = /^f(\d+)$/.exec(h); return f && parId(f[1]) ? { e: 'fiche', id: +f[1] } : h === 'mes-numeros' ? { e: 'mine' } : { e: 'home' }; };

  /* Le faux écran : une vraie petite liste de courses. Toucher le titre ramène à l'appli */
  let courses = lire('courses', null); if (!Array.isArray(courses)) courses = ['Pain', 'Lait', 'Pâtes', 'Tomates', 'Lessive'].map(t => ({ t }));
  const listeCourses = () => { $('clist').innerHTML = courses.map((c, i) => `<li><label><input type="checkbox" data-coche="${i}"${c.ok ? ' checked' : ''}><span>${esc(c.t)}</span></label><button data-oter="${i}" aria-label="Supprimer ${esc(c.t)}">×</button></li>`).join(''); };
  const garderCourses = () => { ecrire('courses', courses); listeCourses(); };
  $('cform').addEventListener('submit', e => { e.preventDefault(); const t = $('cnew').value.trim(); if (t) { courses.push({ t }); $('cnew').value = ''; garderCourses(); } });
  $('clist').addEventListener('change', e => { const c = courses[e.target.dataset.coche]; if (c) { c.ok = e.target.checked; ecrire('courses', courses); } });
  listeCourses();

  /* Micro : le téléphone écrit ce qu'on dit dans la recherche. Le bouton n'apparaît que là où il marche d'un seul geste ; s'il échoue, il disparaît et le clavier prend le relais */
  const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  const UA = navigator.userAgent, iOS = /iPhone|iPad|iPod/.test(UA) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  /* iPhone : Apple ne laisse le micro qu'à Safari, ni aux autres navigateurs ni à l'appli posée sur l'écran d'accueil */
  const safari = /Version\/[\d.]+.*Safari/.test(UA) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA|DuckDuckGo|FBAN|FBAV|Instagram/.test(UA) && !navigator.standalone;
  let micro = null, microNon = !Reco || iOS && !safari || !!lire('qui-j-appelle-sans-micro', 0);
  function etatMicro(oui) { const b = document.querySelector('[data-micro]'), z = $('q'); if (!b || !z) return; b.classList.toggle('actif', oui); b.innerHTML = oui ? svg('stop', 28, '#fff', '#fff') : svg('microphone', 28, '#FFC93C', '#fff'); b.setAttribute('aria-label', oui ? 'Arrêter le micro' : 'Parler au lieu d’écrire'); z.placeholder = oui ? 'Parlez, j’écoute…' : 'Que se passe-t-il ?'; }
  function finMicro() { if (!micro) return; const m = micro; micro = null; clearTimeout(m.garde); try { m.r.abort(); } catch (e) {} etatMicro(false); }
  function ditMicro(t) { const a = $('aidemicro'); if (a) { a.innerHTML = t; a.hidden = !t; } }
  function sansMicro() { microNon = true; ecrire('qui-j-appelle-sans-micro', 1); document.querySelector('[data-micro]')?.remove(); $('q')?.focus(); }
  function parler() {
    if (micro) return finMicro();
    taire(); ditMicro('');
    const r = new Reco(), m = micro = { r, garde: 0 }; let entendu = false;
    r.lang = 'fr-FR'; r.interimResults = true; r.maxAlternatives = 1;
    const refus = () => { if (micro !== m) return; finMicro(); sansMicro(); };
    r.onaudiostart = () => clearTimeout(m.garde);
    r.onresult = e => { if (micro !== m || !$('q')) return; clearTimeout(m.garde); entendu = true; $('q').value = [...e.results].map(x => x[0].transcript).join(' ').trim(); $('q').dispatchEvent(new Event('input', { bubbles: true })); };
    r.onerror = e => { if (micro !== m) return; if (e.error === 'no-speech') { finMicro(); ditMicro('Je n’ai rien entendu. Touchez le micro et réessayez.'); } else if (e.error !== 'aborted') refus(); };
    r.onend = () => { if (micro !== m) return; finMicro(); if (!entendu) ditMicro('Je n’ai rien entendu. Touchez le micro et réessayez.'); };
    $('q').value = ''; $('q').dispatchEvent(new Event('input', { bubbles: true })); etatMicro(true);
    m.garde = setTimeout(refus, 8000);
    try { r.start(); } catch (e) { refus(); }
  }
  addEventListener('pagehide', finMicro); document.addEventListener('visibilitychange', () => document.hidden && finMicro());

  document.addEventListener('click', e => {
    const t = e.target.closest('a,button'); if (!t) return; const d = t.dataset;
    if ('micro' in d) return parler();
    if ('lire' in d) { finMicro(); return lireTout(); }
    if (d.f) { e.preventDefault(); aller({ e: 'fiche', id: +d.f }); }
    else if (d.c) { e.preventDefault(); aller({ e: 'cat', k: d.c }); }
    else if ('retour' in d) { const f = ecran.e === 'fiche' && parId(ecran.id); f && f.c === 'violences' ? aller({ e: 'cat', k: 'violences' }, true) : secret(ecran) ? aller({ e: 'home' }, true) : history.state?.n ? history.back() : aller({ e: 'home' }); }
    else if ('fuir' in d) fuir();
    else if (d.rouvrir !== undefined) { cache = false; $('courses').hidden = true; document.title = TITRE; dessiner(); }
    else if (d.oter) { courses.splice(+d.oter, 1); garderCourses(); }
    else if ('partage' in d) { const x = { title: 'Qui j’appelle ?', text: 'Le bon numéro et les premiers gestes, sans chercher.', url: location.origin + location.pathname }; navigator.share ? navigator.share(x).catch(() => {}) : navigator.clipboard?.writeText(x.url).then(() => { t.textContent = 'Lien copié'; }).catch(() => {}); }
    else if (t.getAttribute('href') === '#mes-numeros') { e.preventDefault(); aller({ e: 'mine' }); }
    else if (t.getAttribute('href') === '#') { e.preventDefault(); aller({ e: 'home' }); }
    else if ('appel' in d && ecran.e === 'fiche' && !secret(ecran)) compte(`a_${ecran.id}`);
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'q') { taire(); if (e.isTrusted) { finMicro(); ditMicro(''); } q = t.value; const r = chercher(q); $('cats').hidden = !!r; $('res').innerHTML = resultats(); }
    else if (t.dataset.n) { const l = t.dataset.n; if (t.value.trim()) nums[l] = t.value.trim(); else delete nums[l]; ecrire('qui-j-appelle-numeros', nums); document.querySelector(`[data-b="${l}"]`).innerHTML = appelMien(l); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'dep') { dep = e.target.value; ecrire('qui-j-appelle-dep', dep); if (ecran.e === 'fiche') dessiner(true); } });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'q') e.target.blur(); });
  addEventListener('popstate', e => { if (cache) return; finMicro(); const s = e.state || depuisAdresse(); ecran = !VUES[s.e] || secret(s) ? { e: 'home' } : s; q = ''; dessiner(); });

  $('urg').innerHTML = urgences();
  $('nav').innerHTML = `<div><a href="#">${svg('house-line', 30)}Accueil</a><a href="#mes-numeros">${svg('phone', 30)}Mes numéros</a></div>`;
  if (location.hash === '#liste') { delicat = true; fuir(); }
  else {
    if (location.hash === '#moi' && window.CNT) { CNT.moi(); history.replaceState(null, '', location.pathname); }
    const s = depuisAdresse(); if (secret(s)) { delicat = true; ecran = s; history.replaceState({ e: 'home' }, '', location.pathname); } else { ecran = s; history.replaceState(s, '', adresse(s)); }
    dessiner(); if (window.CNT && !delicat) CNT.visit(); if (s.e === 'fiche') compte(`f_${s.id}`);
  }

  /* Mise à jour toute seule : à l'ouverture et à chaque retour sur l'appli, on compare avec la version du site. On ne recharge que sur l'accueil,
     si la personne n'a rien commencé ; sinon au moment où elle quitte l'appli. Une seule tentative par version, pour ne jamais tourner en boucle */
  const MOI = (/[?&]v=([a-z0-9]+)/.exec(document.querySelector('script[src*="app.js"]')?.src) || [])[1];
  if (MOI && /^https?:$/.test(location.protocol)) {
    let neuve = '', touche = false, vu = 0;
    const libre = () => ecran.e === 'home' && !q && !cache && !parle && !micro;
    const changer = () => { if (!neuve || !libre()) return; try { if (sessionStorage.getItem('qja-maj') === neuve) return; sessionStorage.setItem('qja-maj', neuve); } catch (e) { return; } location.reload(); };
    const verifier = () => { if (document.hidden || Date.now() - vu < 20000) return; vu = Date.now(); fetch(`version.txt?t=${vu}`, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { t = t.trim(); if (!/^[a-z0-9]{6,20}$/.test(t) || t === MOI) return; neuve = t; if (!touche) changer(); }).catch(() => {}); };
    addEventListener('pointerdown', () => { touche = true; }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { changer(); touche = false; } else verifier(); });
    addEventListener('pageshow', e => { if (e.persisted) { touche = false; verifier(); } });
    verifier();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  }
})();
