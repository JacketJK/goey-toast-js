/**
 * Goey Toast — Vanilla JS v2.1
 * Gooey morphing toast notifications for HTML/JavaScript with Stacking
 * Ported from https://github.com/anl331/goey-toast
 */
(function(root) {
  'use strict';
  const PH = 32;

  const ICONS = {
    default: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>',
    success: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4CAF50" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5"/></svg>',
    error: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E53935" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6m0-6l6 6"/></svg>',
    warning: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C49000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 20h20L12 2z"/><path d="M12 10v4m0 3h.01"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1E88E5" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>',
  };

  const CSS = `
  .goey-container{position:fixed;z-index:999999;pointer-events:none;inset:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',sans-serif}
  .goey-wrapper{pointer-events:auto;cursor:default;position:absolute;width:fit-content;opacity:0;will-change:transform,opacity;transition:transform .5s cubic-bezier(.34,1.56,.64,1),opacity .4s ease;--index:0;--offset:0px;--front-offset:calc(var(--index) * 14px);--scale:calc(1 - var(--index) * .05);z-index:calc(9999 - var(--index))}
  .goey-wrapper[data-visible="true"]{opacity:1}
  .goey-wrapper[data-visible="false"]{opacity:0;pointer-events:none}
  .goey-wrapper[data-entering="true"]{opacity:0!important;transform:translateY(24px) scale(.9)!important}
  .goey-container[data-position^="top"] .goey-wrapper[data-entering="true"]{transform:translateY(-24px) scale(.9)!important}
  .goey-container[data-position="bottom-center"] .goey-wrapper[data-entering="true"]{transform:translate(-50%,24px) scale(.9)!important}
  .goey-container[data-position="top-center"] .goey-wrapper[data-entering="true"]{transform:translate(-50%,-24px) scale(.9)!important}
  .goey-wrapper[data-exiting="true"]{opacity:0!important;transform:scale(.85)!important}
  .goey-container[data-position="bottom-right"] .goey-wrapper{bottom:0;right:0;transform:translateY(calc(var(--front-offset) * -1)) scale(var(--scale))}
  .goey-container[data-position="bottom-left"] .goey-wrapper{bottom:0;left:0;transform:translateY(calc(var(--front-offset) * -1)) scale(var(--scale))}
  .goey-container[data-position="top-right"] .goey-wrapper{top:0;right:0;transform:translateY(var(--front-offset)) scale(var(--scale))}
  .goey-container[data-position="top-left"] .goey-wrapper{top:0;left:0;transform:translateY(var(--front-offset)) scale(var(--scale))}
  .goey-container[data-position="bottom-center"] .goey-wrapper{bottom:0;left:50%;transform:translate(-50%,calc(var(--front-offset) * -1)) scale(var(--scale))}
  .goey-container[data-position="top-center"] .goey-wrapper{top:0;left:50%;transform:translate(-50%,var(--front-offset)) scale(var(--scale))}
  .goey-container:hover .goey-wrapper{--scale:1}
  .goey-container[data-position^="bottom"]:hover .goey-wrapper{transform:translateY(calc(var(--offset) * -1)) scale(var(--scale))}
  .goey-container[data-position^="top"]:hover .goey-wrapper{transform:translateY(var(--offset)) scale(var(--scale))}
  .goey-container[data-position="bottom-center"]:hover .goey-wrapper{transform:translate(-50%,calc(var(--offset) * -1)) scale(var(--scale))}
  .goey-container[data-position="top-center"]:hover .goey-wrapper{transform:translate(-50%,var(--offset)) scale(var(--scale))}
  .goey-blobSvg{position:absolute;top:0;left:0;overflow:visible;pointer-events:none;filter:drop-shadow(0 4px 12px rgba(0,0,0,.06)) drop-shadow(0 1px 4px rgba(0,0,0,.04))}
  .goey-content{position:relative;z-index:1;transition:padding .35s cubic-bezier(.4,0,.2,1)}
  .goey-contentCompact{padding:7px 10px}
  .goey-contentExpanded{padding:7px 10px 16px 10px;min-width:300px;max-width:380px}
  .goey-header{display:inline-flex;align-items:center;gap:8px;color:inherit}
  .goey-header>.goey-title,.goey-header>.goey-timestamp{min-width:0;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
  .goey-header>.goey-timestamp{margin-left:auto}
  .goey-iconWrapper{display:flex;align-items:center;justify-content:center;flex-shrink:0;width:18px;height:18px;line-height:0}
  .goey-title{font-size:12px;font-weight:700;line-height:1;white-space:nowrap;color:inherit;padding:0 4px 0 2px}
  .goey-titleDefault{color:#555}
  .goey-titleSuccess{color:#4CAF50}
  .goey-titleError{color:#E53935}
  .goey-titleWarning{color:#C49000}
  .goey-titleInfo{color:#1E88E5}
  .goey-timestamp{font-size:11px;font-weight:400;color:#999;white-space:nowrap;line-height:1;padding-left:6px}
  .goey-description{font-size:13px;font-weight:400;color:#444;line-height:1.55;margin-top:16px;overflow:hidden;opacity:0;transform:translateY(8px) scale(.98)}
  .goey-actionWrapper{margin-top:12px;overflow:hidden;opacity:0;transform:translateY(8px) scale(.98)}
  .goey-wrapper.goey-is-expanding .goey-description{animation:goeyBounceIn .6s cubic-bezier(.34,1.56,.64,1) forwards;animation-delay:.15s}
  .goey-wrapper.goey-is-expanding .goey-actionWrapper{animation:goeyBounceIn .6s cubic-bezier(.34,1.56,.64,1) forwards;animation-delay:.22s}
  @keyframes goeyBounceIn{0%{opacity:0;transform:translateY(12px) scale(.96)}100%{opacity:1;transform:translateY(0) scale(1)}}
  .goey-actionButton{display:block;box-sizing:border-box;width:100%;border:none;border-radius:999px;padding:10px 20px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;text-align:center;outline:none;-webkit-tap-highlight-color:transparent;transition:background .15s ease}
  .goey-actionButton:focus:not(:focus-visible){outline:none}
  .goey-actionButton:focus-visible{outline:2px solid currentColor;outline-offset:2px}
  .goey-actionDefault{background:#E8E8E8;color:#555}
  .goey-actionDefault:hover{background:#DCDCDC}
  .goey-actionDefault:active{background:#D0D0D0}
  .goey-actionSuccess{background:#C8E6C9;color:#4CAF50}
  .goey-actionSuccess:hover{background:#A5D6A7}
  .goey-actionSuccess:active{background:#81C784}
  .goey-actionError{background:#FFCDD2;color:#E53935}
  .goey-actionError:hover{background:#EF9A9A}
  .goey-actionError:active{background:#E57373}
  .goey-actionWarning{background:#FFECB3;color:#C49000}
  .goey-actionWarning:hover{background:#FFE082}
  .goey-actionWarning:active{background:#FFD54F}
  .goey-actionInfo{background:#BBDEFB;color:#1E88E5}
  .goey-actionInfo:hover{background:#90CAF9}
  .goey-actionInfo:active{background:#64B5F6}
  .goey-progressWrapper{margin-top:10px;overflow:hidden;border-radius:2px;height:3px;background:rgba(0,0,0,.06)}
  .goey-progressBar{height:100%;border-radius:2px;transform-origin:left center;animation:goey-progress-shrink var(--goey-progress-duration,4000ms) linear forwards;animation-play-state:running}
  .goey-progressPaused .goey-progressBar{animation-play-state:paused}
  @keyframes goey-progress-shrink{from{transform:scaleX(1)}to{transform:scaleX(0)}}
  .goey-progressDefault{background:#999}
  .goey-progressSuccess{background:#4CAF50}
  .goey-progressError{background:#E53935}
  .goey-progressWarning{background:#C49000}
  .goey-progressInfo{background:#1E88E5}
  .goey-closeButton{position:absolute;top:-6px;right:-6px;z-index:2;display:flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:1.5px solid #ddd;border-radius:50%;background:#fff;color:#444;cursor:pointer;opacity:0;transition:opacity .15s ease,transform .15s ease;pointer-events:none;outline:none;-webkit-tap-highlight-color:transparent;font-size:11px;line-height:1}
  .goey-wrapper:hover .goey-closeButton,.goey-wrapper:focus-within .goey-closeButton{opacity:1;pointer-events:auto}
  .goey-closeButton:hover{transform:scale(1.15)}
  .goey-closeButton:active{transform:scale(.95)}
  .goey-spinner{animation:goey-spin 1s linear infinite}
  @keyframes goey-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  .goey-wrapper[data-theme="dark"] .goey-blobSvg{filter:drop-shadow(0 4px 12px rgba(0,0,0,.3)) drop-shadow(0 1px 4px rgba(0,0,0,.2))}
  .goey-wrapper[data-theme="dark"] .goey-titleDefault{color:#ccc}
  .goey-wrapper[data-theme="dark"] .goey-titleSuccess{color:#66BB6A}
  .goey-wrapper[data-theme="dark"] .goey-titleError{color:#EF5350}
  .goey-wrapper[data-theme="dark"] .goey-titleWarning{color:#FFB300}
  .goey-wrapper[data-theme="dark"] .goey-titleInfo{color:#42A5F5}
  .goey-wrapper[data-theme="dark"] .goey-timestamp{color:#777}
  .goey-wrapper[data-theme="dark"] .goey-description{color:#e0e0e0}
  .goey-wrapper[data-theme="dark"] .goey-actionDefault{background:#3a3a3a;color:#ccc}
  .goey-wrapper[data-theme="dark"] .goey-actionDefault:hover{background:#444}
  .goey-wrapper[data-theme="dark"] .goey-actionSuccess{background:#1b5e20;color:#66BB6A}
  .goey-wrapper[data-theme="dark"] .goey-actionSuccess:hover{background:#2e7d32}
  .goey-wrapper[data-theme="dark"] .goey-actionError{background:#b71c1c;color:#EF5350}
  .goey-wrapper[data-theme="dark"] .goey-actionError:hover{background:#c62828}
  .goey-wrapper[data-theme="dark"] .goey-actionWarning{background:#4a3800;color:#FFB300}
  .goey-wrapper[data-theme="dark"] .goey-actionWarning:hover{background:#5c4600}
  .goey-wrapper[data-theme="dark"] .goey-actionInfo{background:#0d47a1;color:#42A5F5}
  .goey-wrapper[data-theme="dark"] .goey-actionInfo:hover{background:#1565c0}
  .goey-wrapper[data-theme="dark"] .goey-progressWrapper{background:rgba(255,255,255,.1)}
  .goey-wrapper[data-theme="dark"] .goey-progressDefault{background:#888}
  .goey-wrapper[data-theme="dark"] .goey-progressSuccess{background:#66BB6A}
  .goey-wrapper[data-theme="dark"] .goey-progressError{background:#EF5350}
  .goey-wrapper[data-theme="dark"] .goey-progressWarning{background:#FFB300}
  .goey-wrapper[data-theme="dark"] .goey-progressInfo{background:#42A5F5}
  .goey-wrapper[data-theme="dark"] .goey-closeButton{background:#2a2a2a;border-color:#555;color:#e0e0e0}
  @media only screen and (max-width:600px){.goey-container{inset:16px}}
  `;

  // Inject CSS
  if (typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.id = 'goey-toast-styles';
    style.textContent = CSS;
    document.head.appendChild(style);
  }


  function springAnimate(from, to, opts) {
    const dur = (opts.duration || 0.6) * 1000;
    const bounce = opts.bounce != null ? opts.bounce : 0.35;
    const onUpdate = opts.onUpdate || (() => {});
    const onComplete = opts.onComplete || (() => {});
    let start = null, cancelled = false, rafId = 0;

    function tick(ts) {
      if (cancelled) return;
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      let t;
      if (bounce > 0.01) {
        const freq = Math.PI * (2.5 + bounce * 8);
        const damp = 3 + (1 - bounce) * 8;
        t = 1 - Math.exp(-damp * p) * Math.cos(freq * p);
        if (p > 0.85) t = t * (1 - p) / 0.15 + 1 * ((p - 0.85) / 0.15);
        if (p >= 1) t = 1;
      } else {
        t = 1 - Math.pow(1 - p, 3);
      }
      onUpdate(from + (to - from) * t);
      if (p < 1) { rafId = requestAnimationFrame(tick); }
      else { onUpdate(to); onComplete(); }
    }
    rafId = requestAnimationFrame(tick);
    return { stop() { cancelled = true; cancelAnimationFrame(rafId); } };
  }

  function easeAnimate(from, to, durationMs, onUpdate, onComplete) {
    let start = null, cancelled = false, rafId = 0;
    function tick(ts) {
      if (cancelled) return;
      if (!start) start = ts;
      const p = Math.min((ts - start) / durationMs, 1);
      const t = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      onUpdate(from + (to - from) * t);
      if (p < 1) rafId = requestAnimationFrame(tick);
      else { onUpdate(to); if (onComplete) onComplete(); }
    }
    rafId = requestAnimationFrame(tick);
    return { stop() { cancelled = true; cancelAnimationFrame(rafId); } };
  }

  function morphPath(pw, bw, th, t) {
    const pr = PH / 2, pillW = Math.min(pw, bw);
    const bodyH = PH + (th - PH) * t;
    if (t <= 0 || bodyH - PH < 8) {
      return `M 0,${pr} A ${pr},${pr} 0 0 1 ${pr},0 H ${pillW-pr} A ${pr},${pr} 0 0 1 ${pillW},${pr} A ${pr},${pr} 0 0 1 ${pillW-pr},${PH} H ${pr} A ${pr},${pr} 0 0 1 0,${pr} Z`;
    }
    const curve = 14 * t;
    const cr = Math.min(16, (bodyH - PH) * 0.45);
    const bodyW = pillW + (bw - pillW) * t;
    const bodyTop = PH - curve;
    const qEndX = Math.min(pillW + curve, bodyW - cr);
    return `M 0,${pr} A ${pr},${pr} 0 0 1 ${pr},0 H ${pillW-pr} A ${pr},${pr} 0 0 1 ${pillW},${pr} L ${pillW},${bodyTop} Q ${pillW},${bodyTop+curve} ${qEndX},${bodyTop+curve} H ${bodyW-cr} A ${cr},${cr} 0 0 1 ${bodyW},${bodyTop+curve+cr} L ${bodyW},${bodyH-cr} A ${cr},${cr} 0 0 1 ${bodyW-cr},${bodyH} H ${cr} A ${cr},${cr} 0 0 1 0,${bodyH-cr} Z`;
  }

  let _toastId = 0, _containerEl = null;
  const _config = { position: 'bottom-right', theme: 'light', maxToasts: 3, duration: 4000 };
  const _toasts = new Map();

  function _ensureContainer() {
    if (_containerEl && document.body.contains(_containerEl)) return _containerEl;
    _containerEl = document.createElement('div');
    _containerEl.className = 'goey-container';
    _containerEl.setAttribute('data-position', _config.position);
    
    // Hover logic for stacking
    _containerEl.addEventListener('mouseenter', () => {
      _containerEl.setAttribute('data-expanded', 'true');
    });
    _containerEl.addEventListener('mouseleave', () => {
      _containerEl.removeAttribute('data-expanded');
    });

    document.body.appendChild(_containerEl);
    return _containerEl;
  }

  function _cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function _time(d) { return d.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }); }

  function _setSvgSize(svg, w, h) {
    svg.setAttribute('width', w + 2);
    svg.setAttribute('height', h + 2);
    svg.setAttribute('viewBox', `-1 -1 ${w+2} ${h+2}`);
  }

  function _triggerSquish(el, compressY, expandX) {
    compressY = compressY || 0.08;
    expandX = expandX || 0.04;
    return springAnimate(0, 1, {
      duration: 0.45,
      bounce: 0.5,
      onUpdate(v) {
        const i = Math.sin(Math.min(v, 1) * Math.PI);
        // Note: transform overrides stacking position. 
        // We apply it via a CSS variable so we don't break CSS translations
        el.style.setProperty('--squish-scale', `${1 + expandX * i}, ${1 - compressY * i}`);
      },
      onComplete() {
        el.style.removeProperty('--squish-scale');
      }
    });
  }

  function _triggerShake(el) {
    return easeAnimate(0, 1, 400, (v) => {
      const decay = 1 - v;
      const shake = Math.sin(v * Math.PI * 6) * decay * 4;
      el.style.setProperty('--shake-x', `${shake}px`);
    }, () => { el.style.removeProperty('--shake-x'); });
  }

  function _createToastEl(id, title, type, options) {
    const theme = options.theme || _config.theme;
    const fillColor = options.fillColor || (theme === 'dark' ? '#1a1a1a' : '#ffffff');
    const borderColor = options.borderColor || (theme === 'dark' ? '#333' : '#e8e8e8');
    const borderWidth = options.borderWidth != null ? options.borderWidth : 1.5;
    const hasDesc = !!options.description;
    const hasAction = !!options.action;
    const isExpanded = hasDesc || hasAction;
    const showTimestamp = options.showTimestamp !== false;
    const showProgress = options.showProgress || false;
    const duration = options.duration || _config.duration;
    const iconHtml = options.icon || ICONS[type] || ICONS.default;

    const wrapper = document.createElement('div');
    wrapper.className = 'goey-wrapper';
    wrapper.setAttribute('data-theme', theme);
    wrapper.setAttribute('data-toast-id', id);

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'goey-blobSvg');
    const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathEl.setAttribute('fill', fillColor);
    pathEl.setAttribute('stroke', borderColor);
    pathEl.setAttribute('stroke-width', borderWidth);
    svg.appendChild(pathEl);
    wrapper.appendChild(svg);

    const content = document.createElement('div');
    content.className = 'goey-content ' + (isExpanded ? 'goey-contentExpanded' : 'goey-contentCompact');

    const header = document.createElement('div');
    header.className = 'goey-header';
    const iconWrap = document.createElement('span');
    iconWrap.className = 'goey-iconWrapper';
    iconWrap.innerHTML = iconHtml;
    header.appendChild(iconWrap);
    const titleEl = document.createElement('span');
    titleEl.className = `goey-title goey-title${_cap(type)}`;
    titleEl.textContent = title;
    header.appendChild(titleEl);
    if (showTimestamp) {
      const ts = document.createElement('span');
      ts.className = 'goey-timestamp';
      ts.textContent = _time(new Date());
      header.appendChild(ts);
    }
    content.appendChild(header);

    if (hasDesc) {
      const desc = document.createElement('div');
      desc.className = 'goey-description';
      if (typeof options.description === 'string') desc.textContent = options.description;
      else desc.appendChild(options.description);
      content.appendChild(desc);
    }

    if (hasAction) {
      const aw = document.createElement('div');
      aw.className = 'goey-actionWrapper';
      const btn = document.createElement('button');
      btn.className = `goey-actionButton goey-action${_cap(type)}`;
      btn.textContent = options.action.label;
      btn.addEventListener('click', () => {
        if (options.action.onClick) options.action.onClick();
        if (options.action.successLabel) {
          btn.textContent = options.action.successLabel;
          btn.className = 'goey-actionButton goey-actionSuccess';
          setTimeout(() => gooeyToast.dismiss(id), 1200);
        } else {
          gooeyToast.dismiss(id);
        }
      });
      aw.appendChild(btn);
      content.appendChild(aw);
    }

    if (showProgress && isExpanded) {
      const pw = document.createElement('div');
      pw.className = 'goey-progressWrapper';
      const bar = document.createElement('div');
      bar.className = `goey-progressBar goey-progress${_cap(type)}`;
      bar.style.setProperty('--goey-progress-duration', duration + 'ms');
      pw.appendChild(bar);
      content.appendChild(pw);
    }

    wrapper.appendChild(content);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'goey-closeButton';
    closeBtn.innerHTML = '✕';
    closeBtn.addEventListener('click', (e) => { e.stopPropagation(); gooeyToast.dismiss(id); });
    wrapper.appendChild(closeBtn);

    wrapper.addEventListener('mouseenter', () => {
      const d = _toasts.get(id);
      if (d && d.timer) { clearTimeout(d.timer); d.timer = null; d.remaining = Math.max(0, d.remaining - (Date.now() - d.timerStart)); }
      const pb = wrapper.querySelector('.goey-progressWrapper');
      if (pb) pb.classList.add('goey-progressPaused');
    });
    wrapper.addEventListener('mouseleave', () => {
      const d = _toasts.get(id);
      if (d && d.remaining > 0 && !d.dismissing) { d.timerStart = Date.now(); d.timer = setTimeout(() => gooeyToast.dismiss(id), d.remaining); }
      const pb = wrapper.querySelector('.goey-progressWrapper');
      if (pb) pb.classList.remove('goey-progressPaused');
    });

    return { wrapper, svg, pathEl, content, header };
  }

  function _measure(data) {
    const { wrapper, content, header } = data;
    const sw = wrapper.style.width, so = content.style.overflow, sm = content.style.maxHeight, sc = content.style.width;
    wrapper.style.width = ''; content.style.overflow = ''; content.style.maxHeight = ''; content.style.width = '';
    const cs = getComputedStyle(content);
    const px = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const pw = header.offsetWidth + px, bw = content.offsetWidth, th = content.offsetHeight;
    wrapper.style.width = sw; content.style.overflow = so; content.style.maxHeight = sm; content.style.width = sc;
    return { pw, bw, th };
  }

  function _updateStack() {
    if (!_containerEl) return;
    const active = Array.from(_toasts.values())
      .filter(t => !t.dismissing)
      .reverse(); // newest first

    let currentOffset = 0;
    active.forEach((t, i) => {
      t.wrapper.style.setProperty('--index', i);
      t.wrapper.style.setProperty('--offset', currentOffset + 'px');
      
      if (i < _config.maxToasts) {
        t.wrapper.setAttribute('data-visible', 'true');
      } else {
        t.wrapper.setAttribute('data-visible', 'false');
      }

      currentOffset += (t.currentHeight || PH) + 14;
    });
  }

  function _initToast(id) {
    const data = _toasts.get(id);
    if (!data) return;
    const { wrapper, svg, pathEl, content } = data;

    const dims = _measure(data);
    data.dims = dims;
    const { pw, bw, th } = dims;
    const pillW = Math.min(pw, bw);

    wrapper.style.width = pillW + 'px';
    content.style.overflow = 'hidden';
    content.style.maxHeight = PH + 'px';
    _setSvgSize(svg, pillW, PH);
    pathEl.setAttribute('d', morphPath(pw, bw, PH, 0));

    data.currentHeight = PH;
    _updateStack();

    // Trigger CSS entry animation
    wrapper.removeAttribute('data-entering');

    if (data.isExpanded) {
      setTimeout(() => _morphExpand(id), 500);
    }

    if (data.type === 'error') {
      setTimeout(() => _triggerShake(wrapper), 200);
    }
  }

  function _morphExpand(id) {
    const data = _toasts.get(id);
    if (!data || data.dismissing) return;
    const { wrapper, svg, pathEl, content, dims } = data;
    const { pw, bw, th } = dims;
    const pillW = Math.min(pw, bw);

    wrapper.classList.add('goey-is-expanding');

    data.morphCtrl = springAnimate(0, 1, {
      duration: 0.75,
      bounce: 0.28,
      onUpdate(t) {
        t = Math.max(0, Math.min(1, t));
        const w = pillW + (bw - pillW) * t;
        const h = PH + (th - PH) * t;
        wrapper.style.width = w + 'px';
        content.style.maxHeight = h + 'px';
        _setSvgSize(svg, w, h);
        pathEl.setAttribute('d', morphPath(pw, bw, th, t));
        
        data.currentHeight = h;
        _updateStack();
      },
      onComplete() {
        wrapper.style.width = '';
        content.style.overflow = '';
        content.style.maxHeight = '';
        content.style.width = '';
        _setSvgSize(svg, bw, th);
        pathEl.setAttribute('d', morphPath(pw, bw, th, 1));
        
        data.currentHeight = th;
        _updateStack();
      }
    });
  }

  function _morphCollapse(id, callback) {
    const data = _toasts.get(id);
    if (!data || !data.isExpanded || !data.dims) { callback(); return; }
    const { wrapper, svg, pathEl, content, dims } = data;
    const { pw, bw, th } = dims;
    const pillW = Math.min(pw, bw);
    
    if (data.morphCtrl) data.morphCtrl.stop();
    wrapper.classList.remove('goey-is-expanding');

    data.morphCtrl = easeAnimate(1, 0, 550, (t) => {
      t = Math.max(0, Math.min(1, t));
      const w = pillW + (bw - pillW) * t;
      const h = PH + (th - PH) * t;
      wrapper.style.width = w + 'px';
      content.style.overflow = 'hidden';
      content.style.maxHeight = h + 'px';
      _setSvgSize(svg, w, h);
      pathEl.setAttribute('d', morphPath(pw, bw, th, t));
      
      data.currentHeight = h;
      _updateStack();
    }, callback);
  }

  function gooeyToast(title, options) { return _createToast(title, 'default', options); }

  function _createToast(title, type, options) {
    options = options || {};
    const id = options.id || ++_toastId;
    const container = _ensureContainer();
    const duration = options.duration || _config.duration;
    const isExpanded = !!(options.description || options.action);
    const els = _createToastEl(id, title, type, options);
    
    // Set initial entering state
    els.wrapper.setAttribute('data-entering', 'true');
    
    const data = { id, type, title, options, ...els, isExpanded, dims: null, currentHeight: PH, morphCtrl: null, dismissing: false, timer: null, timerStart: Date.now(), remaining: duration };
    _toasts.set(id, data);
    container.appendChild(els.wrapper);

    // Force layout to ensure transition runs
    void els.wrapper.offsetHeight;

    requestAnimationFrame(() => requestAnimationFrame(() => _initToast(id)));

    data.timer = setTimeout(() => gooeyToast.dismiss(id), duration);
    data.timerStart = Date.now();
    
    // Cleanup old if over limit
    const ids = Array.from(_toasts.keys());
    // Sonner actually keeps them in DOM but hides them. We will just remove them if over max * 2
    while (ids.length > _config.maxToasts + 3) gooeyToast.dismiss(ids.shift());

    if (options.onDismiss) data.onDismiss = options.onDismiss;
    if (options.onAutoClose) data.onAutoClose = options.onAutoClose;
    return id;
  }

  function _removeToast(id) {
    const data = _toasts.get(id);
    if (!data || data.dismissing) return;
    data.dismissing = true;
    if (data.timer) clearTimeout(data.timer);

    const finish = () => {
      data.wrapper.setAttribute('data-exiting', 'true');
      _updateStack(); // Let remaining toasts slide down
      
      setTimeout(() => {
        if (data.wrapper.parentNode) data.wrapper.parentNode.removeChild(data.wrapper);
        _toasts.delete(id);
        if (data.onDismiss) data.onDismiss(id);
        if (_toasts.size === 0 && _containerEl && _containerEl.parentNode) {
          _containerEl.parentNode.removeChild(_containerEl);
          _containerEl = null;
        }
      }, 400); // Wait for exit transition
    };

    if (data.isExpanded && data.dims) {
      _morphCollapse(id, finish);
    } else {
      finish();
    }
  }

  gooeyToast.success = (t, o) => _createToast(t, 'success', o);
  gooeyToast.error = (t, o) => _createToast(t, 'error', o);
  gooeyToast.warning = (t, o) => _createToast(t, 'warning', o);
  gooeyToast.info = (t, o) => _createToast(t, 'info', o);

  gooeyToast.promise = function(promise, pd) {
    const id = _createToast(pd.loading || 'Loading...', 'default', {
      icon: '<svg class="goey-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round"><path d="M12 2a10 10 0 0 1 10 10"/></svg>',
      duration: 999999,
    });
    promise.then((r) => {
      gooeyToast.dismiss(id);
      const st = typeof pd.success === 'function' ? pd.success(r) : pd.success;
      const so = {};
      if (pd.description && pd.description.success) so.description = typeof pd.description.success === 'function' ? pd.description.success(r) : pd.description.success;
      setTimeout(() => gooeyToast.success(st, so), 450);
    }).catch((e) => {
      gooeyToast.dismiss(id);
      const et = typeof pd.error === 'function' ? pd.error(e) : pd.error;
      const eo = {};
      if (pd.description && pd.description.error) eo.description = typeof pd.description.error === 'function' ? pd.description.error(e) : pd.description.error;
      setTimeout(() => gooeyToast.error(et, eo), 450);
    });
    return id;
  };

  gooeyToast.dismiss = function(f) {
    if (f === undefined || f === null) { for (const id of Array.from(_toasts.keys())) _removeToast(id); return; }
    if (typeof f === 'object' && f.type) {
      const types = Array.isArray(f.type) ? f.type : [f.type];
      for (const [id, d] of _toasts) if (types.includes(d.type)) _removeToast(id);
      return;
    }
    _removeToast(f);
  };

  gooeyToast.configure = function(o) {
    if (o.position) _config.position = o.position;
    if (o.theme) _config.theme = o.theme;
    if (o.maxToasts) _config.maxToasts = o.maxToasts;
    if (o.duration) _config.duration = o.duration;
    if (_containerEl) _containerEl.setAttribute('data-position', _config.position);
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { const ids = Array.from(_toasts.keys()); if (ids.length) _removeToast(ids[ids.length - 1]); }
  });

  root.gooeyToast = gooeyToast;
})(typeof window !== 'undefined' ? window : this);
