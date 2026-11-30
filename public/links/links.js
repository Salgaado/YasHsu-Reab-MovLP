const LINKS_CONFIG = {
  whatsappNumber: '5521974647634',
  instagram: 'https://www.instagram.com/yasmimhsufisio',
  links: {
    quiropraxia: 'Olá! Gostaria de agendar uma sessão de quiropraxia.',
    pilates: 'Olá! Quero saber mais sobre as aulas de pilates.',
    outros: 'Olá! Gostaria de fazer um agendamento ou tirar uma dúvida.',
    duofit: { url: 'https://www.instagram.com/duof.itnesss/' },
    assinora: { url: 'https://careflow-suite.seasonalblossom128.chatgpt.site' },
  },
};

const waLink = (text) =>
  `https://wa.me/${LINKS_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

const openExternal = (element, url) => {
  element.href = url;
  element.target = '_blank';
  element.rel = 'noopener noreferrer';
};

document.querySelectorAll('[data-link]').forEach((element) => {
  const target = LINKS_CONFIG.links[element.dataset.link];
  if (!target) return;
  openExternal(element, typeof target === 'string' ? waLink(target) : target.url);
});

document.querySelectorAll('[data-whatsapp]').forEach((element) => {
  openExternal(element, waLink('Olá! Vim pelo Instagram e gostaria de mais informações.'));
});

document.querySelectorAll('[data-social]').forEach((element) => {
  const url = LINKS_CONFIG[element.dataset.social];
  if (url) openExternal(element, url);
});
