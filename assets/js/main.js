/* Galeria e menu do Pontal. JavaScript nativo; nenhuma instalação necessária. */
(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-navigation');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.site-header')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });

  const grid = document.querySelector('#gallery-grid');
  const toggle = document.querySelector('#toggle-gallery');
  toggle.addEventListener('click', () => {
    const expanded = grid.classList.toggle('expanded');
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Mostrar destaques −' : 'Ver todas as 13 fotos +';
    if (!expanded) toggle.scrollIntoView({block:'nearest'});
  });

  const dialog = document.querySelector('#photo-dialog');
  const image = document.querySelector('#large-photo');
  const cards = [...grid.querySelectorAll('[data-photo]')];
  const photos = Array.from({length: 13}, (_, index) => {
    const card = cards.find(el => Number(el.dataset.photo) === index);
    return {src:card.getAttribute('href'), alt:card.querySelector('img').alt};
  });
  let selected = 0;
  let previousFocus = null;
  let touchStart = null;
  const showPhoto = index => {
    selected = (index + photos.length) % photos.length;
    image.src = photos[selected].src;
    image.alt = photos[selected].alt;
    document.querySelector('#photo-caption').textContent = photos[selected].alt;
    document.querySelector('#photo-counter').textContent = `${String(selected + 1).padStart(2, '0')} / ${photos.length}`;
  };
  document.querySelectorAll('[data-photo]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      previousFocus = link;
      showPhoto(Number(link.dataset.photo));
      dialog.showModal();
      document.body.classList.add('gallery-open');
      document.querySelector('#close-gallery').focus();
    });
  });
  document.querySelector('#close-gallery').addEventListener('click', () => dialog.close());
  document.querySelector('#next-photo').addEventListener('click', () => showPhoto(selected + 1));
  document.querySelector('#previous-photo').addEventListener('click', () => showPhoto(selected - 1));
  dialog.addEventListener('close', () => {
    document.body.classList.remove('gallery-open');
    previousFocus?.focus({preventScroll:true});
  });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {event.preventDefault();showPhoto(selected + (event.key === 'ArrowRight' ? 1 : -1));}
  });
  image.addEventListener('touchstart', event => {
    if(event.touches.length === 1) touchStart = {x:event.touches[0].clientX,y:event.touches[0].clientY}; else touchStart = null;
  }, {passive:true});
  image.addEventListener('touchend', event => {
    if(touchStart) {
      const dx = touchStart.x - event.changedTouches[0].clientX;
      const dy = touchStart.y - event.changedTouches[0].clientY;
      if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) showPhoto(selected + (dx > 0 ? 1 : -1));
    }
    touchStart = null;
  }, {passive:true});
  image.addEventListener('touchcancel', () => {touchStart = null;}, {passive:true});
  document.querySelector('#current-year').textContent = String(new Date().getFullYear());
})();

/* Apresentação fotográfica e entradas discretas. */
(() => {
  const region = document.querySelector('.hero-picture');
  const slides = [...region.querySelectorAll('.hero-slide')];
  const dots = [...region.querySelectorAll('.slide-dot')];
  const names = slides.map(s => s.alt);
  const pause = document.querySelector('#slide-pause');
  const progress = region.querySelector('.slide-progress span');
  let index = 0, elapsed = 0, manualPause = false;
  slides.forEach(slide => { slide.loading = 'eager'; });
  let inView = true, touchX = null;
  const duration = 6500;
  const set = next => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.classList.toggle('active', i === index); slide.setAttribute('aria-hidden', String(i !== index)); });
    dots.forEach((dot, i) => { dot.classList.toggle('active', i === index); dot.setAttribute('aria-pressed', String(i === index)); });
    document.querySelector('#slide-number').textContent = `${String(index + 1).padStart(2,'0')} / 05`;
    document.querySelector('#slide-label').textContent = names[index];
    elapsed = 0; progress.style.width = '0%';
  };
  const updatePause = () => {
    pause.textContent = manualPause ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', manualPause ? 'Reproduzir apresentação' : 'Pausar apresentação');
    pause.setAttribute('aria-pressed', String(manualPause));
  };
  pause.addEventListener('click', () => {manualPause = !manualPause; updatePause();});
  document.querySelector('#slide-prev').addEventListener('click', () => set(index - 1));
  document.querySelector('#slide-next').addEventListener('click', () => set(index + 1));
  dots.forEach((dot,i) => dot.addEventListener('click', () => set(i)));
  region.addEventListener('keydown', e => {if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){e.preventDefault();set(index + (e.key === 'ArrowRight' ? 1 : -1));}});
  region.addEventListener('touchstart', e => {touchX = e.touches.length === 1 ? {x:e.touches[0].clientX,y:e.touches[0].clientY} : null;},{passive:true});
  region.addEventListener('touchend', e => {if(touchX){const dx=touchX.x-e.changedTouches[0].clientX,dy=touchX.y-e.changedTouches[0].clientY;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))set(index+(dx>0?1:-1));}touchX=null;},{passive:true});
  region.addEventListener('touchcancel',()=>{touchX=null;},{passive:true});
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {inView=entries[0].isIntersecting;},{threshold:.15}).observe(region);
  setInterval(() => {
    if(manualPause || !inView || document.hidden || document.querySelector('#photo-dialog').open) return;
    elapsed += 200; progress.style.width = Math.min(100,elapsed/duration*100)+'%';
    if(elapsed >= duration) set(index + 1);
  },200);
  updatePause();

  const floating = document.querySelector('.mobile-contact');
  if ('IntersectionObserver' in window) new IntersectionObserver(entries=>floating.classList.toggle('visible',!entries[0].isIntersecting),{threshold:0}).observe(document.querySelector('.hero'));
})();

