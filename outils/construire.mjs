/* node outils/construire.mjs
   Fabrique une page par situation (numero/…), la liste, les pages légales, le plan du site, et change la version des fichiers.
   À relancer après chaque modification, avant l'envoi. Ne pas modifier à la main ce qui est dans numero/. */
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), rq = createRequire(import.meta.url), lit = f => fs.readFileSync(path.join(R, f), 'utf8');
const ecrit = (f, t) => { fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true }); fs.writeFileSync(path.join(R, f), t); };
for (const f of ['icones.js', 'donnees.js', 'rendu.js']) rq(path.join(R, f));
const { esc, svg, tel, enedis, date, cat, urgences, ligne, hero, corps } = RENDU;
/* Adresse provisoire. Le jour où quijappelle.fr est branché : SITE = 'https://quijappelle.fr/', PROVISOIRE = false, et remettre le fichier CNAME */
const SITE = 'https://alexiakeb.github.io/quijappelle/', PROVISOIRE = true; // PROVISOIRE : Google n'affiche pas le site
const NOM = 'Qui j’appelle ?', MAIL = 'contact@chacunsapart-app.fr', LIENMAIL = `mailto:${MAIL}?subject=${encodeURIComponent('QUI J’APPELLE - Message')}`;
const V = createHash('sha1').update(['style.css', 'icones.js', 'donnees.js', 'rendu.js', 'config.js', 'compte.js', 'app.js', 'index.html', 'sw.js', 'logo.svg'].map(f => lit(f).replace(/\?v=[a-z0-9]+|qja-[a-z0-9]+/g, '')).join('')).digest('hex').slice(0, 10);
ecrit('version.txt', V); // lu par l'appli installée pour savoir s'il y a du nouveau
ecrit('index.html', lit('index.html').replace(/\?v=[a-z0-9]+/g, `?v=${V}`).replace(/https:\/\/(quijappelle\.fr|alexiakeb\.github\.io\/[a-z-]+)\//g, SITE).replace(/<meta name="robots"[^>]*>\n/, '').replace('<link rel="canonical"', (PROVISOIRE ? '<meta name="robots" content="noindex">\n' : '') + '<link rel="canonical"')); ecrit('sw.js', lit('sw.js').replace(/qja-[a-z0-9]+(?=')/, `qja-${V}`));

const PUB = '<!--PUB-->\n<script src="https://chacunsapart-app.fr/ae/pub.js" data-source="qui-j-appelle" defer></script>\n<!--/PUB-->';
const tete = ({ t, d, u, p, extra = '', ref = '' }) => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.gstatic.com https://chacunsapart-app.fr https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com https://chacunsapart-app.fr; img-src 'self' data: blob: https:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://chacunsapart-app.fr https://*.gouv.fr https://cdn.jsdelivr.net; frame-src https://*.firebaseapp.com; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(t)}</title>
<meta name="description" content="${esc(d)}">${PROVISOIRE && !ref.includes('robots') ? '\n<meta name="robots" content="noindex">' : ''}${ref}
<link rel="canonical" href="${SITE}${u}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NOM}">
<meta property="og:locale" content="fr_FR">
<meta property="og:url" content="${SITE}${u}">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(d)}">
<meta property="og:image" content="${SITE}og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#B9141B">
<meta name="format-detection" content="telephone=no">
<meta name="apple-mobile-web-app-title" content="${NOM}">
<link rel="manifest" href="${p}manifest.webmanifest">
<script>/* Appli déjà installée : on reste dans la même fenêtre */
if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) addEventListener('click', e => { const a = e.target.closest('a.bt[target]'); if (a) a.removeAttribute('target'); }, true);</script>
<link rel="icon" href="${p}favicon.ico?v=${V}" sizes="any">
<link rel="icon" href="${p}logo.svg?v=${V}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${p}apple-touch-icon.png?v=${V}">
<link rel="stylesheet" href="${p}style.css?v=${V}">
${extra}</head>
`;
const pied = p => `<footer class="pied"><a href="${p}presentation/">Présentation</a><a href="${p}numero/">Tous les numéros</a><a href="${LIENMAIL}">Signaler une erreur</a><br><a href="${p}mentions-legales/">Mentions légales</a><a href="${p}confidentialite/">Confidentialité</a><a href="${p}cgu/">CGU</a></footer>`;
const barreBas = p => `<nav id="nav" class="bas" aria-label="Retour à l’appli"><div><a href="${p}">${svg('house-line', 30)}Accueil</a><a href="${p}#mes-numeros">${svg('phone', 30)}Mes numéros</a></div></nav>`;
const compteur = (p, k) => `<script src="${p}config.js?v=${V}"></script><script src="${p}compte.js?v=${V}"></script><script>CNT.${k}</script>`;
const maj = `<p class="meta">Numéros contrôlés le ${date(QJA.verifie)}.</p>`;

/* Une page par situation */
fs.rmSync(path.join(R, 'numero'), { recursive: true, force: true });
const P2 = '../../';
for (const f of QJA.fiches) {
  let contact;
  if (f.par === 'antipoison') contact = `<p class="who">Le plus proche de chez vous. Tous répondent, où que vous soyez.</p><div class="ops long">${Object.values(QJA.centres).map(([v, n]) => `<a class="call" href="${tel(n)}" data-appel aria-label="Appeler le centre antipoison de ${v}, ${n}"><small>${v}</small><span>${n}</span></a>`).join('')}</div>`;
  if (f.par === 'enedis') contact = `<p class="who">Dépannage Enedis : 09 72 67 50, puis votre département</p><a class="call" style="font-size:20px" href="${P2}#f15"><span>Choisir mon département</span></a>`;
  if (f.mine) contact = `<p class="who">${f.who}</p><a class="call" href="${P2}#mes-numeros">${svg('note-pencil', 34, '#FFC93C', '#fff')}<span>Noter mes numéros</span></a>`;
  const v = f.c === 'violences', num = f.par === 'enedis' ? '09 72 67 50 + département' : f.par ? '' : f.ops ? f.ops.map(o => o.join(' ')).join(', ') : f.mine ? '' : f.num;
  const d = `${f.t}${/\?$/.test(f.t) ? '' : ' :'} ${num ? `${f.who}, ${num}. ` : ''}${f.meta.replace(/\.$/, '')}. ${f.steps.map(s => s[1]).join('. ')}.`.replace(/, sinon, /, ' ou ');
  const memes = QJA.fiches.filter(x => x.c === f.c && x.id !== f.id).slice(0, 6), c = cat(f.c);
  const deps = f.par === 'enedis' ? `<section class="suite"><h2>Le numéro Enedis de chaque département</h2><div class="deps">${QJA.deps.filter(x => enedis(x[0])).map(([n, l]) => `<p>${esc(l)} (${n})<a href="${tel(enedis(n))}">${enedis(n)}</a></p>`).join('')}</div><p class="meta">En Corse, outre-mer et dans certaines villes, un autre distributeur gère le réseau : son numéro est sur votre facture.</p></section>` : '';
  const fil = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[NOM, 'presentation/'], ['Tous les numéros', 'numero/'], [f.seo, `numero/${f.slug}/`]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) };
  ecrit(`numero/${f.slug}/index.html`, tete({ t: `${f.seo}`, d, u: `numero/${f.slug}/`, p: P2, ref: f.secret ? '\n<meta name="referrer" content="no-referrer">' : '', extra: `<script type="application/ld+json">${JSON.stringify(fil)}</script>\n` }) + `<body>
