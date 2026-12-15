/* DASH México · interacciones premium */
(function () {
  var d = document, root = d.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Navegación: estado al hacer scroll + menú móvil */
  var nav = d.querySelector('.nav');
  var burger = d.querySelector('.burger');
  var sheet = d.querySelector('.sheet');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', scrollY > 30);
    var bg = d.querySelector('.hero-bg');
    if (bg && !reduce && scrollY < innerHeight * 1.2) bg.style.transform = 'translate3d(0,' + scrollY * 0.18 + 'px,0)';
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (burger && sheet) {
    function toggle(open) {
      burger.classList.toggle('open', open); sheet.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open); d.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function () { toggle(!sheet.classList.contains('open')); });
    sheet.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { toggle(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  }

  /* Titulares divididos por palabra */
  d.querySelectorAll('[data-split]').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'); w.className = 'w';
            var s = d.createElement('span'); s.textContent = t; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
  });

  /* Reveal al entrar en pantalla */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  d.querySelectorAll('.rv,[data-split]').forEach(function (el) { io.observe(el); });

  /* Foco de luz en tarjetas de vidrio + tilt suave */
  d.querySelectorAll('.glass').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* Luz que sigue al cursor */
  var glow = d.querySelector('.cursor-glow');
  if (glow && !reduce) {
    var gx = 0, gy = 0, tx = 0, ty = 0, on = false;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; if (!on) { on = true; glow.style.opacity = 1; gx = tx; gy = ty; } });
    (function loop() { gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08; glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)'; requestAnimationFrame(loop); })();
  }

  /* Botones magnéticos */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    d.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* Contadores */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, end = +el.dataset.count, t0 = performance.now();
      (function step(t) {
        var p = Math.min((t - t0) / 1800, 1), v = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(end * v); if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  d.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });

  /* Manifiesto: palabras que se encienden con el scroll */
  var mf = d.querySelector('.manifesto');
  if (mf) {
    var words = mf.textContent.trim().split(/\s+/);
    mf.innerHTML = words.map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
    var spans = mf.querySelectorAll('span');
    function mfScroll() {
      var r = mf.getBoundingClientRect(), vh = innerHeight;
      var p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.3), 0), 1);
      var n = Math.round(p * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle('on', i < n); });
    }
    addEventListener('scroll', mfScroll, { passive: true }); mfScroll();
  }

  /* Ejes de intervención (pestañas) */
  var btns = d.querySelectorAll('.eje-btn'), panes = d.querySelectorAll('.pane');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); });
      panes.forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); b.setAttribute('aria-selected', 'true');
      d.getElementById(b.dataset.pane).classList.add('active');
    });
  });

  /* Filtros de proyectos */
  var chips = d.querySelectorAll('.f-chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('active'); }); c.classList.add('active');
      var f = c.dataset.f;
      d.querySelectorAll('.proy').forEach(function (p) { p.classList.toggle('hide', f !== 'all' && p.dataset.tag !== f); });
    });
  });

  /* Formularios (Formspree, sin salir de la página) */
  d.querySelectorAll('form[data-ajax]').forEach(function (form) {
    var st = form.querySelector('.status'), btn = form.querySelector('button[type=submit]');
    var label = btn.querySelector('.lbl');
    function say(msg, ok) { st.style.display = 'block'; st.style.color = ok ? 'var(--teal)' : '#ff8a80'; st.textContent = msg; }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); label.textContent = 'Enviando…'; btn.style.opacity = '.7'; st.style.display = 'none';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { if (r.ok) { say('¡Gracias! Tu mensaje ha sido enviado exitosamente.', true); form.reset(); } else say('Hubo un problema al enviar tu mensaje. Intenta de nuevo.', false); })
        .catch(function () { say('Revisa tu conexión a internet.', false); })
        .then(function () { label.textContent = 'Enviar mensaje'; btn.style.opacity = '1'; });
    });
  });
})();
