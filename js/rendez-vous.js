/* ══════════════════════════════════════════════════════
   RENDEZ-VOUS.JS : réserver un appel (page /rendez-vous)

   Les créneaux viennent de l'application « rdv » (dossier ../rdv,
   https://rdv.arphandrame.fr), reliée à Google Agenda. Elle ne renvoie
   que « libre » ou « pris », jamais le contenu de l'agenda.

   La demande enregistrée est en attente : Arphan la confirme dans sa
   mini app. La page garde un jeton (drame.rdv) pour montrer l'état de
   la demande quand le visiteur revient, jusqu'à l'heure de l'appel, et
   lui permettre de l'annuler. Le jeton est créé AVANT l'envoi : si la
   réponse se perd, renvoyer la demande ne réserve pas deux fois.

   Si l'application ne répond pas : le numéro de téléphone, jamais un
   créneau peut-être faux.
   ══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.getElementById('rdv');
  if (!root) return;

  var API = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:5190' : 'https://rdv.arphandrame.fr') + '/api/public';
  var KEY = 'drame.rdv';
  var $ = function (name) { return root.querySelector('[data-rdv-' + name + ']'); };
  var form = $('form');
  var submit = form.querySelector('[type="submit"]');
  var submitLabel = submit.innerHTML;
  var days = [];
  var day = null;       // date affichée, « 2026-12-15 »
  var slot = null;      // créneau choisi { debut, heure }
  var loadedAt = 0;
  var sending = false;
  var token = null;     // jeton de l'envoi en cours, gardé tant que la réponse n'est pas sûre
  var current = null;   // demande affichée { jeton, debut }

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
  }

  // ── Textes ────────────────────────────────────────────
  var noon = function (date) { return new Date(date + 'T12:00:00Z'); };
  var fmt = function (options) {
    options.timeZone = 'UTC';
    var f = new Intl.DateTimeFormat('fr-FR', options);
    return function (date) { return f.format(noon(date)); };
  };
  var shortDay = fmt({ weekday: 'short' });
  var longDay = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
  var hour = function (h) { var p = h.split(':'); return Number(p[0]) + ' h' + (p[1] === '00' ? '' : ' ' + p[1]); };
  var whenFmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function when(ms) {
    var p = {};
    whenFmt.formatToParts(ms).forEach(function (x) { p[x.type] = x.value; });
    return p.weekday + ' ' + p.day + ' ' + p.month + ' à ' + hour(p.hour + ':' + p.minute);
  }

  // ── Application ───────────────────────────────────────
  function call(path, data) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 15000);
    return fetch(API + path, data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctrl.signal }
      : { signal: ctrl.signal }
    ).then(function (r) {
      return r.json().then(function (d) {
        if (r.ok) return d;
        var e = d.error || {};
        var detail = Array.isArray(e.details) && e.details[0] ? e.details[0] : null;
        var err = new Error((detail && detail.message) || e.message || '');
        err.status = r.status;
        err.code = e.code;
        err.field = detail && detail.path;
        throw err;
      });
    }).finally(function () { clearTimeout(timer); });
  }

  // ── Suivi de la demande dans le navigateur ────────────
  function saved() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.jeton && s.debut > Date.now()) return s;
      localStorage.removeItem(KEY);
    } catch (e) { /* stockage refusé : pas de suivi */ }
    return null;
  }
  function save(s) {
    try {
      if (s) localStorage.setItem(KEY, JSON.stringify(s));
      else localStorage.removeItem(KEY);
    } catch (e) { /* stockage refusé : pas de suivi */ }
  }

  // ── Affichage ─────────────────────────────────────────
  function show(name) {
    ['wait', 'off', 'form', 'done'].forEach(function (n) { (n === 'form' ? form : $(n)).hidden = n !== name; });
  }
  function status(text) {
    $('status').textContent = text || '';
    $('status').className = 'form-status' + (text ? ' is-error' : '');
    if (text) $('status').scrollIntoView({ block: 'start' });
  }
  function off(text) {
    $('off-text').textContent = text;
    show('off');
  }
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function radio(name, value, cls, label, checked, disabled) {
    var l = el('label', cls);
    var i = el('input');
    i.type = 'radio'; i.name = name; i.value = value; i.checked = checked; i.disabled = disabled;
    l.appendChild(i);
    l.appendChild(label);
    return l;
  }
  var free = function (d) { return d.creneaux.filter(function (c) { return c.libre; }).length; };

  function renderDays() {
    var strip = $('days');
    strip.textContent = '';
    days.forEach(function (d) {
      var n = free(d);
      var label = el('span', 'rdv__day-in');
      label.appendChild(el('span', 'rdv__day-w', shortDay(d.date).replace('.', '')));
      label.appendChild(el('span', 'rdv__day-n', String(noon(d.date).getUTCDate())));
      label.appendChild(el('span', 'sr-only', n ? ', ' + n + (n > 1 ? ' créneaux libres' : ' créneau libre') : d.creneaux.length ? ', complet' : ', fermé'));
      strip.appendChild(radio('jour', d.date, 'rdv__day', label, d.date === day, !n));
    });
  }

  function renderHours() {
    var box = $('hours');
    box.textContent = '';
    var d = days.filter(function (x) { return x.date === day; })[0];
    if (!d) return;
    box.appendChild(el('p', 'rdv__date', longDay(d.date)));
    [['Matin', function (h) { return h < '12:00'; }], ['Après-midi', function (h) { return h >= '12:00' && h < '18:00'; }], ['Soir', function (h) { return h >= '18:00'; }]].forEach(function (part) {
      var list = d.creneaux.filter(function (c) { return part[1](c.heure); });
      if (!list.length) return;
      box.appendChild(el('p', 'rdv__part', part[0]));
      var grid = el('div', 'rdv__grid');
      list.forEach(function (c) {
        var label = el('span', 'rdv__slot-in');
        label.appendChild(el('span', 'rdv__slot-h', c.heure));
        if (!c.libre) label.appendChild(el('span', 'rdv__slot-x', 'Pris'));
        grid.appendChild(radio('creneau', String(c.debut), 'rdv__slot', label, !!slot && slot.debut === c.debut, !c.libre));
      });
      box.appendChild(grid);
    });
  }

  function renderPick() {
    $('who').hidden = !slot;
    if (slot) $('pick').textContent = 'Je vous appelle ' + when(slot.debut) + '.';
  }

  // Garde le jour et l'heure choisis s'ils sont encore libres.
  function apply(data) {
    days = data.jours;
    loadedAt = Date.now();
    var still = slot && days.some(function (d) { return d.creneaux.some(function (c) { return c.libre && c.debut === slot.debut; }); });
    var lost = slot && !still;
    if (!still) slot = null;
    var open = days.filter(free);
    if (!days.some(function (d) { return d.creneaux.length; })) return off('Aucun créneau n’est ouvert dans les 7 prochains jours. Appelez-moi directement.');
    if (!open.length) return off('Tous les créneaux des 7 prochains jours sont pris. Appelez-moi, on trouvera un moment.');
    if (!open.some(function (d) { return d.date === day; })) day = open[0].date;
    renderDays(); renderHours(); renderPick();
    show('form');
    return lost;
  }

  function load() {
    return call('/creneaux').then(apply);
  }
  function start() {
    show('wait');
    status('');
    var s = saved();
    if (s) return resume(s);
    load().catch(function () { off('La réservation en ligne est momentanément indisponible. Appelez-moi directement.'); });
  }

  var DONE = {
    attente: ['Demande envoyée', 'Je vérifie et je vous confirme ce rendez-vous par SMS ou par téléphone.'],
    confirme: ['Rendez-vous confirmé', 'C’est noté dans mon agenda. Je vous appelle à l’heure convenue.'],
    refuse: ['Créneau indisponible', 'Je ne peux finalement pas vous appeler à ce moment-là. Choisissez un autre créneau.'],
    annule: ['Rendez-vous annulé', 'Ce rendez-vous n’aura pas lieu. Vous pouvez choisir un autre créneau.'],
    desiste: ['Rendez-vous annulé', 'C’est bien annulé. Vous pouvez choisir un autre créneau.'],
    expire: ['Demande expirée', 'Je n’ai pas pu confirmer à temps. Choisissez un autre créneau ou appelez-moi.'],
  };
  function done(statut, debut, focus) {
    var active = statut === 'attente' || statut === 'confirme';
    $('again').hidden = active;
    $('cancel').hidden = !active;
    $('go').hidden = false;
    $('sure').hidden = true;
    $('done-err').textContent = '';
    var t = DONE[statut] || DONE.attente;
    var box = $('done');
    box.className = 'rdv__done rdv__done--' + statut;
    $('done-t').textContent = t[0];
    $('done-when').textContent = when(debut);
    $('done-text').textContent = t[1];
    show('done');
    if (focus) {
      box.focus({ preventScroll: true });
      root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  function follow(s) {
    return call('/demandes/' + encodeURIComponent(s.jeton)).then(function (r) {
      // Annulée par le visiteur lui-même : rien à lui rappeler à sa prochaine visite.
      current = r.statut !== 'desiste' && r.debut > Date.now() ? { jeton: s.jeton, debut: r.debut } : null;
      save(current);
      done(r.statut, r.debut);
    });
  }

  function resume(s) {
    follow(s).catch(function (err) {
      // Jamais enregistrée, ou effacée : on repart de zéro. Panne : on ne promet rien.
      if (err.status === 404) { save(null); start(); }
      else off('Impossible de vérifier votre demande pour le moment. Réessayez dans un instant, ou appelez-moi.');
    });
  }

  // ── Gestes ────────────────────────────────────────────
  form.addEventListener('change', function (e) {
    if (e.target.name === 'jour') {
      day = e.target.value;
      slot = null;
      status('');
      renderHours(); renderPick();
    }
    if (e.target.name === 'creneau') {
      var v = Number(e.target.value);
      slot = { debut: v };
      status('');
      renderPick();
      // Sur téléphone, les deux champs sont sous l'écran : on les amène.
      // Pas au clavier : chaque flèche change l'heure, la page sauterait.
      var who = $('who');
      if (!e.target.matches(':focus-visible') && who.getBoundingClientRect().bottom > innerHeight)
        who.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  });

  var started = false;
  form.addEventListener('input', function (e) {
    if (started || (e.target.name !== 'nom' && e.target.name !== 'telephone')) return;
    started = true;
    doc.dispatchEvent(new CustomEvent('lead:start', { detail: { type: 'rendez-vous' } }));
  });

  function fail(field, text) {
    status(text);
    var input = form.elements[field];
    if (input && input.focus) { input.setAttribute('aria-invalid', 'true'); input.focus({ preventScroll: true }); }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var nom = form.elements.nom;
    var tel = form.elements.telephone;
    [nom, tel].forEach(function (i) { i.removeAttribute('aria-invalid'); });
    if (!slot) return status('Choisissez d’abord un créneau.');
    if (nom.value.trim().length < 2) return fail('nom', 'Indiquez votre nom.');
    if (tel.value.replace(/\D/g, '').length < 8) return fail('telephone', 'Indiquez un numéro de téléphone complet.');
    sending = true;
    submit.disabled = true;
    submit.textContent = 'Envoi…';
    status('');
    token = token || uuid();
    // Gardé avant l'envoi : si la page est rechargée pendant « Envoi… », elle retrouve la demande.
    save({ jeton: token, debut: slot.debut, envoi: 1 });
    call('/demandes', { jeton: token, debut: slot.debut, nom: nom.value, telephone: tel.value, site: form.elements.site.value || undefined }).then(function (r) {
      current = { jeton: r.jeton, debut: r.debut };
      save(current);
      token = null;
      slot = null;
      form.reset();
      done('attente', r.debut, true);
      doc.dispatchEvent(new CustomEvent('lead:sent', { detail: { type: 'rendez-vous' } }));
      if (window.FX) window.FX.confetti();
    }).catch(function (err) {
      // Refus clair du serveur : rien n'est enregistré.
      if (err.status && err.status < 500) { token = null; save(null); }
      if (err.code === 'pris') {
        var text = err.message;
        return load().then(function () { status(text); }, function () { off(text); });
      }
      if (err.field) return fail(err.field, err.message);
      // Sans réponse, la demande est peut-être partie : on ne promet rien.
      status(err.status && err.status !== 500 && err.message ? err.message : 'La réponse n’est pas arrivée. Vérifiez votre connexion et réessayez, ou appelez-moi.');
    }).then(function () {
      sending = false;
      submit.disabled = false;
      submit.innerHTML = submitLabel;
    });
  });

  $('retry').addEventListener('click', start);
  $('again').addEventListener('click', function () { current = null; save(null); start(); });

  // Annuler sa propre demande, en deux temps.
  var asking = function (on) { $('go').hidden = on; $('sure').hidden = !on; };
  $('cancel').addEventListener('click', function () { asking(true); $('yes').focus(); });
  $('no').addEventListener('click', function () { asking(false); $('cancel').focus(); });
  $('yes').addEventListener('click', function () {
    var yes = $('yes');
    if (!current || yes.disabled) return;
    yes.disabled = true;
    $('done-err').textContent = '';
    call('/demandes/' + encodeURIComponent(current.jeton) + '/annuler', {}).then(function () { return follow(current); }).catch(function (err) {
      $('done-err').textContent = (err.status && err.status < 500 && err.message) || 'L’annulation n’est pas passée. Réessayez, ou appelez-moi.';
    }).then(function () { yes.disabled = false; });
  });

  // Demande affichée : son état est relu au retour sur la page, et chaque minute.
  function refresh() {
    if (doc.hidden || !current || $('done').hidden || !$('sure').hidden) return;
    follow(current).catch(function () { /* l'état connu reste affiché */ });
  }
  setInterval(refresh, 60000);
  // Réservation faite dans un autre onglet : celui-ci la montre, au lieu d'en permettre une seconde sans le dire.
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY || sending) return;
    var s = saved();
    if (s) follow(s).catch(function () { /* pas encore enregistrée */ });
    else if (current) { current = null; start(); }
  });

  // Page laissée ouverte : les créneaux sont relus au retour.
  doc.addEventListener('visibilitychange', function () {
    if (!doc.hidden) refresh();
    if (doc.hidden || sending || form.hidden || Date.now() - loadedAt < 120000) return;
    load().then(function (lost) { if (lost) status('Le créneau choisi n’est plus disponible. Choisissez-en un autre.'); }).catch(function () { /* l'envoi revérifie de toute façon */ });
  });

  start();
})();