<aside id="urg" aria-label="Numéros d’urgence">${urgences()}</aside>
<main>
<div class="bande haut" style="background:${c.c}"><div class="col"><div class="barre"><a class="rond" href="${P2}${v ? '' : 'numero/'}" aria-label="${v ? 'Ouvrir l’appli' : 'Tous les numéros'}">${svg('arrow-left', 26)}</a>${v ? `<button class="fuir" onclick="location.replace('${P2}#liste')">Quitter vite</button>` : ''}</div>${hero(f)}</div></div>
${corps(f, contact)}
${deps}<section class="suite"><a class="bt grand" href="${P2}"${v ? '' : ' target="_blank" rel="noopener"'}>Ouvrir l’appli, gratuite</a><h2>${c.t}</h2><div class="rows">${memes.map(x => ligne(x, `../${x.slug}/`)).join('')}</div></section>
</main>
${pied(P2)}${barreBas(P2)}
${f.secret ? '' : compteur(P2, 'lu()')}
${f.sansPub ? '' : PUB}
</body></html>
`);
}
const nav = p => `<header><nav class="nav"><a class="marque" href="${p}presentation/"><img src="${p}logo.svg?v=${V}" alt="" width="42" height="42">${NOM}</a><a class="bt" href="${p}" target="_blank" rel="noopener">Ouvrir l’appli</a></nav></header>`;
ecrit('numero/index.html', tete({ t: 'Numéros d’urgence et numéros utiles en France : la liste', d: `Les numéros d’urgence et ${QJA.fiches.length} situations du quotidien, avec le prix de l’appel et les horaires : 15, 17, 18, 112, 114, 3919, 3114, gaz, carte volée, arnaque…`, u: 'numero/', p: '../' }) + `<body class="toutes">
<aside id="urg" aria-label="Numéros d’urgence">${urgences()}</aside>
<main class="col home"><h1 style="font-size:31px;line-height:1.05">Tous les numéros</h1>
${QJA.cats.map(c => `<h2 id="${c.k}">${c.t}</h2><div class="rows">${QJA.fiches.filter(f => f.c === c.k).map(f => ligne(f, `${f.slug}/`)).join('')}</div>`).join('\n')}
<p class="meta">${date(QJA.verifie)} : dernier contrôle des numéros.</p></main>
${pied('../')}${barreBas('../')}
</body></html>
`);

/* Pages légales */
const legal = (u, t, d, h) => ecrit(`${u}/index.html`, tete({ t: `${t} – ${NOM}`, d, u: `${u}/`, p: '../' }) + `<body class="page">${nav('../')}<main class="texte"><h1>${t}</h1><p class="meta">Dernière mise à jour : décembre 2026</p>${h}</main>${pied('../')}${barreBas('../')}</body></html>\n`);
const contactL = `<a href="${LIENMAIL}">${MAIL}</a>`;
legal('mentions-legales', 'Mentions légales', `Mentions légales de l’application ${NOM} : éditrice, hébergement et contact.`, `<h2>1. Éditeur de l’application</h2><p>L’application ${NOM} est éditée à titre non professionnel et gratuit par un particulier.</p><p>Conformément à l’article 6, III, 2° de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN), l’éditrice a choisi de ne pas rendre son identité publique ; ses coordonnées complètes ont été communiquées à l’hébergeur.</p><p>Contact : ${contactL}</p>
<h2>2. Hébergement</h2><p><b>GitHub, Inc.</b> (GitHub Pages)<br>88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis.</p><p>Les totaux anonymes de fréquentation sont conservés par <b>Google Ireland Limited</b> (Firebase, serveurs en Europe)<br>Gordon House, Barrow Street, Dublin 4, Irlande.</p>
<h2>3. Indépendance</h2><p>${NOM} n’est pas un service de l’État. L’application n’est liée à aucun des organismes cités. Leurs noms servent uniquement à indiquer qui répond au téléphone.</p>
<h2>4. Propriété intellectuelle</h2><p>Les textes, l’interface et le code sont protégés par le droit d’auteur. Les pictogrammes viennent de <a href="https://phosphoricons.com" rel="noopener">Phosphor Icons</a> (<a href="../fonts/licence-phosphor.txt">licence MIT</a>).</p>`);
legal('confidentialite', 'Politique de confidentialité', `Ce que l’application ${NOM} enregistre, et surtout ce qu’elle n’enregistre pas.`, `<h2>1. En bref</h2><p>Aucun compte. Ce que vous écrivez dans la recherche n’est jamais envoyé. Si vous utilisez le micro de l’appli ou celui du clavier, c’est votre téléphone ou votre navigateur (Apple ou Google, le plus souvent) qui transforme votre voix en texte : le son peut passer par leurs serveurs. L’appli ne garde ni le son, ni le texte. Les rubriques « Violences » et « Besoin de parler » et la fiche sur la contraception et l’IVG ne sont jamais comptées dans les statistiques.</p>
<h2>2. Responsable du traitement</h2><p>L’éditrice de l’application : ${contactL}</p>
<h2>3. Ce qui reste sur votre téléphone</h2><ul><li>Votre département, « Mes numéros » et la liste de courses, si vous les remplissez.</li><li>La date de votre dernière visite comptée et celle du dernier affichage de la fenêtre Agent Estimation.</li></ul><p>Rien de tout cela n’est envoyé. Pour l’effacer, videz les cases ou effacez les données du site dans votre navigateur. Une personne qui utilise votre téléphone peut voir « Mes numéros ».</p>
<h2>4. Rubriques délicates</h2><p>Dans l’appli, les fiches « Violences » et « Besoin de parler », et celle sur la contraception et l’IVG, n’apparaissent pas dans l’adresse de la page, ne sont pas comptées et n’affichent jamais de publicité. Dès que vous en ouvrez une, plus rien n’est compté jusqu’à la fin de la visite.</p><p>« Quitter vite » affiche une liste de courses ; toucher son titre ramène à l’appli. Ce bouton n’efface ni l’historique du navigateur, ni la liste des appels et des SMS de votre téléphone. Si quelqu’un surveille votre téléphone, utilisez plutôt celui d’une personne de confiance.</p>
<h2>5. Ce qui passe par internet</h2><ul><li><b>Affichage du site</b> : l’hébergeur, GitHub (États-Unis), reçoit votre adresse IP et des données techniques, comme pour tout site web.</li><li><b>Fenêtre Agent Estimation</b> : au plus une fois par jour, l’application présente l’activité immobilière de l’éditrice. Cette fenêtre est chargée depuis chacunsapart-app.fr, un site de la même éditrice, aussi hébergé par GitHub. Rien n’est transmis à agent-estimation.fr tant que vous ne touchez pas le lien.</li><li><b>Appels et SMS</b> : c’est votre téléphone qui les passe. L’application ne sait pas ce qui s’y dit.</li></ul>
<h2>6. Statistiques</h2><p>Ni cookie publicitaire, ni traceur de réseau social. Un compteur anonyme ajoute 1 à des totaux par jour : visites, provenance, type d’appareil, heure, fiches ouvertes et boutons d’appel touchés, sauf pour les rubriques délicates. Aucun identifiant n’est enregistré. Ces totaux sont conservés chez Google (Firebase), en Europe. Google reçoit l’adresse IP de l’appareil au moment de l’envoi, comme pour toute connexion.</p>
<h2>7. Vos droits</h2><p>Si vous écrivez à l’éditrice, votre adresse sert uniquement à vous répondre. Vous disposez des droits d’accès, de rectification, d’effacement, de limitation et d’opposition prévus par le RGPD. Vous pouvez adresser une réclamation à la <a href="https://www.cnil.fr" rel="noopener">CNIL</a>.</p>`);
legal('cgu', 'Conditions générales d’utilisation', `Conditions d’utilisation de l’application ${NOM}.`, `<h2>1. Objet</h2><p>${NOM} est un annuaire gratuit : il indique quel numéro appeler selon la situation et rappelle quelques premiers gestes. L’utiliser vaut acceptation de ces conditions.</p>
<h2>2. En cas d’urgence</h2><p>L’application ne remplace ni les secours, ni un médecin, ni un avocat. En cas de danger, appelez le <a href="tel:15">15</a>, le <a href="tel:17">17</a>, le <a href="tel:18">18</a> ou le <a href="tel:112">112</a>. Suivez toujours les consignes de la personne qui vous répond, même si elles diffèrent de celles de l’application.</p>
<h2>3. Exactitude</h2><p>Les numéros sont contrôlés à la date indiquée sur chaque fiche. Un numéro, un horaire ou un prix peut changer entre deux contrôles. Si vous voyez une erreur, écrivez à ${contactL}.</p>
<h2>4. Prix</h2><p>L’application est gratuite. Les appels sont facturés par votre opérateur selon le numéro ; le prix de l’appel, quand il est connu, est indiqué sur la fiche.</p>
<h2>5. Publicité</h2><p>L’application n’affiche aucune publicité de tiers. Une fenêtre présente au plus une fois par jour l’activité de conseil immobilier de l’éditrice (Agent Estimation). Elle se ferme d’un geste et n’apparaît jamais sur les fiches de danger, de violences, d’écoute ou de gaz.</p>
<h2>6. Disponibilité et droit applicable</h2><p>L’application est fournie en l’état. L’éditrice peut la modifier, la suspendre ou l’arrêter. Ces conditions sont soumises au droit français.</p>`);

/* Présentation */
const FAQ = [['C’est gratuit ?', 'Oui, sans compte et sans abonnement. Seuls certains numéros sont payants, comme l’opposition carte bancaire. Le prix de l’appel est écrit sous le bouton.'],
['Est-ce que ça marche sans internet ?', 'Oui, après une première ouverture. Pour appeler, il faut quand même du réseau téléphonique.'],
['Et si on ne sait pas bien lire ?', 'Touchez « Écouter » : l’appli lit la page à voix haute et allume chaque case au moment où elle en parle. Il suffit de toucher la bonne. Chaque situation a aussi son dessin et sa couleur.'],
['D’où viennent les numéros ?', 'De sources publiques et des organismes eux-mêmes dans la plupart des cas. La source et la date de contrôle sont en bas de chaque fiche.'],
['Et si quelqu’un regarde mon téléphone ?', 'Sur les fiches de violences, « Quitter vite » affiche une liste de courses. Rien n’est compté sur ces fiches. L’appel, lui, reste dans le journal du téléphone : pensez à l’effacer.'],
['Comment l’avoir sur mon écran d’accueil ?', 'Sur iPhone, ouvrez l’appli dans Safari, touchez Partager puis « Sur l’écran d’accueil ». Sur Android, ouvrez le menu du navigateur puis « Ajouter à l’écran d’accueil ».']];
for (const f of FAQ) f[0] = f[0].replace(' ?', '\u00a0?');
const DP = 'Le bon numéro à appeler selon la situation, avec le prix de l’appel, les horaires et les premiers gestes. Urgences, violences, gaz, carte volée, arnaques, animaux. Gratuit.';
const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: NOM, url: SITE, applicationCategory: 'UtilitiesApplication', operatingSystem: 'iOS, Android, navigateur web', inLanguage: 'fr', description: DP, image: `${SITE}og-image.png`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
ecrit('presentation/index.html', tete({ t: 'Quel numéro appeler ? L’appli gratuite Qui j’appelle ?', d: DP, u: 'presentation/', p: '../', extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n<link rel="stylesheet" href="pres.css?v=${V}">\n` }) + `<body class="page pres">${nav('../')}
<main>
<section class="une"><div class="l"><div><h1>Vous dites ce qui se passe, l’appli dit qui appeler.</h1><p>Odeur de gaz, carte volée, conjoint violent, chien perdu : le bon numéro à appeler et ce qu’il faut faire en attendant. L’appli dit aussi si l’appel est gratuit ou payant.</p><a class="bt grand" href="../" target="_blank" rel="noopener">Ouvrir l’appli</a><p class="petit">Gratuite, sans compte, sans rien télécharger.</p></div><img class="tel" src="../img/accueil.webp?v=${V}b" width="780" height="1500" alt="Accueil de l’appli : numéros d’urgence en haut, puis des cases de couleur"></div></section>
<section class="cases"><div class="l"><h2>${QJA.fiches.length} situations, ${QJA.cats.length} couleurs</h2><nav class="cats">${QJA.cats.map(c => `<a href="../numero/#${c.k}" style="background:${c.c}">${svg(c.ic, 54)}<span>${c.t}</span></a>`).join('')}</nav></div></section>
<section class="gaz"><div class="l duo"><img class="tel" src="../img/gaz.webp?v=${V}b" loading="lazy" width="780" height="1500" alt="Fiche « Ça sent le gaz » : bouton d’appel et trois gestes"><div><h2>Un bouton pour appeler, trois gestes en attendant</h2><p>Pas de recherche dans un site, pas de faux numéro qui coûte cher. Chaque fiche donne la source du numéro et la date du dernier contrôle.</p><p>Une fois ouverte, l’appli s’affiche même sans internet.</p></div></div></section>
<section class="vio"><div class="l duo"><div><h2>Discrète quand il le faut</h2><p>Violences, rejet, mal-être : ces fiches ne sont jamais comptées et ne portent jamais de publicité.</p><p>Sur les fiches de violences, « Quitter vite » remplace l’écran par une liste de courses.</p></div><img class="tel" src="../img/violences.webp?v=${V}b" loading="lazy" width="780" height="1500" alt="Rubrique « Violences, mis à la porte » avec le bouton « Quitter vite »"></div></section>
<section><div class="l faq"><h2>Questions fréquentes</h2>${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}<a class="bt grand" href="../" target="_blank" rel="noopener">Ouvrir l’appli</a></div></section>
</main>${pied('../')}
${compteur('../', 'page()')}
${PUB}
</body></html>
`);
ecrit('404.html', tete({ t: `Page introuvable – ${NOM}`, d: 'Cette page n’existe pas.', u: '404.html', p: SITE, ref: '\n<meta name="robots" content="noindex">' }) + `<body><aside id="urg" aria-label="Numéros d’urgence">${urgences()}</aside><main class="texte"><h1>Cette page n’existe pas.</h1><p>Les numéros, eux, sont toujours là.</p><p><a class="bt" href="${SITE}">Ouvrir l’appli</a></p></main></body></html>\n`);

