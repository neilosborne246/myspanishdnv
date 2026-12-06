/**
 * My Spanish DNV — GDPR Cookie Consent Banner
 * Self-contained, no dependencies.
 * Add to every page: <script src="/assets/cookie-consent.js" defer></script>
 *
 * Behaviour:
 *  - Shows banner on first visit (or after consent expires / is withdrawn).
 *  - "Accept" stores consent=granted in localStorage for 365 days and fires
 *    window.cookieConsentGranted so analytics/tag scripts can initialise.
 *  - "Decline" stores consent=denied for 60 days and fires
 *    window.cookieConsentDenied. Analytics scripts must check consent before loading.
 *  - A persistent "Cookie preferences" link can be added to the footer
 *    with class="cookie-prefs-link" — it will re-open the modal.
 *
 * Usage with Google Analytics / GTM:
 *   Add your GA initialisation inside the 'cookieConsentGranted' event listener
 *   OR use Google Consent Mode v2 and listen for that event.
 */

(function () {
  'use strict';

  var STORAGE_KEY = 'msdnv_cookie_consent';
  var CONSENT_DURATION_GRANTED = 365; // days
  var CONSENT_DURATION_DENIED  = 60;  // days

  /* ── Helpers ─────────────────────────────────────────────────── */

  function setConsent(value) {
    var expires = new Date();
    expires.setDate(expires.getDate() + (value === 'granted' ? CONSENT_DURATION_GRANTED : CONSENT_DURATION_DENIED));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ value: value, expires: expires.toISOString() }));
    } catch (e) {}
  }

  function getConsent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var stored = JSON.parse(raw);
      if (new Date(stored.expires) < new Date()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return stored.value;
    } catch (e) {
      return null;
    }
  }

  function dispatch(eventName) {
    try {
      window.dispatchEvent(new CustomEvent(eventName));
    } catch (e) {}
  }

  /* ── CSS ─────────────────────────────────────────────────────── */

  function injectStyles() {
    if (document.getElementById('msdnv-cookie-css')) return;
    var style = document.createElement('style');
    style.id = 'msdnv-cookie-css';
    style.textContent = [
      '#msdnv-cookie-banner{',
        'position:fixed;bottom:0;left:0;right:0;z-index:9999;',
        'background:#0c1930;color:#fff;',
        'padding:1.25rem 2rem;',
        'display:flex;align-items:center;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;',
        'border-top:1px solid rgba(255,255,255,0.08);',
        'font-family:\'Inter\',system-ui,sans-serif;font-size:0.85rem;line-height:1.55;',
        'box-shadow:0 -4px 24px rgba(0,0,0,0.35);',
        'transform:translateY(100%);transition:transform 0.35s ease;',
      '}',
      '#msdnv-cookie-banner.visible{transform:translateY(0);}',
      '#msdnv-cookie-banner p{margin:0;color:rgba(255,255,255,0.75);max-width:680px;}',
      '#msdnv-cookie-banner a{color:#facf39;text-decoration:underline;text-underline-offset:2px;}',
      '#msdnv-cookie-banner a:hover{color:#fff;}',
      '.msdnv-cookie-actions{display:flex;gap:0.75rem;flex-shrink:0;flex-wrap:wrap;}',
      '.msdnv-cookie-btn{',
        'display:inline-block;padding:0.55rem 1.25rem;border-radius:999px;',
        'font-size:0.82rem;font-weight:500;cursor:pointer;border:none;',
        'font-family:inherit;transition:background 0.2s,color 0.2s;white-space:nowrap;',
      '}',
      '.msdnv-cookie-btn-accept{background:#be0011;color:#fff;}',
      '.msdnv-cookie-btn-accept:hover{background:#8c000d;}',
      '.msdnv-cookie-btn-decline{background:transparent;color:rgba(255,255,255,0.6);border:1px solid rgba(255,255,255,0.2);}',
      '.msdnv-cookie-btn-decline:hover{color:#fff;border-color:rgba(255,255,255,0.5);}',
      '@media(max-width:640px){',
        '#msdnv-cookie-banner{flex-direction:column;align-items:flex-start;padding:1.25rem 1.25rem 1.5rem;}',
        '.msdnv-cookie-actions{width:100%;}',
        '.msdnv-cookie-btn{flex:1;text-align:center;}',
      '}'
    ].join('');
    document.head.appendChild(style);
  }

  /* ── Banner HTML ─────────────────────────────────────────────── */

  /* Banner text by page language (draft translations, native review pending; 2 Dec 2026).
     Only the visible text changes: storage key, expiry, events and Consent Mode code are unchanged.
     English pages (and any language not listed) keep the original English text. The policy pages
     are in English, so translated banners mark the links with the locale's "opens in English" note. */
  var BANNER_TEXT = {
    "es": {
      "text": "Usamos cookies para entender cómo utilizan los visitantes nuestro sitio y mejorar tu experiencia. Puedes aceptar o rechazar las cookies no esenciales.",
      "cookies": "Política de cookies",
      "privacy": "Política de privacidad",
      "note": "(Se abre en inglés)",
      "decline": "Rechazar",
      "accept": "Aceptar cookies",
      "label": "Consentimiento de cookies"
    },
    "fr": {
      "text": "Nous utilisons des cookies pour comprendre comment les visiteurs utilisent notre site et améliorer votre expérience. Vous pouvez accepter ou refuser les cookies non essentiels.",
      "cookies": "Politique relative aux cookies",
      "privacy": "Politique de confidentialité",
      "note": "(S’ouvre en anglais)",
      "decline": "Refuser",
      "accept": "Accepter les cookies",
      "label": "Consentement aux cookies"
    },
    "pt-BR": {
      "text": "Usamos cookies para entender como os visitantes usam nosso site e melhorar sua experiência. Você pode aceitar ou recusar os cookies não essenciais.",
      "cookies": "Política de cookies",
      "privacy": "Política de privacidade",
      "note": "(Abre em inglês)",
      "decline": "Recusar",
      "accept": "Aceitar cookies",
      "label": "Consentimento de cookies"
    },
    "zh-CN": {
      "text": "我们使用 Cookie 来了解访问者如何使用本网站，并改善您的体验。您可以接受或拒绝非必要 Cookie。",
      "cookies": "Cookie 政策",
      "privacy": "隐私政策",
      "note": "（以英语打开）",
      "decline": "拒绝",
      "accept": "接受 Cookie",
      "label": "Cookie 同意"
    },
    "zh-TW": {
      "text": "我們使用 Cookie 來了解訪客如何使用本網站，並改善您的體驗。您可以接受或拒絕非必要 Cookie。",
      "cookies": "Cookie 政策",
      "privacy": "隱私權政策",
      "note": "（以英語開啟）",
      "decline": "拒絕",
      "accept": "接受 Cookie",
      "label": "Cookie 同意"
    },
    "ru": {
      "text": "Мы используем файлы cookie, чтобы понимать, как посетители пользуются сайтом, и улучшать его работу. Вы можете принять или отклонить необязательные файлы cookie.",
      "cookies": "Политика использования файлов cookie",
      "privacy": "Политика конфиденциальности",
      "note": "(Откроется на английском языке)",
      "decline": "Отклонить",
      "accept": "Принять файлы cookie",
      "label": "Согласие на файлы cookie"
    },
    "ar": {
      "text": "نستخدم ملفات تعريف الارتباط لفهم كيفية استخدام الزوار لموقعنا وتحسين تجربتك. يمكنك قبول ملفات تعريف الارتباط غير الضرورية أو رفضها.",
      "cookies": "سياسة ملفات تعريف الارتباط",
      "privacy": "سياسة الخصوصية",
      "note": "(يفتح باللغة الإنجليزية)",
      "decline": "رفض",
      "accept": "قبول ملفات تعريف الارتباط",
      "label": "الموافقة على ملفات تعريف الارتباط"
    },
    "tr": {
      "text": "Ziyaretçilerin sitemizi nasıl kullandığını anlamak ve deneyiminizi iyileştirmek için çerezler kullanıyoruz. Zorunlu olmayan çerezleri kabul edebilir veya reddedebilirsiniz.",
      "cookies": "Çerez politikası",
      "privacy": "Gizlilik politikası",
      "note": "(İngilizce açılır)",
      "decline": "Reddet",
      "accept": "Çerezleri kabul et",
      "label": "Çerez onayı"
    },
    "fa": {
      "text": "ما از کوکی‌ها استفاده می‌کنیم تا بفهمیم بازدیدکنندگان چگونه از سایت ما استفاده می‌کنند و تجربهٔ شما را بهتر کنیم. می‌توانید کوکی‌های غیرضروری را بپذیرید یا رد کنید.",
      "cookies": "سیاست کوکی‌ها",
      "privacy": "سیاست حفظ حریم خصوصی",
      "note": "(به زبان انگلیسی باز می‌شود)",
      "decline": "رد کردن",
      "accept": "پذیرش کوکی‌ها",
      "label": "رضایت کوکی"
    }
  };

  function bannerText() {
    var lang = (document.documentElement.getAttribute('lang') || '').trim();
    if (BANNER_TEXT[lang]) return BANNER_TEXT[lang];
    var base = lang.split('-')[0].toLowerCase();
    return BANNER_TEXT[base] || null;
  }

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildBanner() {
    var t = bannerText();
    var banner = document.createElement('div');
    banner.id = 'msdnv-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', t ? t.label : 'Cookie consent');
    banner.setAttribute('aria-live', 'polite');
    banner.innerHTML = t ?
      ('<p>' + esc(t.text) + ' ' +
        '<a href="/legal/cookie-policy/" rel="noopener">' + esc(t.cookies) + '</a> <span class="msdnv-cookie-en">' + esc(t.note) + '</span> &nbsp;·&nbsp; ' +
        '<a href="/legal/privacy-policy/" rel="noopener">' + esc(t.privacy) + '</a> <span class="msdnv-cookie-en">' + esc(t.note) + '</span>' +
      '</p>' +
      '<div class="msdnv-cookie-actions">' +
        '<button class="msdnv-cookie-btn msdnv-cookie-btn-decline" id="msdnv-cookie-decline">' + esc(t.decline) + '</button>' +
        '<button class="msdnv-cookie-btn msdnv-cookie-btn-accept" id="msdnv-cookie-accept">' + esc(t.accept) + '</button>' +
      '</div>') :
      '<p>' +
        'We use cookies to understand how visitors use our site and to improve your experience. ' +
        'You can accept or decline non-essential cookies. ' +
        '<a href="/legal/cookie-policy/" rel="noopener">Cookie policy</a> &nbsp;·&nbsp; ' +
        '<a href="/legal/privacy-policy/" rel="noopener">Privacy policy</a>' +
      '</p>' +
      '<div class="msdnv-cookie-actions">' +
        '<button class="msdnv-cookie-btn msdnv-cookie-btn-decline" id="msdnv-cookie-decline">Decline</button>' +
        '<button class="msdnv-cookie-btn msdnv-cookie-btn-accept" id="msdnv-cookie-accept">Accept cookies</button>' +
      '</div>';
    return banner;
  }

  /* ── Show / Hide ─────────────────────────────────────────────── */

  function showBanner() {
    injectStyles();
    var banner = document.getElementById('msdnv-cookie-banner');
    if (!banner) {
      banner = buildBanner();
      document.body.appendChild(banner);
      document.getElementById('msdnv-cookie-accept').addEventListener('click', onAccept);
      document.getElementById('msdnv-cookie-decline').addEventListener('click', onDecline);
    }
    // Slight delay so CSS transition fires
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        banner.classList.add('visible');
      });
    });
  }

  /* Space for the open banner is reserved by the keyboard-focus block at the end of this file. */

  function hideBanner() {
    var banner = document.getElementById('msdnv-cookie-banner');
    if (banner) {
      banner.classList.remove('visible');
      setTimeout(function () {
        if (banner.parentNode) banner.parentNode.removeChild(banner);
      }, 400);
    }
  }

  /* ── Handlers ────────────────────────────────────────────────── */

  function onAccept() {
    setConsent('granted');
    hideBanner();
    dispatch('cookieConsentGranted');
  }

  function onDecline() {
    setConsent('denied');
    hideBanner();
    dispatch('cookieConsentDenied');
  }

  /* ── "Cookie preferences" links ─────────────────────────────── */
  // Any <a class="cookie-prefs-link"> in the page will re-open the banner.

  function bindPrefsLinks() {
    document.querySelectorAll('.cookie-prefs-link').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        showBanner();
      });
    });
  }

  /* ── Init ────────────────────────────────────────────────────── */

  function init() {
    var consent = getConsent();
    if (consent === 'granted') {
      dispatch('cookieConsentGranted');
    } else if (consent === 'denied') {
      dispatch('cookieConsentDenied');
    } else {
      // No recorded preference — show the banner
      showBanner();
    }
    bindPrefsLinks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();


/* ============================================================
 * GA4 Consent Mode v2 update + conversion event tracking
 * Appended by SEO/analytics setup. Self-contained.
 * ============================================================ */
(function () {
  'use strict';
  function gtagSafe() {
    if (typeof window.gtag === 'function') { window.gtag.apply(null, arguments); }
    else { (window.dataLayer = window.dataLayer || []).push(arguments); }
  }

  function grantConsent() {
    gtagSafe('consent', 'update', {
      'ad_storage': 'granted',
      'ad_user_data': 'granted',
      'ad_personalization': 'granted',
      'analytics_storage': 'granted'
    });
  }

  // Reads the choice stored by the banner above (same key and expiry rules).
  function analyticsGranted() {
    try {
      var stored = JSON.parse(localStorage.getItem('msdnv_cookie_consent') || 'null');
      return !!stored && stored.value === 'granted' && new Date(stored.expires) >= new Date();
    } catch (e) { return false; }
  }

  // When the visitor accepts, upgrade Consent Mode to granted.
  window.addEventListener('cookieConsentGranted', grantConsent);
  // Returning visitors: the banner's init() dispatches cookieConsentGranted before this
  // listener exists, so apply a stored acceptance here as well.
  if (analyticsGranted()) grantConsent();
  // On decline (including withdrawing an earlier acceptance via "Cookie preferences"), return to denied.
  window.addEventListener('cookieConsentDenied', function () {
    gtagSafe('consent', 'update', {
      'ad_storage': 'denied',
      'ad_user_data': 'denied',
      'ad_personalization': 'denied',
      'analytics_storage': 'denied'
    });
  });

  // ── Conversion event tracking (delegated; fires under Consent Mode either way) ──
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var text = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90);
    var path = location.pathname;

    // New DNV application only: /dnv exactly (with optional query or fragment); not /dnv-renewal or /dashboard.
    if (/^https:\/\/dashboard\.myspanishvisa\.com\/dnv\/?(?:[?#]|$)/i.test(href)) {
      gtagSafe('event', 'start_application_click', { link_url: href, link_text: text, page_path: path });
    } else if (/^\/book-a-call\/?(?:[#?]|$)/.test(href)) {
      gtagSafe('event', 'book_call_cta_click', { link_url: href, link_text: text, page_path: path });
    } else if (/#calendar(?:$|\?)/.test(href)) {
      gtagSafe('event', 'view_booking_calendar', { page_path: path });
    } else if (/spanish-healthinsurance\.com\/get-a-quote/i.test(href)) {
      // A click through to the SHI quote form, not a lead: don't mark it as a key event in GA4.
      // Sent only after analytics consent; the UTM parameters still carry attribution to SHI.
      if (!analyticsGranted()) return;
      var placement = (href.match(/[?&]utm_content=([^&#]*)/) || [])[1] || '';
      gtagSafe('event', 'insurance_quote_click', { link_url: href, link_text: text, page_path: path, placement: placement });
    } else if (/^mailto:/i.test(href)) {
      gtagSafe('event', 'email_contact_click', { link_url: href, page_path: path });
    }
  }, true);
})();


/* ============================================================
 * Keyboard focus: keep the focused element visible (WCAG 2.2 SC 2.4.11). Added 5 Dec 2026.
 * Layout and focus only. Consent storage, events and banner text are unchanged.
 *  - Bottom: reserve the actual height of whatever fixed bar is open at the bottom (cookie banner,
 *    including taller translations, or the mobile bottom bar). This uses scroll padding, plus a spacer
 *    at the end of the page so the last footer links can still scroll clear of the bar.
 *  - Top: reserve the height of the fixed header (links scroll clear of it). A breadcrumb that sits under the
 *    header even at the top of the page is moved just below it; following content moves down only as far as
 *    needed to avoid overlapping it.
 *  - While the open cookie banner fully covers the mobile bottom bar, the bar's links are inert (as hidden to
 *    the keyboard as they are to the eye); they return as soon as the banner closes.
 *  - Closed FAQ answers are inert (no keyboard focus); an answer becomes reachable again when its
 *    question is opened.
 * ============================================================ */
(function () {
  'use strict';
  var GAP = 16, spacer = null, queued = false;
  var root = document.documentElement;

  function shown(el) {
    if (!el) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    var r = el.getBoundingClientRect();
    return r.height > 0 && r.top < innerHeight && r.bottom > 0;
  }
  function fixedAncestor(el) {
    for (; el && el !== document.body; el = el.parentElement) {
      var p = getComputedStyle(el).position;
      if (p === 'fixed' || p === 'sticky') return el;
    }
    return null;
  }
  // Height covered at the top by the fixed header, and at the bottom by fixed bars.
  function topCover() {
    var h = 0;
    document.querySelectorAll('body > nav, body > header').forEach(function (n) {
      if (getComputedStyle(n).position !== 'fixed' || !shown(n)) return;
      var r = n.getBoundingClientRect();
      if (r.top <= 1 && r.width >= innerWidth * 0.9) h = Math.max(h, r.bottom);
    });
    return Math.ceil(h);
  }
  function bottomCover() {
    var h = 0;
    var b = document.getElementById('msdnv-cookie-banner');
    if (b && b.classList.contains('visible')) h = Math.max(h, b.offsetHeight);
    document.querySelectorAll('.mobile-bar').forEach(function (m) {
      if (shown(m) && getComputedStyle(m).position === 'fixed') h = Math.max(h, innerHeight - m.getBoundingClientRect().top);
    });
    return Math.ceil(h);
  }
  function lastFocusableBottom() {
    var els = document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    for (var i = els.length - 1; i >= 0; i--) {
      var e = els[i];
      if (fixedAncestor(e) || e.closest('[inert]') || !e.getClientRects().length) continue;
      return e.getBoundingClientRect().bottom + scrollY;
    }
    return 0;
  }

  function coverBar() {
    var b = document.getElementById('msdnv-cookie-banner');
    var open = b && b.classList.contains('visible');
    document.querySelectorAll('.mobile-bar').forEach(function (m) {
      var covered = open && shown(m) && (innerHeight - b.offsetHeight) <= m.getBoundingClientRect().top + 1;
      if (covered) m.setAttribute('inert', ''); else m.removeAttribute('inert');
    });
  }

  // Breadcrumbs hidden under the fixed header at scroll position 0: move them just below the header.
  function placeCrumbs() {
    var crumbs = document.querySelectorAll('nav.breadcrumb, div.breadcrumb[aria-label]');
    crumbs.forEach(function (c) { c.style.position = ''; c.style.top = ''; c.style.marginBottom = ''; c.style.zIndex = ''; c.style.justifyContent = ''; });
    var hdr = topCover();
    if (!hdr) return;
    crumbs.forEach(function (c) {
      if (fixedAncestor(c) || !c.getClientRects().length) return;
      var r = c.getBoundingClientRect(), docTop = r.top + scrollY;
      if (docTop >= hdr + 4) return;
      var shift = Math.ceil(hdr + 8 - docTop);
      // First visible content after the breadcrumb, to avoid overlapping it.
      var next = null, w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT), n;
      w.currentNode = c;
      while ((n = w.nextNode())) {
        if (c.contains(n)) continue;
        if (n.children.length || !n.textContent.trim() || fixedAncestor(n)) continue;
        var nr = n.getBoundingClientRect(); if (!nr.height) continue;
        next = nr.top + scrollY; break;
      }
      c.style.position = 'relative';
      c.style.top = shift + 'px';
      c.style.zIndex = '2';   // above the following hero section, below the fixed header (z-index 100)
      // The generic nav rule spreads items apart (space-between); keep the trail compact once it is visible.
      if (getComputedStyle(c).justifyContent === 'space-between') c.style.justifyContent = 'flex-start';
      // Add to the breadcrumb's own bottom margin (inline styles were cleared above, so this is the stylesheet value).
      if (next != null) { var over = Math.ceil(docTop + shift + r.height + 12 - next); if (over > 0) c.style.marginBottom = ((parseFloat(getComputedStyle(c).marginBottom) || 0) + over) + 'px'; }
    });
  }

  function layout() {
    queued = false;
    coverBar();
    var top = topCover(), bottom = bottomCover();
    root.style.scrollPaddingTop = top ? (top + GAP) + 'px' : '';
    root.style.scrollPaddingBottom = bottom ? (bottom + GAP) + 'px' : '';
    // End-of-page space: enough for the last focusable element to sit above the bottom cover.
    if (!spacer) {
      spacer = document.createElement('div');
      spacer.id = 'msdnv-focus-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      spacer.style.cssText = 'height:0;margin:0;padding:0;border:0;pointer-events:none;';
      document.body.appendChild(spacer);
    }
    var current = spacer.offsetHeight;
    var docH = root.scrollHeight - current;
    var need = bottom ? Math.max(0, Math.ceil(lastFocusableBottom() + bottom + GAP - docH)) : 0;
    if (need !== current) {
      var f = document.querySelector('footer');
      spacer.style.background = f ? getComputedStyle(f).backgroundColor : '';
      spacer.style.height = need + 'px';
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(layout); } }

  // After keyboard focus moves (Tab or Shift+Tab), bring the element clear of fixed bars if needed.
  function keepClear(e) {
    var el = e.target;
    if (!el || el === document.body || !el.getBoundingClientRect || fixedAncestor(el)) return;
    layout();
    requestAnimationFrame(function () {
      if (document.activeElement !== el) return;
      var r = el.getBoundingClientRect(), top = topCover(), bottom = bottomCover();
      if (r.top < top || r.bottom > innerHeight - bottom) {
        try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (x) { el.scrollIntoView(false); }
      }
    });
  }

  // FAQ: answers of closed questions are not keyboard-reachable; opening a question restores them.
  function syncFaq(item, initial) {
    var a = item.querySelector('.faq-answer');
    if (!a) return;
    var open = item.classList.contains('open');
    // On load only treat an answer as closed if it is actually collapsed.
    var closed = !open && (!initial || a.getBoundingClientRect().height < 2);
    if (closed) a.setAttribute('inert', ''); else a.removeAttribute('inert');
  }

  function init() {
    document.querySelectorAll('.faq-item').forEach(function (i) { syncFaq(i, true); });
    placeCrumbs();
    layout();
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'attributes' && m.target.classList && m.target.classList.contains('faq-item')) syncFaq(m.target, false);
      });
      queue();
    }).observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'], subtree: true });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(placeCrumbs, 150); queue(); });
    window.addEventListener('load', queue);
    document.addEventListener('focusin', keepClear);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
