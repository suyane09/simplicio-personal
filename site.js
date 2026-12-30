'use strict';

(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const element = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  const icon = id => {
    const svg = $('.watch svg').cloneNode(true);
    $('use', svg).setAttribute('href', '#' + id);
    return svg;
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const data = typeof treinoEM === 'undefined' ? {} : treinoEM;
  const plans = data.planos || [];
  const preview = $('meta[name="robots"]').content.includes('noindex') &&
    new URLSearchParams(location.search).get('previa') === '1';
  const instagram = data.instagram || 'simplicio_personal';
  for (const a of $$('[data-instagram]')) {
    a.href = 'https://www.instagram.com/' + encodeURIComponent(instagram) + '/';
    if (a.matches('.text-link,.footer-ig')) a.lastChild.textContent = '@' + instagram;
  }
  $('.contact-info b').textContent = '@' + instagram;

  // Valores sem duração ou preço confirmados não geram opções de compra.
  const validPrice = value => Number.isFinite(value) && value >= 0;
  const money = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
  const periods = new Map();
  const yearly = () => $('#anual').checked;
  function showPrice(card, index) {
    const value = plans[index][yearly() ? 'anual' : 'mensal'];
    $('.price', card).textContent = (validPrice(value) ? money.format(value) : 'R$ --') + '/mês';
    periods.set(index, yearly() ? 'plano anual' : 'plano mensal');
  }
  function billing() {
    $('.billing span').textContent = yearly() ? 'Cobrança anual' : 'Cobrança mensal';
    $$('.cards .card').forEach(card => showPrice(card, Number(card.dataset.index)));
  }
  $('#anual').addEventListener('change', billing);
  function fillCard(plan, index) {
    const card = $('#card').content.firstElementChild.cloneNode(true);
    const button = $('button', card);
    card.classList.toggle('featured', !!plan.destaque);
    $('h3', card).textContent = plan.nome;
    $('span', button).textContent = plan.botao || 'Quero este plano';
    button.dataset.plan = index;
    button.setAttribute('aria-label', $('span', button).textContent + ' — ' + plan.nome);
    for (const item of (plan.beneficios || []).filter(Boolean)) {
      const li = element('li', item);
      li.prepend(icon('check'));
      $('ul', card).append(li);
    }
    card.dataset.index = index;
    showPrice(card, index);
    return card;
  }
  if (plans.length && window.HTMLDialogElement) $('.cards').replaceChildren(...plans.map(fillCard));
  billing();

  // Relatos reais ou espaços vazios identificados, exclusivamente na prévia.
  function setupStories() {
    let stories = (data.depoimentos || []).filter(s => s.aprovado === true && (s.texto?.trim() || s.imagem));
    if (!stories.length && preview) stories = Array.from({length: 3}, () => ({sample: true}));
    if (!stories.length) return;
    $('#depoimentos').hidden = $('.nav a[href="#depoimentos"]').hidden = false;
    const region = $('.carousel');
    const slides = $('.slides');
    const total = stories.length;
    let active = 0;
    const items = stories.map((story, i) => {
      const slide = element('figure');
      slide.setAttribute('role','group');
      slide.setAttribute('aria-label', 'Depoimento ' + (i + 1) + ' de ' + total);
      if (story.sample) {
        slide.className = 'sample';
        slide.append(element('blockquote', ['Espaço para um relato em texto.', 'Espaço para um relato com foto autorizada.', 'Espaço para uma captura de tela autorizada.'][i]),
          element('strong', 'Prévia · Espaço ' + (i + 1)));
      } else {
        if (story.texto) slide.append(element('blockquote', story.texto));
        const info = element('figcaption');
        if (story.imagem) {
          const image = element('img');
          image.loading = 'lazy';
          image.width = story.largura || 600;
          image.height = story.altura || 800;
          image.alt = story.tipo === 'print' ? 'Captura de tela do depoimento' : 'Foto de ' + (story.nome || 'aluno');
          image.src = story.imagem;
          const zoom = element('button');
          zoom.className = 'story-image ' + (story.tipo === 'print' ? 'print' : '') + (story.texto ? '' : ' solo');
          zoom.dataset.open = 'ampliar';
          zoom.setAttribute('aria-haspopup','dialog');
          zoom.setAttribute('aria-label','Ampliar ' + image.alt.toLowerCase());
          zoom.append(image,icon('zoom'));
          info.append(zoom);
        }
        if (story.nome || story.objetivo) {
          const author = element('div');
          if (story.nome) author.append(element('strong', story.nome));
          if (story.objetivo) author.append(element('small',story.objetivo));
          info.append(author);
        }
        if (info.childElementCount) slide.append(info);
      }
      slide.hidden = i !== 0;
      slides.append(slide);
      return slide;
    });
    if (total < 2) return;
    region.tabIndex = 0;
    $('.controls').hidden = false;
    const number = n => String(n).padStart(2, '0');
    function move(delta) {
      items[active].hidden = true;
      active = (active + delta + total) % total;
      items[active].hidden = false;
      $('.counter').textContent = number(active + 1) + ' / ' + number(total);
    }
    move(0);
    $('.previous').addEventListener('click', () => move(-1));
    $('.next').addEventListener('click', () => move(1));
    region.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      if (slides.contains(document.activeElement)) region.focus({preventScroll:true});
      move(e.key === 'ArrowRight' ? 1 : -1);
    });
    let start;
    region.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
    region.addEventListener('touchend', e => {
      if (!start) return;
      const end = e.changedTouches[0];
      const dx = end.clientX - start.clientX;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.4) move(dx < 0 ? 1 : -1);
      start = null;
    }, {passive:true});
  }
  setupStories();

  // Navegação, seção atual e movimento leve das fotografias.
  const header = $('.header');
  const menu = $('.menu');
  const links = $$('.nav a:not([hidden])');
  const sections = links.map(link => $(link.hash));
  const photos = $('.photographs');
  const wide = matchMedia('(min-width:1031px)');
  const toggleMenu = open => {
    header.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  menu.hidden = false;
  menu.addEventListener('click', () => {
    const open = !header.classList.contains('expanded');
    toggleMenu(open);
    if (open) links[0].focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('expanded')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) toggleMenu(false);
  });
  wide.addEventListener('change', () => toggleMenu(false));
  let pending = false;
  let active = 0;
  function update() {
    pending = false;
    const threshold = Math.max(innerHeight * .34, header.offsetHeight + 12);
    const current = sections.reduce((last, s, i) => s.getBoundingClientRect().top <= threshold ? i : last, 0);
    header.classList.toggle('scrolled', scrollY > 24);
    if (current !== active) {
      links[active].removeAttribute('aria-current');
      links[current].setAttribute('aria-current', 'location');
      active = current;
    }
    if (wide.matches && !reduced.matches) {
      const rect = photos.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < innerHeight) {
        const drift = ((rect.top + rect.height/2 - innerHeight/2) / (innerHeight + rect.height)) * 22;
        photos.style.setProperty('--drift', drift.toFixed(1) + 'px');
      }
    } else if (photos.style.length) photos.style.removeProperty('--drift');
  }
  function queueUpdate() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  addEventListener('scroll', queueUpdate, {passive:true});
  addEventListener('resize', queueUpdate);
  addEventListener('load', queueUpdate);
  update();
  if ('IntersectionObserver' in window && !reduced.matches) {
    const enter = new IntersectionObserver(entries => {
      for (const item of entries) if (item.isIntersecting) {
        item.target.classList.add('seen');
        enter.unobserve(item.target);
      }
    }, {rootMargin:'0px 0px -4% 0px'});
    $$('.steps,.card').forEach(el => enter.observe(el));
  }

  // O mesmo elemento muda de contêiner. Os cortes estão em quadros a 24 fps.
  const film = $('.shot');
  const home = $('.film');
  const cinema = $('#treinos');
  const controls = $$('[data-pause]');
  const meter = $('.meter i');
  const chapter = $('.chapter');
  const cuts = [172,201,230,258,303];
  let paused = reduced.matches;
  let beforeCinema = paused;
  let inView = $('#inicio').getBoundingClientRect().bottom > 0;
  let attempt = 0;
  let lastCut = -2;
  function frame(time) {
    const tick = Math.floor(time * 24 + .01);
    const cut = cuts.reduce((n, frame, i) => tick >= frame ? i : n, -1);
    if (lastCut !== cut) {
      lastCut = cut;
      home.classList.toggle('gym', cut >= 0);
      home.dataset.cut = cut;
      chapter.textContent = cut < 0 ? 'Corrida' : 'Musculação';
    }
    if (film.duration && !cinema.open && !reduced.matches) meter.style.transform = 'scaleX(' + (time / film.duration).toFixed(4) + ')';
  }
  function state() {
    const verb = paused ? 'Reproduzir' : 'Pausar';
    for (const control of controls) {
      control.title = verb + ' vídeo';
      control.setAttribute('aria-label', verb + ' o vídeo ' + (control.dataset.pause === 'fundo' ? 'de fundo' : 'ampliado'));
      $('use',control).setAttribute('href',paused ? '#play' : '#pause');
      const label = $('span',control);
      if (label) label.textContent = verb + ' vídeo';
    }
  }
  async function playback() {
    const id = ++attempt;
    state();
    if (paused || document.hidden || (!cinema.open && (!inView || $('dialog[open]')))) {
      film.pause();
      return;
    }
    if (!film.hasAttribute('src')) film.src = film.dataset.src;
    film.muted = true;
    try { await film.play(); }
    catch (error) {
      if (attempt !== id || document.hidden || error.name === 'AbortError') return;
      paused = true;
      state();
    }
  }
  function transfer(parent) {
    if (parent.moveBefore) parent.moveBefore(film, null);
    else parent.append(film);
  }
  function openFilm(chosen) {
    beforeCinema = paused;
    cinema.showModal();
    transfer($('.full-film'));
    paused = false;
    playback();
    if (chosen) film.currentTime = chosen === 'musculacao' ? cuts[0] / 24 : 0;
  }
  cinema.addEventListener('close', () => {
    transfer(home);
    frame(film.currentTime);
    paused = beforeCinema;
    playback();
  });
  if ('requestVideoFrameCallback' in film) {
    function onFrame(_, info) {
      frame(info.mediaTime);
      film.requestVideoFrameCallback(onFrame);
    }
    film.requestVideoFrameCallback(onFrame);
  } else film.addEventListener('timeupdate', () => frame(film.currentTime));
  film.addEventListener('seeked', () => frame(film.currentTime));
  film.defaultMuted = film.muted = true;
  film.autoplay = !paused;
  $('.transport').hidden = false;
  controls.forEach(button => button.addEventListener('click', () => { paused = !paused; playback(); }));
  reduced.addEventListener('change', e => {
    paused = beforeCinema = e.matches;
    film.autoplay = !paused;
    playback();
    queueUpdate();
  });
  document.addEventListener('visibilitychange', playback);
  addEventListener('pageshow', playback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([item]) => {
      inView = item.isIntersecting;
      playback();
    }).observe($('#inicio'));
  }
  playback();

  // A escolha do cartão é mantida enquanto os demais campos são editados.
  const contact = $('#contato');
  const message = $('#mensagem');
  const copy = $('.copy');
  const whatsapp = $('.whatsapp');
  const templates = {
    emagrecimento:'Meu objetivo é emagrecer.',
    hipertrofia:'Meu objetivo é ganhar massa muscular.',
    soccer:'Quero melhorar meu preparo físico para o futebol.',
    funcional:'Tenho interesse em treino funcional.'
  };
  let chosenPlan;
  let duration;
  const choice = name => $('input[name="' + name + '"]:checked', contact).value;
  function selectRadio(name, value) {
    const input = $$('input[name="' + name + '"]',contact).find(i => i.value === value);
    if (input) input.checked = true;
  }
  function updateMessage() {
    const goal = choice('objetivo');
    const format = choice('formato');
    const parts = ['Oi!'];
    if (chosenPlan) {
      const name = chosenPlan.nome.startsWith('Personal Soccer') ? chosenPlan.nome : chosenPlan.nome.toLocaleLowerCase('pt-BR');
      parts.push('Tenho interesse ' + (chosenPlan.artigo || 'no') + ' ' + name + (duration ? ' (' + duration + ')' : '') + '.');
      if (!chosenPlan.objetivo) parts.push(templates[goal]);
      if (!chosenPlan.formato) parts.push('Prefiro o acompanhamento ' + format + '.');
      parts.push('Quais são os valores e como começo?');
    } else {
      parts.push(templates[goal], 'Como funciona o acompanhamento ' + format + '?');
    }
    message.textContent = parts.join(' ');
    $('span',copy).textContent = 'Copiar mensagem';
  }
  function prepareContact(trigger) {
    const i = Number(trigger.dataset.plan);
    chosenPlan = plans[i];
    duration = periods.get(i);
    const selected = $('.selected',contact);
    selected.hidden = !chosenPlan;
    selected.textContent = chosenPlan ? [chosenPlan.nome,duration].filter(Boolean).join(' · ') : '';
    $('#formato').hidden = !!chosenPlan?.formato;
    $('#objetivo').hidden = !!chosenPlan?.objetivo;
    selectRadio('objetivo', chosenPlan?.objetivo || trigger.dataset.goal);
    selectRadio('formato', chosenPlan?.formato);
    updateMessage();
  }
  contact.addEventListener('change', updateMessage);
  if (/^[1-9]\d{9,14}$/.test(data.whatsapp)) {
    whatsapp.hidden = false;
    $('.contact-info').textContent = 'Envie pelo WhatsApp ou copie a mensagem para o Instagram.';
    whatsapp.addEventListener('click', () => {
      window.open('https://wa.me/' + data.whatsapp + '?text=' + encodeURIComponent(message.textContent), '_blank', 'noopener,noreferrer');
    });
  }
  copy.addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(message.textContent);
      copied = true;
    } catch {
      const range = new Range();
      range.selectNodeContents(message);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      if (copied) selection.removeAllRanges();
    }
    $('span', copy).textContent = copied ? 'Mensagem copiada!' : 'Texto selecionado. Use Copiar.';
  });

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open]');
    if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const dialog = document.getElementById(trigger.dataset.open);
    if (!dialog?.showModal) return;
    event.preventDefault();
    if (dialog === cinema) {
      openFilm(trigger.dataset.chapter);
      return;
    }
    if (dialog === contact) prepareContact(trigger);
    if (dialog.id === 'ampliar') {
      const source = trigger.matches('.story-image') ? $('img',trigger) : null;
      const img = $('img', dialog);
      img.width = source?.naturalWidth || Number(trigger.dataset.w) || (trigger.classList.contains('comparison-v6') ? 720 : 1124);
      img.height = source?.naturalHeight || Number(trigger.dataset.h) || (trigger.classList.contains('comparison-v6') ? 1280 : 1405);
      img.alt = source?.alt || trigger.dataset.alt || 'Publicação original de antes e depois de uma aluna da Simplício Personal';
      img.src = source?.src || trigger.getAttribute('href') || 'media/resultado.webp';
    }
    dialog.showModal();
    dialog.scrollTop = 0;
    playback();
  });
  $$('dialog').forEach(dialog => {
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    if (dialog !== cinema) dialog.addEventListener('close', playback);
  });
  if (data.medicao && Object.values(data.medicao).some(Boolean) && !preview) {
    const local = element('script');
    local.src = 'medicao.js';
    document.head.append(local);
  }
})();

// O botão flutuante sai de cena onde cobriria controles ou já há outro contato.
(() => {
  const float = document.querySelector('.wa-float');
  if (!float || !('IntersectionObserver' in window)) return;
  const visible = new Set();
  const watch = new IntersectionObserver(items => {
    for (const item of items) item.isIntersecting ? visible.add(item.target) : visible.delete(item.target);
    float.classList.toggle('away', visible.size > 0);
  });
  document.querySelectorAll('.hero,.ribbon,.plans,.invitation,footer').forEach(el => watch.observe(el));
})();

// Carrossel de antes e depois: arrastar ou usar as setas.
(() => {
  const track = document.querySelector('.track');
  if (!track) return;
  const total = track.children.length;
  const count = document.querySelector('.deck-count');
  const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
  const index = () => Math.round(track.scrollLeft / step());
  const go = delta => track.scrollTo({left: ((index() + delta + total) % total) * step(), behavior: 'smooth'});
  document.querySelector('.deck-prev').addEventListener('click', () => go(-1));
  document.querySelector('.deck-next').addEventListener('click', () => go(1));
  track.addEventListener('scroll', () => { count.textContent = (index() + 1) + ' / ' + total; }, {passive: true});
})();