/* Entradas, escrita e contagem começam somente quando o conteúdo fica visível. */
(() => {
  if (!('IntersectionObserver' in window)) return;
  // Reinicia apenas depois de o elemento sair completamente da tela.
  const repeatVisible = (elements, start, threshold = .2) => {
    const running = new Map();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const el = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= threshold && !running.has(el)) {
          running.set(el, start(el));
        } else if (!entry.isIntersecting && running.has(el)) {
          running.get(el)?.();
          running.delete(el);
        }
      });
    }, {threshold: [0, threshold]});
    elements.forEach(el => observer.observe(el));
  };
  // Conta somente os quadros visíveis: alternar abas não pula toda a animação.
  const animate = (duration, delay, update, finish) => {
    let elapsed = 0, last, frame;
    const tick = time => {
      if (last !== undefined && !document.hidden) elapsed += Math.min(time - last, 64);
      last = time;
      const progress = Math.min(1, Math.max(0, (elapsed - delay) / duration));
      update(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else finish?.();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  };

  const elements = [...document.querySelectorAll('.reveal, .feature, .map-panel, .hero-copy > .eyebrow, .hero-copy > p, .hero-copy > .button, .hero-location, .intro-strip .container')];
  // Evita acumular a animação de uma caixa com a de seus descendentes.
  const entrances = elements.filter(el => !elements.some(parent => parent !== el && parent.contains(el)));
  entrances.forEach(el => {
    el.classList.add('reveal', 'fx-ready');
    const siblings = [...el.parentElement.children].filter(child => entrances.includes(child));
    el.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(el), 3) * 90}ms`);
  });
  repeatVisible(entrances, el => {
    el.classList.add('shown');
    return () => el.classList.remove('shown');
  }, .12);

  const headings = [...document.querySelectorAll('main h1, main h2')];
  headings.forEach(heading => {
    const accessible = document.createElement('span');
    accessible.className = 'sr-only';
    accessible.innerHTML = heading.innerHTML;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    while (heading.firstChild) visual.append(heading.firstChild);
    heading.append(accessible, visual);
    const walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(word => {
        if (/^\s+$/.test(word)) {fragment.append(document.createTextNode(word)); return;}
        const wrapper = document.createElement('span');
        wrapper.className = 'typed-word';
        Array.from(word).forEach(character => {
          const span = document.createElement('span');
          span.className = 'typed-char';
          span.textContent = character;
          wrapper.append(span);
        });
        fragment.append(wrapper);
      });
      node.replaceWith(fragment);
    });
    heading.classList.add('type-ready');
  });
  const completeHeading = heading => {
    heading.classList.add('type-complete');
    heading.classList.remove('is-typing');
  };
  repeatVisible(headings, heading => {
    const characters = [...heading.querySelectorAll('.typed-char')];
    heading.classList.remove('type-complete');
    characters.forEach(char => char.classList.remove('written'));
    heading.classList.add('is-typing');
    let shown = 0;
    const cancel = animate(Math.min(3200, Math.max(1800, characters.length * 75)), 300, progress => {
      const amount = Math.floor(progress * characters.length);
      while (shown < amount) characters[shown++].classList.add('written');
    }, () => completeHeading(heading));
    return () => {
      cancel();
      heading.classList.remove('type-complete', 'is-typing');
      characters.forEach(char => char.classList.remove('written'));
    };
  }, .35);

  const numbers = [...document.querySelectorAll('[data-count]')];
  const format = (el, value) => value.toLocaleString('pt-BR', {
    minimumFractionDigits: Number(el.dataset.decimals || 0),
    maximumFractionDigits: Number(el.dataset.decimals || 0)
  });
  numbers.forEach(el => { el.textContent = format(el, 0); });
  // Cada distância tem seu próprio disparo, inclusive no celular.
  repeatVisible([...document.querySelectorAll('.distances > div')], box => {
    const el = box.querySelector('[data-count]');
    if (!el) return;
    const target = Number(el.dataset.count);
    el.textContent = format(el, 0);
    const cancel = animate(3200, 450, progress => {
      el.textContent = format(el, target * progress);
    }, () => {el.textContent = format(el, target);});
    return () => {cancel(); el.textContent = format(el, 0);};
  }, .4);
})();
