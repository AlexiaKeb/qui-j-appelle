/* Dessin d'une fiche : utilisé par l'appli et par outils/construire.mjs pour les pages destinées à Google */
globalThis.RENDU = (() => {
  /* espace insécable devant ? ! : ; » pour qu'ils ne passent jamais seuls à la ligne */
  const esc = s => String(s).replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const svg = (n, s, a = '#fff', b = '#14213D') => `<svg width="${s}" height="${s}" viewBox="0 0 256 256" aria-hidden="true"><path d="${IC[n].a}" fill="${a}"/><path d="${IC[n].b}" fill="${b}"/></svg>`;
  const compact = n => n.replace(/\s/g, '');
  const tel = n => `tel:${compact(n)}`, sms = n => `sms:${compact(n)}`;
  /* « appeler le 17 » devient un lien d'appel, « écrire au 114 » un lien SMS */
  const liens = s => esc(s).replace(/((?:\ble|\bau|:) )(\d[\d ]*\d)(?! ans)(?![\dh])/g, (m, p, n) => `${p}<a href="${compact(n) === '114' ? sms(n) : tel(n)}">${n.replace(/ /g, '&nbsp;')}</a>`);
  const bouton = (href, ic, txt, aria, ext) => `<a class="call" href="${href}" data-appel${aria ? ` aria-label="${esc(aria)}"` : ''}${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${svg(ic, 34, '#FFC93C', '#fff')}<span>${txt}</span></a>`;
  const gros = (n, qui) => bouton(tel(n), 'phone', esc(n), `Appeler le ${n}${qui ? `, ${qui}` : ''}`);
  const enedis = d => /^(2A|2B|97.)$/.test(d) ? '' : `09 72 67 50 ${d}`;
  const date = iso => new Date(iso + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const cat = k => QJA.cats.find(c => c.k === k);
  const urgences = () => `<div class="urg"><p><span>Urgence ou danger : touchez pour appeler</span><span>Gratuit</span></p><div>${QJA.urgences.map(([n, l, r, i]) => `<a href="${n === '114' ? sms(n) : tel(n)}" aria-label="${n === '114' ? 'Écrire au' : 'Appeler le'} ${n}, ${l} : ${r}">${svg(i, 28, '#F6CFCF', '#B9141B')}<b>${n}</b><span>${l}</span><small>${r}</small></a>`).join('')}</div></div>`;
  const ligne = (f, href, attr = '') => `<a class="row" href="${href}"${attr}><i style="background:${cat(f.c).c}">${svg(f.ic, 42)}</i><span>${esc(f.t)}</span></a>`;
  const hero = f => `<div class="pic">${svg(f.ic, 108)}</div><h1>${esc(f.t)}</h1>`;
  /* contact = le haut de la carte (qui, bouton) quand il dépend du département ou des numéros enregistrés */
  const corps = (f, contact) => {
    const b = contact || `<p class="who">${esc(f.who)}</p>` + (f.ops ? `<div class="ops">${f.ops.map(([l, n]) => `<a class="call" href="${tel(n)}" data-appel aria-label="Appeler ${l} au ${n}"><small>${l}</small><span>${n}</span></a>`).join('')}</div>`
      : f.url ? bouton(f.url, 'globe', esc(f.num), `${f.btn} ${f.num}`, 1)
      : f.type === 'sms' ? bouton(sms(f.num), 'chat-circle-text', esc(f.num), f.id === 18 ? 'Écrire au 33700' : 'Envoyer un SMS au 114')
      : gros(f.num, f.who) + (f.sms ? `<a class="second" href="${sms(f.num)}">Envoyer un SMS</a>` : ''));
    return `<div class="fiche"><div class="carte">${b}<p class="meta">${esc(f.meta)}</p>${f.alt ? `<p class="alt">${liens(f.alt)}</p>` : ''}</div>
<h2 class="sr">Les premiers gestes</h2><ol class="gestes">${f.steps.map(([i, t]) => `<li><i style="background:${cat(f.c).c}">${svg(i, 42)}</i><span>${liens(t)}</span></li>`).join('')}</ol>
<p class="meta fin">${f.src ? `Numéro contrôlé le ${date(QJA.verifie)}. Source : <a href="${esc(f.src[1])}" target="_blank" rel="noopener noreferrer">${esc(f.src[0])}</a>` : 'Il n’existe pas de numéro national pour l’eau.'}</p></div>`;
  };
  return { esc, svg, tel, sms, gros, enedis, date, cat, urgences, ligne, hero, corps, liens };
})();