/* Moteurs de recherche */
const J = QJA.verifie, urls = ['presentation/', '', 'numero/', ...QJA.fiches.map(f => `numero/${f.slug}/`), 'mentions-legales/', 'confidentialite/', 'cgu/'];
ecrit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${J}</lastmod></url>`).join('\n')}\n</urlset>\n`);
ecrit('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
ecrit('llms.txt', `# ${NOM}\n\n> Application web gratuite, en français, qui donne le bon numéro à appeler en France selon la situation, avec le prix de l’appel, les horaires et les premiers gestes. Numéros contrôlés le ${date(J)}.\n\n## Urgences\n\n- 15 : Samu\n- 17 : police, gendarmerie\n- 18 : pompiers\n- 112 : toutes les urgences, en Europe\n- 114 : par SMS, si on ne peut pas parler ou entendre\n\n${QJA.cats.map(c => `## ${c.t}\n\n${QJA.fiches.filter(f => f.c === c.k).map(f => `- [${f.t}](${SITE}numero/${f.slug}/)${f.par || f.mine ? '' : ` : ${f.who}, ${f.ops ? f.ops.map(o => o.join(' ')).join(', ') : f.num}`}`).join('\n')}`).join('\n\n')}\n\nContact : ${MAIL}\n`);
ecrit('.nojekyll', '');
/* Aperçu en un seul fichier, pour montrer l'appli avant la mise en ligne (non envoyé sur GitHub) */
const police = `data:font/woff2;base64,${fs.readFileSync(path.join(R, 'fonts/archivo.woff2')).toString('base64')}`;
ecrit('apercu/index.html', lit('index.html').replace(/<!--PUB-->[\s\S]*<!--\/PUB-->\n/, '').replace(/<link rel="(canonical|manifest|icon|apple-touch-icon|preload)"[^>]*>\n/g, '').replace(/<meta (property="og|name="twitter)[^>]*>\n/g, '').replace(', viewport-fit=cover', '').replace(',viewport-fit=cover', '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${lit('style.css').replace('fonts/archivo.woff2', police)}\n.pied{display:none}</style>`)
  .replace(/<script src="([a-z]+\.js)[^>]*><\/script>\n/g, (m, f) => /config|compte/.test(f) ? '' : `<script>\n${lit(f).replace(/href="(presentation|numero|mentions-legales|confidentialite|cgu)\//g, `href="${SITE}$1/`)}</script>\n`));
console.log('version', V, urls.length, 'adresses');
