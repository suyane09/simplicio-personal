'use strict';

// Nenhum código remoto é incluído antes das duas condições abaixo.
(() => {
  const ids = treinoEM.medicao;
  const ga = /^G-[A-Z0-9]{5,16}$/.test(ids.ga4) && ids.ga4;
  const ads = /^AW-\d{6,14}$/.test(ids.googleAds) && ids.googleAds;
  const pixel = /^\d{8,20}$/.test(ids.metaPixel) && ids.metaPixel;
  const clarity = /^[a-z0-9]{6,20}$/i.test(ids.clarity) && ids.clarity;
  const services = [ga && 'Google Analytics', ads && 'Google Ads', pixel && 'Meta Pixel', clarity && 'Microsoft Clarity'].filter(Boolean);
  if (!services.length) return;
  const panel = document.getElementById('preferencias');
  const preferences = document.querySelector('.privacy');
  const key = 'treino-em:medicao:1:' + [ga, ads, pixel, clarity].join('-');
  let consent;
  try { consent = localStorage.getItem(key); } catch { /* Permissão somente nesta visita. */ }
  let interacted = false;
  let loaded = false;
  preferences.hidden = false;
  panel.querySelector('span').textContent = services.join(', ');

  function script(url) {
    const el = document.createElement('script');
    el.async = true;
    el.referrerPolicy = 'no-referrer';
    el.src = url;
    document.head.append(el);
  }

  function start() {
    if (!interacted || consent !== 'sim' || loaded || document.querySelector('dialog[open]')) return;
    loaded = true;
    if (ga || ads) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', {
        analytics_storage: ga ? 'granted' : 'denied', ad_storage: ads ? 'granted' : 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      window.gtag('js', new Date());
      window.gtag('set', {
        page_location: location.origin + location.pathname, page_referrer: '',
        allow_google_signals: false, allow_ad_personalization_signals: false,
        allow_enhanced_conversions: false
      });
      for (const id of [ga, ads].filter(Boolean)) window.gtag('config', id);
      script('https://www.googletagmanager.com/gtag/js?id=' + (ga || ads));
    }
    if (pixel) {
      const fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      fbq.queue = [];
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      window.fbq = window._fbq = fbq;
      fbq('set', 'autoConfig', false, pixel);
      fbq('init', pixel);
      fbq('track', 'PageView');
      script('https://connect.facebook.net/pt_BR/fbevents.js');
    }
    if (clarity) {
      window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity('consentv2', {ad_Storage:'denied',analytics_Storage:'granted'});
      script('https://www.clarity.ms/tag/' + clarity);
    }
  }
  function revoke() {
    if (!loaded) return;
    if (ga) window['ga-disable-' + ga] = true;
    window.gtag?.('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.fbq?.('consent','revoke');
    window.clarity?.('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});
    location.reload();
  }
  const types = ['pointerdown','touchstart','keydown','wheel','click'];
  function interaction(event) {
    if (!event.isTrusted) return;
    interacted = true;
    for (const type of types) window.removeEventListener(type,interaction,true);
    if (!consent) panel.hidden = false;
    start();
  }
  for (const type of types) window.addEventListener(type,interaction,{capture:true,passive:true});
  preferences.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  });
  panel.addEventListener('click', e => {
    const option = e.target.dataset.choice;
    if (!e.isTrusted || !option) return;
    consent = option;
    try { localStorage.setItem(key,consent); } catch { /* O navegador desativou o armazenamento. */ }
    panel.hidden = true;
    if (consent === 'sim') start();
    else revoke();
  });
  document.addEventListener('close',start,true);
  window.addEventListener('storage', e => {
    if (e.key !== key) return;
    consent = e.newValue;
    if (consent === 'sim') start();
    else revoke();
  });
})();
