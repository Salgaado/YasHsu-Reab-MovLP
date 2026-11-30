// =====================================================================
// CONFIGURAÇÃO DOS LINKS DE CONTATO.
// Ao mudar o WhatsApp, atualize também o contato e o JSON-LD em index.html.
// =====================================================================
const SITE_CONFIG = {
  // Formato internacional, só dígitos.
  whatsappNumber: '5521974647634',
  whatsappMessage: 'Olá! Gostaria de agendar uma avaliação.',
  instagram: 'https://www.instagram.com/clinicayasmimhsu',
  facebook: 'https://www.facebook.com/clinicayasmimhsu',
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ========= Links de WhatsApp e redes sociais =========
const waLink = (text = SITE_CONFIG.whatsappMessage) =>
  `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

document.querySelectorAll('[data-whatsapp]').forEach((a) => {
  a.href = waLink();
  a.target = '_blank';
  a.rel = 'noopener';
});
document.querySelectorAll('[data-social]').forEach((a) => {
  const url = SITE_CONFIG[a.dataset.social];
  if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
});

// ========= Header Scroll Effect =========
const header = document.getElementById('main-header');
const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 50);
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

// ========= Mobile Menu =========
const menuBtn = document.getElementById('mobile-menu-btn');
const mobileNav = document.getElementById('mobile-nav');

menuBtn?.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('active');
  menuBtn.classList.toggle('active', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  // menu aberto sobre o hero precisa do header sólido para ter contraste
  if (open) header.classList.add('scrolled');
  else updateHeader();
});

mobileNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileNav.classList.remove('active');
    menuBtn.classList.remove('active');
    menuBtn.setAttribute('aria-expanded', 'false');
  });
});

// ========= Link ativo no menu conforme a seção visível =========
const navLinks = [...document.querySelectorAll('.desktop-nav a[href^="#"]')];
const sectionsById = new Map(
  navLinks
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter(Boolean)
    .map((section) => [section.id, section])
);

const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) =>
      link.classList.toggle('active', link.hash === `#${entry.target.id}`)
    );
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sectionsById.forEach((section) => activeObserver.observe(section));

// ========= Scroll Reveal =========
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('active'), Math.min(index * 100, 300));
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ========= Contadores animados (stats do hero) =========
const animateCount = (el) => {
  const target = parseInt(el.dataset.count, 10);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const format = (n) => prefix + n.toLocaleString('pt-BR') + suffix;

  if (prefersReducedMotion) { el.textContent = format(target); return; }

  const duration = 1600;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    el.textContent = format(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      countObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach((el) => countObserver.observe(el));

// ========= Carrossel genérico (especialidades + depoimentos) =========
const initCarousel = (root) => {
  const track = root.querySelector('[data-track]');
  const slides = [...track.children];
  const dotsBox = root.querySelector('[data-dots]');
  if (!track || slides.length === 0) return;

  const slideStep = () => slides[0].offsetWidth + parseFloat(getComputedStyle(track).gap || 0);
  const currentIndex = () => Math.round(track.scrollLeft / slideStep());
  const maxScroll = () => track.scrollWidth - track.clientWidth;

  const goTo = (index) => {
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    track.scrollTo({ left: clamped * slideStep(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  // Dots
  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Ir para o slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsBox?.appendChild(dot);
    return dot;
  });
  const updateDots = () => {
    const i = currentIndex();
    dots.forEach((dot, di) => dot.classList.toggle('active', di === i));
  };
  updateDots();

  let scrollRaf = null;
  track.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => { updateDots(); scrollRaf = null; });
  }, { passive: true });

  // Botões
  root.querySelector('[data-prev]')?.addEventListener('click', () => goTo(currentIndex() - 1));
  root.querySelector('[data-next]')?.addEventListener('click', () => {
    // se já estiver no fim, volta ao início (loop)
    if (track.scrollLeft >= maxScroll() - 4) goTo(0);
    else goTo(currentIndex() + 1);
  });

  // Setas do teclado quando a trilha está focada
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIndex() - 1); }
  });

  // Autoplay opcional (pausa em hover/foco/aba oculta)
  const interval = parseInt(root.dataset.autoplay, 10);
  if (interval && !prefersReducedMotion) {
    let timer = null;
    const play = () => {
      stop();
      timer = setInterval(() => {
        if (track.scrollLeft >= maxScroll() - 4) goTo(0);
        else goTo(currentIndex() + 1);
      }, interval);
    };
    const stop = () => { if (timer) clearInterval(timer); timer = null; };

    play();
    root.addEventListener('pointerenter', stop);
    root.addEventListener('pointerleave', play);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', play);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  }
};

document.querySelectorAll('[data-carousel]').forEach(initCarousel);

// ========= Comparador Antes/Depois =========
document.querySelectorAll('[data-compare]').forEach((box) => {
  const range = box.querySelector('.ba-range');
  range?.addEventListener('input', () => {
    box.style.setProperty('--pos', `${range.value}%`);
  });
});

// ========= Voltar ao topo =========
const backToTop = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
  backToTop?.classList.toggle('visible', window.scrollY > 600);
}, { passive: true });
backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

// ========= Máscara de telefone =========
document.getElementById('phone')?.addEventListener('input', (e) => {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
  let v = digits;
  if (digits.length > 2) v = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length > 7) {
    v = digits.length <= 10
      ? `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
      : `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  e.target.value = v;
});

// ========= Formulário → WhatsApp =========
const SERVICE_LABELS = {
  fisioterapia: 'Fisioterapia',
  quiropraxia: 'Quiropraxia',
  pilates: 'Pilates',
  rpg: 'RPG',
  liberacao: 'Liberação Miofascial',
  'dry-needling': 'Dry Needling',
};

