/**
 * CardNav — Vanilla JS port of the React Bits CardNav navigation bar.
 * Original React component source: https://reactbits.dev/components/card-nav
 * Ported to plain JS for use in non-React projects.
 *
 * Usage:
 *   Include <link rel="stylesheet" href="CardNav.css" /> and
 *   <script src="CardNav.js"></script>.
 *   Auto-mounts into #card-nav-root when present, or call
 *   window.initCardNav(containerOrSelector, options).
 */

(function (global) {
  'use strict';

  const THEMES = {
    dark: {
      '--cn-panel': 'rgba(24, 24, 28, 0.76)',
      '--cn-solid': '#18181c',
      '--cn-edge': 'rgba(255, 255, 255, 0.1)',
      '--cn-highlight': 'rgba(255, 255, 255, 0.08)',
      '--cn-shadow': '0 24px 48px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)',
      '--cn-text': '#f4f4f5',
      '--cn-muted': 'rgba(244, 244, 245, 0.6)',
      '--cn-hover': 'rgba(255, 255, 255, 0.07)',
      '--cn-ring': 'rgba(244, 244, 245, 0.55)',
      '--cn-tile': 'linear-gradient(180deg, #27272c 0%, #1c1c21 100%)',
      '--cn-tile-rim':
        'inset 0 0 0 1px rgba(255, 255, 255, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 4px 10px -4px rgba(0, 0, 0, 0.6)',
      '--cn-cta': 'linear-gradient(180deg, #ffffff 0%, #ebebf0 100%)',
      '--cn-cta-ink': '#121016',
      '--cn-cta-shadow': 'inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 6px 16px -6px rgba(0, 0, 0, 0.6)',
      '--cn-cta-hover': 'brightness(0.94)'
    },
    light: {
      '--cn-panel': 'rgba(244, 244, 246, 0.84)',
      '--cn-solid': '#f4f4f6',
      '--cn-edge': 'rgba(24, 24, 27, 0.07)',
      '--cn-highlight': 'rgba(255, 255, 255, 0.95)',
      '--cn-shadow': '0 24px 48px -24px rgba(24, 24, 27, 0.3), 0 6px 16px -10px rgba(24, 24, 27, 0.16)',
      '--cn-text': '#18181b',
      '--cn-muted': 'rgba(24, 24, 27, 0.56)',
      '--cn-hover': 'rgba(24, 24, 27, 0.05)',
      '--cn-ring': 'rgba(24, 24, 27, 0.45)',
      '--cn-tile': 'linear-gradient(180deg, #ffffff 0%, #f8f8fa 100%)',
      '--cn-tile-rim':
        'inset 0 0 0 1px rgba(24, 24, 27, 0.07), inset 0 1px 0 rgba(255, 255, 255, 1), 0 4px 10px -5px rgba(24, 24, 27, 0.22)',
      '--cn-cta': 'linear-gradient(180deg, #2c2c31 0%, #18181b 100%)',
      '--cn-cta-ink': '#ffffff',
      '--cn-cta-shadow': 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 6px 14px -6px rgba(24, 24, 27, 0.45)',
      '--cn-cta-hover': 'brightness(1.25)'
    }
  };

  const DEFAULT_ITEMS = [
    {
      label: 'About',
      description: 'Full-Stack Developer & AI Enthusiast building clean web experiences.',
      links: [
        { label: 'About Me', href: '#about' },
        { label: 'Skills & Stack', href: '#skills' }
      ]
    },
    {
      label: 'Projects',
      description: 'Featured AI, real-time web, and developer CLI tools.',
      links: [
        { label: 'InsightGPT', href: '#project-insightgpt' },
        { label: 'DevConnect', href: '#project-devconnect' },
        { label: 'All Projects', href: '#projects' }
      ]
    },
    {
      label: 'Connect',
      description: 'Open to new opportunities and collaborations.',
      links: [
        { label: 'Gmail', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=durdantachatterjee@gmail.com', target: '_blank' },
        { label: 'WhatsApp', href: 'https://wa.me/918240650286', target: '_blank' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/durdanta-chatterjee-9b41563b7?trk=contact-info', target: '_blank' }
      ]
    }
  ];

  const NARROW = 560;
  const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const easeOut = t => 1 - (1 - t) ** 3;

  const contrastInk = color => {
    const hex = String(color || '')
      .trim()
      .replace('#', '');
    if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null;
    const full =
      hex.length === 3
        ? hex
            .split('')
            .map(c => c + c)
            .join('')
        : hex;
    const channel = index => {
      const value = parseInt(full.slice(index, index + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
    return luminance > 0.36 ? '#121016' : '#ffffff';
  };

  /* Hugeicons ArrowUpRight01 SVG icon */
  const createArrowSvg = className => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', className);
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="M17 7L6 18" /><path d="M11 6h7v7" />';
    return svg;
  };

  let uidCounter = 0;

  function initCardNav(targetOrOptions, maybeOptions) {
    let host = null;
    let userOptions = {};
    if (targetOrOptions instanceof Element) {
      host = targetOrOptions;
      userOptions = maybeOptions || {};
    } else if (typeof targetOrOptions === 'string') {
      host = document.querySelector(targetOrOptions);
      userOptions = maybeOptions || {};
    } else {
      userOptions = targetOrOptions || {};
      host = userOptions.container || document.getElementById('card-nav-root');
    }
    if (!host) return null;

    const DEFAULTS = {
      logo: null,
      logoText: 'PORTFOLIO',
      logoAlt: 'Durdanta Chatterjee — Go to top',
      logoHref: '#hero',
      items: DEFAULT_ITEMS,
      cta: { label: 'Get in Touch', href: '#contact' },
      theme: 'dark',
      surface: 'glass',
      openOn: 'click',
      cardEffect: 'rise',
      stagger: 0.12,
      bounce: 0.2,
      speed: 1,
      cardHeight: 176,
      maxWidth: 800,
      accentColor: undefined,
      menuLabel: true,
      intro: true,
      defaultOpen: false,
      onOpenChange: null,
      onLinkClick: null,
      ariaLabel: 'Main',
      className: '',
      style: null
    };

    let cfg = Object.assign({}, DEFAULTS, userOptions);
    const contentId = `card-nav-content-${++uidCounter}`;

    let open = Boolean(cfg.defaultOpen);
    let shown = Boolean(cfg.defaultOpen);
    let narrow = false;
    let leaveTimer = 0;

    const root = document.createElement('div');
    const panel = document.createElement('nav');
    panel.className = 'card-nav__panel';
    panel.setAttribute('aria-label', cfg.ariaLabel);

    const bar = document.createElement('div');
    bar.className = 'card-nav__bar';

    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'card-nav__menu';
    menuBtn.setAttribute('aria-controls', contentId);

    const burger = document.createElement('span');
    burger.className = 'card-nav__burger';
    burger.setAttribute('aria-hidden', 'true');
    const lineTop = document.createElement('span');
    lineTop.className = 'card-nav__line card-nav__line--top';
    const lineBottom = document.createElement('span');
    lineBottom.className = 'card-nav__line card-nav__line--bottom';
    burger.appendChild(lineTop);
    burger.appendChild(lineBottom);

    const menuLabelEl = document.createElement('span');
    menuLabelEl.className = 'card-nav__menu-label';
    const wordOpen = document.createElement('span');
    wordOpen.className = 'card-nav__word card-nav__word--open';
    wordOpen.textContent = 'Menu';
    const wordClose = document.createElement('span');
    wordClose.className = 'card-nav__word card-nav__word--close';
    wordClose.textContent = 'Close';
    menuLabelEl.appendChild(wordOpen);
    menuLabelEl.appendChild(wordClose);

    menuBtn.appendChild(burger);
    menuBtn.appendChild(menuLabelEl);

    const content = document.createElement('div');
    content.id = contentId;
    content.className = 'card-nav__content';

    const cardsWrap = document.createElement('div');
    cardsWrap.className = 'card-nav__cards';
    content.appendChild(cardsWrap);

    const wideCtaHolder = document.createElement('div');
    wideCtaHolder.style.display = 'none';
    content.appendChild(wideCtaHolder);

    const rim = document.createElement('span');
    rim.className = 'card-nav__rim';

    panel.appendChild(bar);
    panel.appendChild(content);
    panel.appendChild(rim);
    root.appendChild(panel);

    let cardEls = [];
    let interactiveEls = [];
    let barCtaEl = null;
    let wideCtaEl = null;
    let logoEl = null;

    const scrollToHash = (href, event) => {
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      const navH = root.offsetHeight + 24;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    };

    const createAnchor = (target, className, onClick) => {
      const el = document.createElement(target.href ? 'a' : 'button');
      el.className = className;
      if (target.href) {
        el.href = target.href;
        if (target.target) {
          el.target = target.target;
          if (target.target === '_blank') el.rel = 'noreferrer noopener';
        }
      } else {
        el.type = 'button';
      }
      if (target.ariaLabel) el.setAttribute('aria-label', target.ariaLabel);
      el.addEventListener('click', event => {
        if (target.href && target.href.startsWith('#')) {
          scrollToHash(target.href, event);
        }
        onClick?.(event);
      });
      return el;
    };

    const syncVars = () => {
      const palette = THEMES[cfg.theme] ?? THEMES.dark;
      Object.entries(palette).forEach(([k, v]) => root.style.setProperty(k, v));
      root.style.setProperty('--cn-max', `${cfg.maxWidth}px`);
      root.style.setProperty('--cn-bar', '60px');
      root.style.setProperty('--cn-inset', '8px');
      root.style.setProperty('--cn-gap', '8px');
      root.style.setProperty('--cn-radius', '18px');
      root.style.setProperty('--cn-logo', '24px');
      root.style.setProperty('--cn-card', `${cfg.cardHeight}px`);

      if (cfg.surface === 'glass') {
        root.style.setProperty('--cn-blur', 'blur(20px) saturate(1.6)');
      } else {
        root.style.setProperty('--cn-panel', palette['--cn-solid']);
        root.style.setProperty('--cn-blur', 'none');
      }

      if (cfg.accentColor) {
        root.style.setProperty('--cn-cta', cfg.accentColor);
        root.style.setProperty('--cn-cta-ink', contrastInk(cfg.accentColor) || '#ffffff');
        root.style.setProperty(
          '--cn-cta-shadow',
          'inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 16px -6px rgba(0, 0, 0, 0.45)'
        );
        root.style.setProperty('--cn-cta-hover', 'brightness(1.08)');
      }

      root.className = ['card-nav', cfg.className].filter(Boolean).join(' ');
      if (cfg.style && typeof cfg.style === 'object') Object.assign(root.style, cfg.style);
    };

    const syncOpenAttrs = () => {
      if (open) root.setAttribute('data-open', '');
      else root.removeAttribute('data-open');

      if (shown || open) root.setAttribute('data-shown', '');
      else root.removeAttribute('data-shown');

      if (narrow) root.setAttribute('data-narrow', '');
      else root.removeAttribute('data-narrow');

      menuBtn.setAttribute('aria-expanded', String(open));
      if (cfg.menuLabel) {
        menuBtn.removeAttribute('data-icon-only');
        menuBtn.removeAttribute('aria-label');
        menuLabelEl.style.display = '';
        wordOpen.setAttribute('aria-hidden', String(open));
        wordClose.setAttribute('aria-hidden', String(!open));
      } else {
        menuBtn.setAttribute('data-icon-only', '');
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menuLabelEl.style.display = 'none';
      }

      content.setAttribute('aria-hidden', String(!open));
      interactiveEls.forEach(el => {
        if (open) el.removeAttribute('tabindex');
        else el.setAttribute('tabindex', '-1');
      });
      if (wideCtaEl) {
        if (open) wideCtaEl.removeAttribute('tabindex');
        else wideCtaEl.setAttribute('tabindex', '-1');
      }
    };

    const rebuildContent = () => {
      bar.innerHTML = '';
      bar.appendChild(menuBtn);

      if (cfg.logo || cfg.logoText) {
        logoEl = document.createElement('a');
        logoEl.href = cfg.logoHref || '#';
        logoEl.className = 'card-nav__logo';
        logoEl.setAttribute('aria-label', cfg.logoAlt || 'Logo');
        if (cfg.logo instanceof Element) {
          logoEl.appendChild(cfg.logo);
        } else if (typeof cfg.logo === 'string') {
          const img = document.createElement('img');
          img.src = cfg.logo;
          img.alt = '';
          img.draggable = false;
          logoEl.appendChild(img);
        } else {
          const span = document.createElement('span');
          span.className = 'card-nav__logo-text';
          span.textContent = cfg.logoText;
          logoEl.appendChild(span);
        }
        logoEl.addEventListener('click', event => {
          if (logoEl.getAttribute('href')?.startsWith('#')) {
            scrollToHash(logoEl.getAttribute('href'), event);
          }
          setOpen(false);
        });
        bar.appendChild(logoEl);
      }

      barCtaEl = null;
      wideCtaEl = null;
      wideCtaHolder.innerHTML = '';

      if (cfg.cta) {
        barCtaEl = createAnchor(cfg.cta, 'card-nav__cta', event => {
          cfg.cta.onClick?.(event);
          setOpen(false);
        });
        barCtaEl.textContent = cfg.cta.label;
        bar.appendChild(barCtaEl);

        wideCtaEl = createAnchor(cfg.cta, 'card-nav__cta card-nav__cta--wide', event => {
          cfg.cta.onClick?.(event);
          setOpen(false);
        });
        wideCtaEl.textContent = cfg.cta.label;
        wideCtaHolder.appendChild(wideCtaEl);
      }

      cardsWrap.innerHTML = '';
      cardEls = [];
      interactiveEls = [];

      const list = Array.isArray(cfg.items) && cfg.items.length ? cfg.items : DEFAULT_ITEMS;
      list.forEach(item => {
        const card = document.createElement('div');
        card.className = 'card-nav__card';
        if (item.bgColor) {
          card.setAttribute('data-tinted', '');
          card.style.background = item.bgColor;
          if (item.textColor) card.style.color = item.textColor;
        }

        const head = document.createElement('div');
        head.className = 'card-nav__card-head';
        const labelEl = document.createElement('span');
        labelEl.className = 'card-nav__label';
        labelEl.textContent = item.label;
        head.appendChild(labelEl);

        if (item.description) {
          const descEl = document.createElement('p');
          descEl.className = 'card-nav__description';
          descEl.textContent = item.description;
          head.appendChild(descEl);
        }
        card.appendChild(head);

        const linksList = document.createElement('ul');
        linksList.className = 'card-nav__links';
        (item.links || []).forEach(link => {
          const li = document.createElement('li');
          const a = createAnchor(link, 'card-nav__link', event => {
            cfg.onLinkClick?.(link, item, event);
            setOpen(false);
          });

          const arrowWrap = document.createElement('span');
          arrowWrap.className = 'card-nav__arrow';
          arrowWrap.setAttribute('aria-hidden', 'true');
          arrowWrap.appendChild(createArrowSvg('card-nav__arrow-icon card-nav__arrow-icon--out'));
          arrowWrap.appendChild(createArrowSvg('card-nav__arrow-icon card-nav__arrow-icon--in'));

          a.appendChild(arrowWrap);
          a.appendChild(document.createTextNode(link.label));
          interactiveEls.push(a);
          li.appendChild(a);
          linksList.appendChild(li);
        });

        card.appendChild(linksList);
        cardsWrap.appendChild(card);
        cardEls.push(card);
      });

      syncCtaPlacement();
      syncOpenAttrs();
    };

    const syncCtaPlacement = () => {
      if (barCtaEl) barCtaEl.style.display = narrow ? 'none' : '';
      wideCtaHolder.style.display = cfg.cta && narrow ? '' : 'none';
    };

    syncVars();
    rebuildContent();
    host.innerHTML = '';
    host.appendChild(root);

    /* ── Spring animation engine ─────────────────────────────── */
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const state = {
      p: open ? 1 : 0,
      v: 0,
      height: content.offsetHeight,
      bar: 60
    };
    let raf = 0;
    let last = 0;

    const render = () => {
      const stagger = clamp(Number(cfg.stagger ?? 0.12), 0, 0.3);
      state.bar = parseFloat(getComputedStyle(panel).getPropertyValue('--cn-bar')) || 60;
      panel.style.height = `${state.bar + Math.max(0, state.p) * state.height}px`;

      const animCards = narrow && wideCtaEl ? cardEls.concat([wideCtaHolder]) : cardEls;
      const count = animCards.length;
      const lag = count > 1 ? Math.min(stagger, 0.7 / (count - 1)) : 0;
      const span = 1 - lag * (count - 1);

      animCards.forEach((card, index) => {
        const local = clamp((state.p - index * lag) / Math.max(span, 0.05), 0, 1);
        const e = easeOut(local);
        if (cfg.cardEffect === 'unfold') {
          card.style.transform = `translateY(${(1 - e) * -10}px) rotateX(${(1 - e) * -72}deg)`;
          card.style.opacity = `${clamp(local * 1.8, 0, 1)}`;
          card.style.filter = '';
        } else if (cfg.cardEffect === 'fade') {
          card.style.transform = `translateY(${(1 - e) * 6}px)`;
          card.style.opacity = `${e}`;
          card.style.filter = e < 0.999 ? `blur(${(1 - e) * 6}px)` : '';
        } else {
          card.style.transform = `translateY(${(1 - e) * 26}px) scale(${0.97 + 0.03 * e})`;
          card.style.opacity = `${e}`;
          card.style.filter = '';
        }
      });
    };

    const tick = now => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = open ? 1 : 0;
      const speed = clamp(Number(cfg.speed ?? 1), 0.2, 3);
      const bounce = clamp(Number(cfg.bounce ?? 0.2), 0, 1);

      if (reduce) {
        state.p = target;
        state.v = 0;
      } else {
        const k = 160 * speed * speed;
        const zeta = open ? 1 - 0.68 * bounce : 1;
        const steps = Math.ceil(dt / (1 / 240));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          state.v += (-k * (state.p - target) - 2 * zeta * Math.sqrt(k) * state.v) * h;
          state.p += state.v * h;
        }
      }

      const done = Math.abs(state.p - target) < 0.0005 && Math.abs(state.v) < 0.002;
      if (done) {
        state.p = target;
        state.v = 0;
      }
      render();
      if (done && target === 0) {
        shown = false;
        syncOpenAttrs();
      }
      if (!done) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const refresh = () => {
      state.height = content.offsetHeight;
      render();
    };

    function setOpen(next) {
      const nextVal = Boolean(next);
      if (nextVal === open) return;
      open = nextVal;
      if (open) shown = true;
      syncOpenAttrs();
      refresh();
      wake();
      cfg.onOpenChange?.(open);
    }

    const onMenuClick = () => setOpen(!open);
    menuBtn.addEventListener('click', onMenuClick);

    const onPointerEnter = event => {
      if (cfg.openOn !== 'hover' || event.pointerType === 'touch') return;
      window.clearTimeout(leaveTimer);
      setOpen(true);
    };

    const onPointerLeave = event => {
      if (cfg.openOn !== 'hover' || event.pointerType === 'touch') return;
      window.clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(() => setOpen(false), 160);
    };

    root.addEventListener('pointerenter', onPointerEnter);
    root.addEventListener('pointerleave', onPointerLeave);

    const onDocPointerDown = event => {
      if (!open) return;
      const target = event.target;
      if (target instanceof Node && root.contains(target)) return;
      setOpen(false);
    };

    const onDocKeyDown = event => {
      if (!open || event.key !== 'Escape') return;
      setOpen(false);
      menuBtn.focus();
    };

    document.addEventListener('pointerdown', onDocPointerDown);
    document.addEventListener('keydown', onDocKeyDown);

    const measureNarrow = () => {
      const nextNarrow = root.offsetWidth < NARROW;
      if (nextNarrow !== narrow) {
        narrow = nextNarrow;
        syncCtaPlacement();
        syncOpenAttrs();
        refresh();
      }
    };

    const rootObserver = new ResizeObserver(measureNarrow);
    rootObserver.observe(root);

    const contentObserver = new ResizeObserver(() => {
      state.height = content.offsetHeight;
      render();
    });
    contentObserver.observe(content);

    measureNarrow();
    refresh();

    /* Intro unroll animation */
    if (cfg.intro && !reduce && typeof panel.animate === 'function') {
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 18;
      panel.animate(
        [
          { clipPath: `inset(0px ${Math.max(0, (width - height) / 2)}px round ${height / 2}px)`, opacity: 0 },
          { clipPath: `inset(0px 0px round ${radius}px)`, opacity: 1 }
        ],
        { duration: 820, easing: EASE_OUT, fill: 'backwards' }
      );
      Array.from(bar.children).forEach((child, index) => {
        child.animate(
          [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 560, delay: 220 + index * 70, easing: EASE_OUT, fill: 'backwards' }
        );
      });
    }

    return {
      open() {
        setOpen(true);
      },
      close() {
        setOpen(false);
      },
      toggle() {
        setOpen(!open);
      },
      update(nextOptions) {
        cfg = Object.assign({}, cfg, nextOptions || {});
        syncVars();
        if (nextOptions?.items || nextOptions?.cta || nextOptions?.logo || nextOptions?.logoText) {
          rebuildContent();
        }
        syncOpenAttrs();
        refresh();
        wake();
      },
      destroy() {
        cancelAnimationFrame(raf);
        window.clearTimeout(leaveTimer);
        rootObserver.disconnect();
        contentObserver.disconnect();
        menuBtn.removeEventListener('click', onMenuClick);
        root.removeEventListener('pointerenter', onPointerEnter);
        root.removeEventListener('pointerleave', onPointerLeave);
        document.removeEventListener('pointerdown', onDocPointerDown);
        document.removeEventListener('keydown', onDocKeyDown);
        root.remove();
      }
    };
  }

  global.initCardNav = initCardNav;

  function autoMount() {
    const target = document.getElementById('card-nav-root');
    if (!target || global.__cardNavInstance) return;
    global.__cardNavInstance = initCardNav(target, {
      logoText: 'PORTFOLIO',
      logoAlt: 'Durdanta Chatterjee — Go to top',
      logoHref: '#hero',
      items: DEFAULT_ITEMS,
      cta: { label: 'Get in Touch', href: '#contact' },
      theme: 'dark',
      surface: 'glass',
      cardEffect: 'rise',
      openOn: 'click'
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  } else {
    autoMount();
  }
})(window);
