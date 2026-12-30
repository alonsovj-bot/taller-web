/* =========================================================
   Ferdinand Porsche Automotive & Body Shop — interacciones
   Cada función es independiente: si una falla, las demás
   siguen funcionando (ver safeInit al final).
   ========================================================= */

/* ---------- CONFIGURACIÓN: edita aquí los datos del taller ---------- */
const CONFIG = {
  // Número de WhatsApp con código de país (52) y sin espacios. [CONFIRMAR]
  whatsapp: '524433148099',

  // Horario para el aviso "Abierto ahora". [HORARIO DE EJEMPLO, CONFIRMAR]
  // 0 = domingo, 1 = lunes ... 6 = sábado. [abre, cierra] en horas de 24h.
  hours: { 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 14] },
  timeZone: 'America/Mexico_City',

  // Enlaces de Google Maps
  mapsLink: 'https://maps.app.goo.gl/eSh3fxhniojbSpRu6',
  directionsLink: 'https://www.google.com/maps/dir/?api=1&destination=19.6873183,-101.1921079',

  // Enlace para dejar reseña (sale del Perfil de Empresa de Google). [PENDIENTE]
  reviewLink: '#',

  // Segundos entre mensajes del carrusel (debe coincidir con 6s en styles.css .dot__fill)
  carouselSeconds: 6
};

const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const waUrl = (text) => 'https://wa.me/' + CONFIG.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');

/* ---------- 1. Enlaces (WhatsApp, mapas, reseñas, año) ---------- */
function initLinks() {
  document.querySelectorAll('.js-wa').forEach((a) => {
    a.href = waUrl('Hola, me gustaría información sobre sus servicios.');
    a.target = '_blank';
    a.rel = 'noopener';
  });
  const set = (id, url) => { const el = document.getElementById(id); if (el) el.href = url; };
  set('maps-link', CONFIG.mapsLink);
  set('directions-link', CONFIG.directionsLink);
  set('review-link', CONFIG.reviewLink);
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}

/* ---------- 2. Aviso "Abierto ahora / Cerrado" ---------- */
function initStatus() {
  const box = document.getElementById('status');
  if (!box) return;
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: CONFIG.timeZone }));
  const h = CONFIG.hours[now.getDay()];
  const t = now.getHours() + now.getMinutes() / 60;
  const fmt = (x) => (x > 12 ? x - 12 : x) + ':00 ' + (x >= 12 ? 'pm' : 'am');
  const open = h && t >= h[0] && t < h[1];
  box.classList.toggle('is-open', !!open);
  box.querySelector('.status__title').textContent = open ? 'Abierto ahora' : 'Cerrado';
  box.querySelector('.status__text').textContent = open
    ? '· Cerramos a las ' + fmt(h[1])
    : '· Escríbenos por WhatsApp y te respondemos';
}

/* ---------- 3. Encabezado: sombra y barra de progreso al hacer scroll ---------- */
function initHeader() {
  const header = document.querySelector('.site-header');
  const bar = document.querySelector('.progress');
  if (!header) return;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

/* ---------- 4. Carrusel de la portada ---------- */
function initCarousel() {
  const hero = document.getElementById('inicio');
  if (!hero) return;
  const slides = hero.querySelectorAll('.slide');
  const dots = hero.querySelectorAll('.dot');
  let current = 0;

  const go = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => { s.hidden = n !== current; s.classList.toggle('is-active', n === current); });
    dots.forEach((d, n) => {
      d.classList.toggle('is-active', n === current);
      d.setAttribute('aria-current', n === current ? 'true' : 'false');
      // Reinicia la barra de progreso del punto activo
      const fill = d.querySelector('.dot__fill');
      if (fill) { fill.style.animation = 'none'; void fill.offsetWidth; fill.style.animation = ''; }
    });
  };

  hero.querySelector('[data-prev]')?.addEventListener('click', () => go(current - 1));
  hero.querySelector('[data-next]')?.addEventListener('click', () => go(current + 1));
  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.go))));

  // Avance automático: cuando la barra del punto activo termina, pasa al siguiente.
  if (!reduceMotion) {
    dots.forEach((d) => {
      d.querySelector('.dot__fill')?.addEventListener('animationend', () => {
        if (d.classList.contains('is-active')) go(current + 1);
      });
    });
    hero.addEventListener('mouseenter', () => hero.classList.add('is-paused'));
    hero.addEventListener('mouseleave', () => hero.classList.remove('is-paused'));
    hero.addEventListener('focusin', () => hero.classList.add('is-paused'));
    hero.addEventListener('focusout', () => hero.classList.remove('is-paused'));
  }
}

/* ---------- 5. Aparición de secciones al hacer scroll ---------- */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  const steps = document.querySelector('.steps');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    if (steps) steps.classList.add('is-visible');
    return;
  }
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach((el) => io.observe(el));
  if (steps) io.observe(steps);
}