document.getElementById('appointment-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = form.querySelector('#name').value.trim();
  const phone = form.querySelector('#phone').value.trim();
  const service = form.querySelector('#service').value;
  const msg = form.querySelector('#message').value.trim();

  let text = `Olá! Gostaria de agendar uma consulta.\n\n*Nome:* ${name}\n*Telefone:* ${phone}`;
  if (service) text += `\n*Serviço:* ${SERVICE_LABELS[service] || service}`;
  if (msg) text += `\n*Mensagem:* ${msg}`;

  window.open(waLink(text), '_blank');
});

// ========= Modal de perfil dos profissionais =========
// PLACEHOLDER: confirme credenciais (CREFITO), formação e bio reais de cada profissional.
const TEAM = {
  yasmim: {
    name: 'Dra. Yasmim Hsu',
    role: 'Fisioterapeuta & Quiropraxista',
    credential: 'CREFITO 000000-F', // PLACEHOLDER
    img: '/assets/Clinica%20Yasmim/profissionais/ChatGPT%20Image%204%20de%20mai.%20de%202026,%2023_28_18.png',
    webp: '/assets/optimized/equipe-yasmim.webp',
    alt: 'Dra. Yasmim Hsu - Fisioterapeuta e Quiropraxista',
    bio: [
      'Fundadora da Clínica Yasmim Hsu, dedica-se à reabilitação postural, ao tratamento da coluna e à quiropraxia, unindo técnica e acolhimento em cada atendimento.',
      'Com formação continuada e anos de experiência, conduz cada plano de tratamento de forma individualizada, focada em resultados duradouros e na qualidade de vida do paciente.',
    ],
    formacao: [ // PLACEHOLDER: substitua pelos cursos e títulos reais
      'Graduação em Fisioterapia',
      'Especialização em Quiropraxia',
      'Formação em RPG (Reeducação Postural Global)',
      'Certificação em Dry Needling e Pilates Clínico',
    ],
    specialties: ['Quiropraxia', 'RPG', 'Pilates', 'Dry Needling'],
  },
  luciana: {
    name: 'Dra. Luciana Temperini',
    role: 'Especialista em Pilates & RPG',
    credential: 'CREFITO 000000-F', // PLACEHOLDER
    img: '/assets/Clinica%20Yasmim/profissionais/563366015_18087746434921189_6093845745536285007_n.jpg',
    webp: '/assets/optimized/equipe-luciana.webp',
    alt: 'Dra. Luciana Temperini - Especialista em Pilates e RPG',
    bio: [
      'Focada em fortalecimento funcional e reeducação do movimento, oferece um atendimento personalizado com abordagem integrativa.',
      'Combina Pilates, RPG e liberação miofascial para devolver mobilidade, aliviar dores e melhorar o desempenho do corpo no dia a dia.',
    ],
    formacao: [ // PLACEHOLDER: substitua pelos cursos e títulos reais
      'Graduação em Fisioterapia',
      'Especialização em Pilates',
      'Formação em RPG (Reeducação Postural Global)',
      'Capacitação em Liberação Miofascial',
    ],
    specialties: ['Pilates', 'RPG', 'Liberação Miofascial'],
  },
};

const teamModal = document.getElementById('team-modal');
if (teamModal) {
  const dialog = teamModal.querySelector('.team-modal-dialog');
  const els = {
    webp: teamModal.querySelector('[data-modal-webp]'),
    img: teamModal.querySelector('[data-modal-img]'),
    credential: teamModal.querySelector('[data-modal-credential]'),
    name: teamModal.querySelector('[data-modal-name]'),
    role: teamModal.querySelector('[data-modal-role]'),
    bio: teamModal.querySelector('[data-modal-bio]'),
    formacao: teamModal.querySelector('[data-modal-formacao]'),
    specialties: teamModal.querySelector('[data-modal-specialties]'),
    cta: teamModal.querySelector('[data-modal-cta]'),
    close: teamModal.querySelector('.team-modal-close'),
  };
  let lastFocused = null;

  const fill = (data) => {
    els.webp.srcset = data.webp;
    els.img.src = data.img;
    els.img.alt = data.alt;
    els.credential.textContent = data.credential;
    els.name.textContent = data.name;
    els.role.textContent = data.role;
    els.bio.innerHTML = data.bio.map((p) => `<p>${p}</p>`).join('');
    els.formacao.innerHTML = data.formacao.map((f) => `<li>${f}</li>`).join('');
    els.specialties.innerHTML = data.specialties.map((s) => `<span>${s}</span>`).join('');
    els.cta.href = waLink(`Olá! Gostaria de agendar uma avaliação com ${data.name}.`);
    els.cta.textContent = `Agendar com ${data.name.split(' ').slice(0, 2).join(' ')}`;
  };

  const openModal = (key, trigger) => {
    const data = TEAM[key];
    if (!data) return;
    lastFocused = trigger;
    teamModal.dataset.profile = key;
    fill(data);
    teamModal.hidden = false;
    document.body.classList.add('modal-open');
    // força reflow para a transição de entrada disparar
    requestAnimationFrame(() => teamModal.classList.add('open'));
    dialog.scrollTop = 0;
    els.close.focus();
  };

  const closeModal = () => {
    teamModal.classList.remove('open');
    document.body.classList.remove('modal-open');
    const finish = () => { teamModal.hidden = true; };
    if (prefersReducedMotion) finish();
    else dialog.addEventListener('transitionend', finish, { once: true });
    lastFocused?.focus();
  };

  document.querySelectorAll('[data-team]').forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.team, card));
  });

  teamModal.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !teamModal.hidden) closeModal();
  });

  // mantém o foco preso dentro do modal (Tab cíclico)
  teamModal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = teamModal.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });
}
