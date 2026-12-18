/* Woodem s.r.o. – site behaviour. Plain JS, no dependencies. */
(function () {
  'use strict';
  var doc = document;
  var lang = (doc.documentElement.lang || 'sk').slice(0, 2);
  var CFG = window.WOODEM_CONFIG || { endpoint: null, maxPhotos: 5, maxPhotoMB: 8, maxCvMB: 5 };

  var T = {
    sk: {
      menu: 'Menu', close: 'Zavrieť',
      req: 'Toto pole je povinné.',
      contact: 'Uveďte telefón alebo e-mail, aby sme sa vám mohli ozvať.',
      email: 'Skontrolujte e-mailovú adresu.',
      phone: 'Skontrolujte telefónne číslo.',
      tooMany: 'Môžete priložiť najviac {n} fotiek.',
      tooBig: 'Súbor {f} je väčší ako {n} MB.',
      badType: 'Súbor {f} nemá povolený formát.',
      fix: 'Prosím, opravte označené polia.',
      sending: 'Odosielam…',
      okDopyt: 'Ďakujeme za váš dopyt. Ozveme sa vám čo najskôr.',
      okPraca: 'Ďakujeme za vašu žiadosť. Ozveme sa vám.',
      fail: 'Odoslanie sa nepodarilo. Vaše údaje zostali vo formulári – skúste to znova alebo nám zavolajte na +421 949 653 776.',
      spam: 'Odoslanie bolo zablokované. Skúste to prosím o chvíľu znova alebo nám zavolajte.',
      preview: 'Toto je náhľad webu – formulár zatiaľ nie je pripojený a nič sa neodoslalo. Zavolajte nám prosím na +421 949 653 776.',
      chk0: ['Zatiaľ nič nezaškrtnuté', 'Vyberte, čo platí pre vašu strechu.'],
      chk1: ['Zatiaľ bez väčších príznakov', 'Strechu sledujte a raz za čas ju nechajte skontrolovať, najmä po zime.'],
      chk2: ['Oplatí sa obhliadka', 'Menšie problémy sa časom zväčšujú. Včasná oprava býva jednoduchšia ako veľká rekonštrukcia.'],
      chk3: ['Odporúčame obhliadku čoskoro', 'Ozvite sa nám. Pozrieme sa na krov aj krytinu a navrhneme riešenie.'],
      files: '{n} súbor(y)'
    },
    de: {
      menu: 'Menü', close: 'Schließen',
      req: 'Dieses Feld ist erforderlich.',
      contact: 'Bitte geben Sie Telefon oder E-Mail an, damit wir uns melden können.',
      email: 'Bitte prüfen Sie die E-Mail-Adresse.',
      phone: 'Bitte prüfen Sie die Telefonnummer.',
      tooMany: 'Sie können höchstens {n} Fotos anhängen.',
      tooBig: 'Die Datei {f} ist größer als {n} MB.',
      badType: 'Die Datei {f} hat kein erlaubtes Format.',
      fix: 'Bitte korrigieren Sie die markierten Felder.',
      sending: 'Wird gesendet…',
      okDopyt: 'Vielen Dank für Ihre Anfrage. Wir melden uns so bald wie möglich.',
      okPraca: 'Vielen Dank für Ihre Bewerbung. Wir melden uns bei Ihnen.',
      fail: 'Das Senden hat nicht geklappt. Ihre Angaben sind noch im Formular – bitte erneut versuchen oder anrufen: +421 949 653 776.',
      spam: 'Das Senden wurde blockiert. Bitte versuchen Sie es gleich noch einmal oder rufen Sie uns an.',
      preview: 'Dies ist eine Vorschau der Website – das Formular ist noch nicht angeschlossen, es wurde nichts gesendet. Bitte rufen Sie an: +421 949 653 776.',
      chk0: ['Noch nichts angekreuzt', 'Wählen Sie aus, was auf Ihr Dach zutrifft.'],
      chk1: ['Keine größeren Anzeichen', 'Behalten Sie das Dach im Blick und lassen Sie es ab und zu prüfen, besonders nach dem Winter.'],
      chk2: ['Eine Besichtigung lohnt sich', 'Kleine Probleme werden mit der Zeit größer. Eine rechtzeitige Reparatur ist meist einfacher als eine große Sanierung.'],
      chk3: ['Besichtigung bald empfohlen', 'Melden Sie sich bei uns. Wir prüfen Dachstuhl und Eindeckung und schlagen eine Lösung vor.'],
      files: '{n} Datei(en)'
    }
  }[lang] || {};
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* Mobile menu */
  var mb = $('.menu-btn'), mn = $('#mnav');
  if (mb && mn) {
    mb.addEventListener('click', function () {
      var open = mb.getAttribute('aria-expanded') === 'true';
      mb.setAttribute('aria-expanded', String(!open));
      mn.classList.toggle('open', !open);
      if (!open) { var a = $('a', mn); if (a) a.focus(); }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mn.classList.contains('open')) {
        mn.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.focus();
      }
    });
  }

  /* Gallery filter + lightbox */
  $$('[data-gallery]').forEach(function (g) {
    var chips = $$('[data-filter]', g.parentNode);
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        $$('figure', g).forEach(function (fig) {
          fig.hidden = !(f === 'all' || (' ' + fig.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') > -1);
        });
      });
    });
  });
  var lb = $('#lb');
  if (lb && typeof lb.showModal === 'function') {
    var cur = [], idx = 0, lbImg = $('img', lb), lbCap = $('figcaption', lb);
    function show(i) {
      idx = (i + cur.length) % cur.length;
      var b = cur[idx], im = $('img', b);
      lbImg.src = b.getAttribute('data-full'); lbImg.alt = im.alt;
      lbCap.textContent = b.getAttribute('data-cap') || im.alt;
    }
    $$('[data-full]').forEach(function (b) {
      b.addEventListener('click', function () {
        var scope = b.closest('[data-gallery]') || doc;
        cur = $$('[data-full]', scope).filter(function (x) { return !x.closest('figure').hidden; });
        show(cur.indexOf(b)); lb.showModal();
      });
    });
    $('.x', lb).addEventListener('click', function () { lb.close(); });
    $('.pv', lb).addEventListener('click', function () { show(idx - 1); });
    $('.nx', lb).addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  /* Before / after */
  $$('.ba').forEach(function (ba) {
    var r = $('input', ba);
    if (r) r.addEventListener('input', function () { ba.style.setProperty('--p', r.value + '%'); });
  });

  /* Roof chooser */
  var rd = $('#roofdata');
  if (rd) {
    var roofs = JSON.parse(rd.textContent), tabs = $('#rooftabs'), box = $('#roofbox');
    roofs.forEach(function (r, i) {
      var b = doc.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'rt' + i;
      b.setAttribute('aria-controls', 'roofbox'); b.textContent = r.n;
      tabs.appendChild(b);
    });
    function pick(i) {
      var r = roofs[i];
      $$('button', tabs).forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      box.setAttribute('aria-labelledby', 'rt' + i);
      var im = $('img', box);
      im.srcset = r.img640 + ' 640w, ' + r.img + ' ' + r.w + 'w'; im.src = r.img; im.alt = r.alt;
      $('.tag', box).textContent = r.tag;
      $('h3', box).textContent = r.n;
      $('.d', box).textContent = r.d;
      $('.p', box).textContent = r.plus;
      $('.v', box).textContent = r.vhod;
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) pick(+b.id.slice(2)); });
    tabs.addEventListener('keydown', function (e) {
      var cur = $$('button', tabs).findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; });
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + roofs.length) % roofs.length;
        pick(n); $('#rt' + n).focus(); e.preventDefault();
      }
    });
    pick(0);
  }

  /* Roof check */
  var ck = $('#check');
  if (ck) {
    var upd = function () {
      var v = $$('input:checked', ck).reduce(function (a, e) { return a + (+e.value); }, 0);
      $('#chkbar').style.width = Math.min(100, Math.round(v / 7 * 100)) + '%';
      var r = v === 0 ? T.chk0 : v <= 2 ? T.chk1 : v <= 4 ? T.chk2 : T.chk3;
      $('#chkv').textContent = r[0]; $('#chka').textContent = r[1];
    };
    ck.addEventListener('change', upd);
  }

  /* Forms */
  function setErr(f, name, msg) {
    var el = f.elements[name]; if (!el) return;
    var node = el.length && !el.tagName ? el[0] : el;
    var box = doc.getElementById('er-' + (node.id || name));
    if (node.setAttribute) node.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (box) box.textContent = msg || '';
  }
  function clearErr(f) {
    $$('[aria-invalid]', f).forEach(function (e) { e.setAttribute('aria-invalid', 'false'); });
    $$('.er', f).forEach(function (e) { e.textContent = ''; });
  }
  function val(f, n) { var e = f.elements[n]; return e ? String(e.value || '').trim() : ''; }

  function checkFiles(input, maxN, maxMB, types) {
    if (!input || !input.files) return '';
    var fs = input.files;
    if (fs.length > maxN) return fmt(T.tooMany, { n: maxN });
    for (var i = 0; i < fs.length; i++) {
      var name = fs[i].name, ext = name.split('.').pop().toLowerCase();
      if (types.indexOf(ext) < 0) return fmt(T.badType, { f: name });
      if (fs[i].size > maxMB * 1048576) return fmt(T.tooBig, { f: name, n: maxMB });
    }
    return '';
  }

  $$('form[data-form]').forEach(function (f) {
    var kind = f.getAttribute('data-form');
    var msg = $('.fmsg', f), btn = $('button[type=submit]', f), btnTxt = btn ? btn.textContent : '';
    var started = $('input[name=_t]', f); if (started) started.value = String(Date.now());

    // Conditional sections (asbestos details, project fields)
    var sv = f.elements.sluzba, tema = f.elements.tema, asb = $('#asbest-box', f), proj = $('#proj-box', f), obecReq = $('#obec-req', f);
    function cond() {
      if (asb && sv) asb.hidden = sv.value !== 'azbest';
      var isProj = tema && tema.value === 'projekt';
      if (proj && tema) proj.hidden = !isProj;
      if (asb && !isProj) asb.hidden = true;
      if (obecReq) obecReq.hidden = !isProj;
    }
    if (sv) sv.addEventListener('change', cond);
    if (tema) tema.addEventListener('change', cond);
    // Preselect from URL (?tema=azbest)
    try {
      var q = new URLSearchParams(location.search).get('tema');
      if (q && sv && kind === 'dopyt') {
        if ($('option[value="' + q + '"]', sv)) { sv.value = q; if (tema) tema.value = 'projekt'; }
      }
    } catch (e) { /* ignore */ }
    cond();

    // File list preview
    $$('input[type=file]', f).forEach(function (inp) {
      inp.addEventListener('change', function () {
        var ul = doc.getElementById('fl-' + inp.id); if (!ul) return;
        ul.innerHTML = '';
        Array.prototype.forEach.call(inp.files, function (x) {
          var li = doc.createElement('li'); li.textContent = x.name + ' (' + (x.size / 1048576).toFixed(1) + ' MB)'; ul.appendChild(li);
        });
        var e = kind === 'dopyt' ? checkFiles(inp, CFG.maxPhotos, CFG.maxPhotoMB, ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'])
          : checkFiles(inp, 1, CFG.maxCvMB, ['pdf']);
        setErr(f, inp.name, e);
      });
    });

    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      clearErr(f);
      msg.className = 'fmsg'; msg.textContent = '';
      var bad = false;
      $$('[required]', f).forEach(function (el) {
        if (el.closest('[hidden]')) return;
        if (!String(el.value || '').trim()) { setErr(f, el.name, T.req); bad = true; }
      });
      if (kind === 'dopyt' && tema && tema.value === 'projekt' && !val(f, 'obec')) { setErr(f, 'obec', T.req); bad = true; }
      var tel = val(f, 'telefon'), em = val(f, 'email');
      if (!tel && !em) { setErr(f, 'telefon', T.contact); bad = true; }
      if (kind === 'dopyt' && tema && tema.value === 'callback' && !tel) { setErr(f, 'telefon', T.phone); bad = true; }
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { setErr(f, 'email', T.email); bad = true; }
      if (tel && !/^[+0-9 ()\/-]{6,24}$/.test(tel)) { setErr(f, 'telefon', T.phone); bad = true; }
      var fi = f.elements[kind === 'dopyt' ? 'fotky[]' : 'cv'];
      if (fi) {
        var fe = kind === 'dopyt' ? checkFiles(fi, CFG.maxPhotos, CFG.maxPhotoMB, ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'])
          : checkFiles(fi, 1, CFG.maxCvMB, ['pdf']);
        if (fe) { setErr(f, fi.name, fe); bad = true; }
      }
      if (bad) {
        msg.className = 'fmsg err'; msg.textContent = T.fix;
        var first = $('[aria-invalid=true]', f); if (first) first.focus();
        return;
      }
      if (!CFG.endpoint) { msg.className = 'fmsg info'; msg.textContent = T.preview; return; }

      var fd = new FormData(f);
      fd.append('_form', kind); fd.append('_lang', lang);
      btn.disabled = true; btn.textContent = T.sending;
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
      fetch(CFG.endpoint, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'server' }; }); })
        .then(function (res) {
          if (res && res.ok) {
            msg.className = 'fmsg ok'; msg.textContent = kind === 'praca' ? T.okPraca : T.okDopyt;
            f.reset(); $$('.files', f).forEach(function (u) { u.innerHTML = ''; }); cond();
            if (started) started.value = String(Date.now());
            msg.setAttribute('tabindex', '-1'); msg.focus();
          } else {
            if (res && res.fields) Object.keys(res.fields).forEach(function (k) {
              var code = res.fields[k], lim = k === 'cv' ? CFG.maxCvMB : CFG.maxPhotoMB;
              setErr(f, k, T[code] ? fmt(T[code], { n: code === 'tooMany' ? CFG.maxPhotos : lim, f: '' }) : T.req);
            });
            msg.className = 'fmsg err'; msg.textContent = res && res.error === 'spam' ? T.spam : (res && res.fields ? T.fix : T.fail);
          }
        })
        .catch(function () { msg.className = 'fmsg err'; msg.textContent = T.fail; })
        .then(function () { clearTimeout(to); btn.disabled = false; btn.textContent = btnTxt; });
    });
  });
})();