/* ---------- 6. Formulario de cita / cotización ---------- */
function initForm() {
  const form = document.getElementById('booking-form');
  if (!form) return;
  const tabs = form.querySelector('.tabs');
  const tabBtns = form.querySelectorAll('.tabs__btn');
  const daysField = document.getElementById('days-field');
  const daysBox = document.getElementById('days');
  const nameIn = form.elements.nombre;
  const phoneIn = form.elements.telefono;
  const errorEl = document.getElementById('form-error');
  const okEl = document.getElementById('form-ok');
  const submitBtn = document.getElementById('submit-btn');
  const submitLabel = submitBtn.querySelector('.submit__label');
  let tipo = 'cita';
  let selectedDay = null;
  let resetTimer;

  const labelFor = () => (tipo === 'cita' ? 'Agendar por WhatsApp' : 'Cotizar por WhatsApp');

  const clearSent = () => {
    clearTimeout(resetTimer);
    submitBtn.classList.remove('is-sent');
    submitLabel.textContent = labelFor();
    okEl.hidden = true;
  };

  // Cambio entre "Agendar cita" y "Pedir cotización"
  const setTipo = (t) => {
    tipo = t;
    tabs.dataset.active = t;
    tabBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tipo === t ? 'true' : 'false'));
    daysField.hidden = t !== 'cita';
    clearSent();
  };
  tabBtns.forEach((b) => b.addEventListener('click', () => setTipo(b.dataset.tipo)));

  // Próximos 6 días hábiles (sin domingos)
  const names = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const today = new Date();
  const days = [];
  for (let i = 1; days.length < 6 && i < 14; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (d.getDay() !== 0) days.push(d);
  }
  days.forEach((d, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'day ease press';
    b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.dataset.full = names[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()];
    b.innerHTML = '<span class="day__wd">' + names[d.getDay()] + '</span><span class="day__d">' + d.getDate() + '</span><span class="day__m">' + months[d.getMonth()] + '</span>';
    b.addEventListener('click', () => {
      daysBox.querySelectorAll('.day').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      selectedDay = b.dataset.full;
    });
    daysBox.appendChild(b);
  });
  selectedDay = days.length ? daysBox.querySelector('.day').dataset.full : null;

  // Palomita verde cuando el dato está completo
  const digits = (v) => v.replace(/\D/g, '');
  const validate = () => {
    nameIn.closest('.field__wrap').classList.toggle('is-valid', nameIn.value.trim().length > 1);
    phoneIn.closest('.field__wrap').classList.toggle('is-valid', digits(phoneIn.value).length === 10);
  };

  // Teléfono con formato 443 314 8099 mientras se escribe
  phoneIn.addEventListener('input', () => {
    const d = digits(phoneIn.value).slice(0, 10);
    phoneIn.value = [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join(' ');
  });
  form.addEventListener('input', () => { errorEl.hidden = true; clearSent(); validate(); });

  // Enviar: arma el mensaje y abre WhatsApp
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    if (nameIn.value.trim().length < 2 || digits(phoneIn.value).length !== 10) {
      errorEl.hidden = false;
      (nameIn.value.trim().length < 2 ? nameIn : phoneIn).focus();
      return;
    }
    const lines = [
      tipo === 'cita' ? 'Hola, quiero agendar una cita.' : 'Hola, quiero una cotización.',
      'Nombre: ' + nameIn.value.trim(),
      'Teléfono: ' + phoneIn.value,
      f.vehiculo.value.trim() ? 'Vehículo: ' + f.vehiculo.value.trim() : '',
      'Servicio: ' + f.servicio.value,
      tipo === 'cita' && selectedDay ? 'Día preferido: ' + selectedDay : '',
      f.detalles.value.trim() ? 'Detalles: ' + f.detalles.value.trim() : ''
    ].filter(Boolean);
    const url = waUrl(lines.join('\n'));
    const link = document.getElementById('wa-open');
    if (link) link.href = url;
    try { window.open(url, '_blank', 'noopener'); } catch (err) {}
    submitBtn.classList.add('is-sent');
    submitLabel.textContent = 'Solicitud lista';
    okEl.hidden = false;
    resetTimer = setTimeout(clearSent, 5000);
  });

  // Exponer para otras secciones (tarjetas de servicio y accesos rápidos)
  window.__booking = {
    pick(service) {
      const opt = Array.from(form.elements.servicio.options).find((o) => o.text === service);
      if (opt) form.elements.servicio.value = opt.text;
      setTipo('cotizacion');
      form.classList.remove('is-flash'); void form.offsetWidth; form.classList.add('is-flash');
    },
    setTipo
  };
}

/* ---------- 7. Tarjetas de servicio → preseleccionan el formulario ---------- */
function initServicePick() {
  document.querySelectorAll('[data-service]').forEach((card) => {
    card.addEventListener('click', () => window.__booking && window.__booking.pick(card.dataset.service));
  });
  document.querySelectorAll('.quick [data-tipo]').forEach((a) => {
    a.addEventListener('click', () => window.__booking && window.__booking.setTipo(a.dataset.tipo));
  });
}

/* ---------- 8. Preguntas frecuentes (acordeón) ---------- */
function initFaq() {
  const items = document.querySelectorAll('.faq__item');
  items.forEach((item) => {
    const btn = item.querySelector('.faq__q');
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach((x) => { x.classList.remove('is-open'); x.querySelector('.faq__q').setAttribute('aria-expanded', 'false'); });
      if (willOpen) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
}

/* ---------- Arranque aislado: un error no rompe lo demás ---------- */
function safeInit(name, fn) {
  try { fn(); } catch (err) { console.error('[' + name + '] no se pudo iniciar:', err); }
}
document.addEventListener('DOMContentLoaded', () => {
  safeInit('Enlaces', initLinks);
  safeInit('Horario', initStatus);
  safeInit('Encabezado', initHeader);
  safeInit('Carrusel', initCarousel);
  safeInit('Animaciones', initReveal);
  safeInit('Formulario', initForm);
  safeInit('Servicios', initServicePick);
  safeInit('Preguntas', initFaq);
});
