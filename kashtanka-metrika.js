// The only data from the dialogue are a static page path and its first interaction.
(() => {
  'use strict';
  const id = 115855634;
  const key = 'kashtanka.metrics.v1';
  const expiry = 180 * 86400000;
  const path = location.pathname;
  const chat = /^\/simulator(?:-en)?\.html$/.test(path);
  const policy = /^\/(?:en\/)?privacy\/(?:metrika\/)?$/.test(path) || /^\/(?:en\/)?programme\/$/.test(path);
  const regular = /^\/(?:en\/)?(?:press\/|creators\/(?:[a-z-]+\/)?|afisha\/\d{4}-\d{2}-\d{2}-\d{4}\/)?$/.test(path);
  const en = document.documentElement.lang === 'en';
  const translate = (ru, english) => en ? english : ru;
  const site = 'https://kashtanka-artist.ru';
  const languageRoot = en ? '/en/' : '/';
  const info = languageRoot + 'privacy/metrika/';
  function inApp() {
    const tg = window.Telegram?.WebApp;
    return window.top !== window || window.Android || document.body.classList.contains('in-client') ||
      (tg && tg.platform && tg.platform !== 'unknown') || tg?.initData ||
      /Telegram/i.test(navigator.userAgent) || /(?:tgWebApp|startapp|tgStartParam)/i.test(location.search + location.hash);
  }
  if (location.origin !== site || (!chat && !policy && !regular) || inApp()) return;

  function readConsent() {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      if (record && Number.isFinite(record.until) && record.until > Date.now() && ['yes', 'no'].includes(record.choice)) return record;
    } catch { /* Analytics stays off if the browser denies storage. */ }
    return null;
  }
  const readChoice = () => readConsent()?.choice || '';
  const protectedBrowser = () => navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  const allowed = () => !policy && !inApp() && !protectedBrowser() && readChoice() === 'yes';
  let started = false;
  let frame = null;
  let port = null;
  let waiting = [];
  let expiryTimer, teamObserved, teamTimer;
  const seen = new Set();
  const chatGoals = new Set(['chat_start', 'ticket_notify', 'team_view']);

  function goal(name, done) {
    if (!started || !allowed() || (chat && !chatGoals.has(name))) return;
    if (name !== 'ticket_notify') {
      if (seen.has(name)) return;
      seen.add(name);
    }
    if (!chat) {
      window.ym(id, 'reachGoal', name, {}, done);
    } else if (port) {
      port.postMessage(name);
    } else if (waiting.length < 32) {
      waiting.push(name);
    }
  }

  // A sandboxed frame has an opaque origin. Bind its one-time offer to
  // this exact window and keep all further traffic on the transferred port.
  function connect(event) {
    if (!event.isTrusted || !frame || !frame.isConnected || port ||
        event.source !== frame.contentWindow || event.origin !== 'null' ||
        event.data !== 'kashtanka:metrics-ready:v2' || event.ports.length !== 1 ||
        !started || !allowed()) return;
    window.removeEventListener('message', connect);
    const channel = port = event.ports[0];
    channel.postMessage(path === '/simulator-en.html' ? 'en' : 'ru');
    for (const name of waiting) channel.postMessage(name);
    waiting = [];
  }

  function installChat() {
    frame = document.createElement('iframe');
    frame.hidden = true;
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('allow', "microphone 'none'; camera 'none'; geolocation 'none'");
    frame.referrerPolicy = 'no-referrer';
    frame.src = '/metrika-frame.html';
    window.addEventListener('message', connect);
    document.body.append(frame);
  }

  function installPage() {
    if (chat || !started || !allowed()) return;
    const url = site + path;
    let source = '';
    try {
      const ref = new URL(document.referrer);
      if (/^https?:$/.test(ref.protocol)) source = ref.origin + '/';
    } catch { /* Direct visit */ }

    // No query strings, URL fragments, form data, visitor IDs or chat content.
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    window.ym(id, 'init', {
      ssr: true, url, referrer: source, defer: true, webvisor: false, clickmap: false,
      trackLinks: false, trackHash: false, ecommerce: false, disableYtm: true,
      sendTitle: false, accurateTrackBounce: true
    });
    window.ym(id, 'hit', url, {title: document.title, referer: source});
    document.head.append(tag);
  }

  function checkExpiry() {
    clearTimeout(expiryTimer);
    const record = readConsent();
    if (!started) return;
    if (!record || !allowed()) { stop(); return; }
    expiryTimer = setTimeout(checkExpiry, Math.min(record.until - Date.now(), 86400000));
  }

  function start() {
    if (started || !allowed() || document.visibilityState !== 'visible') return;
    started = true;
    checkExpiry();
    if (!started) return;
    if (chat) installChat();
    else installPage();

    if (path.includes('/afisha/')) goal('show_view');
    if (path.includes('/creators/') || location.hash === '#team') goal('team_view');
    const team = document.getElementById('team');
    if (team && 'IntersectionObserver' in window) {
      teamObserved = new IntersectionObserver(([entry]) => {
        clearTimeout(teamTimer);
        if (entry.isIntersecting) teamTimer = setTimeout(() => {
          if (!document.hidden) goal('team_view');
        }, 1000);
      }, {rootMargin: '0px 0px -35% 0px'});
      teamObserved.observe(team);
    }
  }

  function stop() {
    if (!started) return;
    started = false;
    clearTimeout(teamTimer);
    teamObserved?.disconnect();
    clearTimeout(expiryTimer);
    window.removeEventListener('message', connect);
    if (!chat) {
      window['disableYaCounter' + id] = true;
      if (Array.isArray(window.ym?.a)) window.ym.a.length = 0;
    }
    for (const name of waiting) seen.delete(name);
    waiting = [];
    port?.close();
    port = null;
    frame?.remove();
    frame = null;
    // Unload a running top-level tag. The conversation never needs to be reloaded.
    if (!chat) location.reload();
  }

  const panel = document.createElement('dialog');
  panel.id = 'kashtanka-consent';
  panel.lang = document.documentElement.lang;
  panel.setAttribute('aria-labelledby', 'km-heading');
  panel.setAttribute('aria-describedby', 'km-body');
  panel.innerHTML = '<h2 id="km-heading"></h2><p id="km-body"></p><p role="status" hidden></p>' +
    '<div><button type="button" value="no"></button><button type="button" value="yes"></button></div>';
  const title = panel.querySelector('h2');
  const body = panel.querySelector('p');
  const notice = panel.querySelector('[role=status]');
  const deny = panel.querySelector('[value=no]');
  const agree = panel.querySelector('[value=yes]');
  const detail = document.createElement('a');
  detail.href = info;
  detail.textContent = translate('Подробнее', 'Details');
  if (chat) { detail.target = '_blank'; detail.rel = 'noopener noreferrer'; }
  function prompt(manual = false) {
    if (inApp()) return;
    if (panel.open) panel.close();
    const blocked = protectedBrowser();
    const yes = readChoice() === 'yes' && !blocked;
    title.textContent = blocked ? translate('Аналитика выключена','Analytics is off') :
      yes ? translate('Метрика включена','Metrica is on') : translate('Статистика сайта','Site analytics');
    body.textContent = blocked ?
      translate('В браузере включена защита от отслеживания. Метрика не загружается. ', 'Your browser signals a tracking opt-out. Metrica is off. ') :
      translate('Разрешить Яндекс Метрике собирать статистику с помощью cookie? Переписку и голос Метрика не получает. ',
        'Allow Yandex Metrica to use cookies for analytics? We exclude messages and voice. ');
    body.append(detail);
    notice.hidden = true;
    agree.hidden = !!blocked;
    agree.textContent = yes ? translate('Оставить','Keep on') : translate('Разрешить','Allow');
    deny.textContent = blocked ? translate('Закрыть','Close') :
      yes ? translate('Отключить','Turn off') : translate('Отказаться','Decline');
    if (manual) {
      document.body.append(panel);
      panel.showModal();
    }
    else {
      const tape = chat && document.getElementById('tape');
      const initial = tape && tape.querySelector('#initial');
      if (initial) initial.before(panel);
      else (tape || document.body).append(panel);
      // The optional notice must not move focus away from the page or the composer.
      panel.open = true;
      if (tape && !initial) tape.scrollTop = tape.scrollHeight;
    }
  }

  function choose(choice) {
    if (choice === 'yes' && protectedBrowser()) return;
    try {
      localStorage.setItem(key, JSON.stringify({choice, until: Date.now() + expiry}));
    } catch {
      stop();
      if (choice === 'no') { panel.close(); return; }
      notice.hidden = false;
      notice.textContent = translate('Браузер не сохраняет выбор. Метрика выключена.', 'Storage unavailable. Metrica is off.');
      return;
    }
    panel.close();
    if (choice === 'yes') start();
    else stop();
  }
  deny.addEventListener('click', () => choose('no'));
  agree.addEventListener('click', () => choose('yes'));
  panel.addEventListener('cancel', e => { e.preventDefault(); panel.close(); });
  const settings = document.querySelector('[data-metrika-settings]');
  if (settings) {
    settings.hidden = false;
    settings.addEventListener('click', () => prompt(true));
  }
  if (chat) {
    window.kashtankaAnalyticsSettings = () => prompt(true);
    window.addEventListener('kashtanka:chat-start', () => goal('chat_start'), {once: true});
    window.addEventListener('kashtanka:embedded', () => { panel.close(); stop(); });
  }
  window.addEventListener('hashchange', () => {
    if (inApp()) { panel.close(); stop(); }
    else if (location.hash === '#team') goal('team_view');
  });
  document.addEventListener('click', e => {
    if (!e.isTrusted || e.defaultPrevented || !started || !allowed()) return;
    const a = e.target.closest('a[href]');
    if (!a || a.origin !== 'https://robot-kashtanka-teatr.devotedsnipe8.chatgpt.site' ||
        !/^\/(?:en\/)?notify\/?$/.test(a.pathname)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') {
      goal('ticket_notify');
      return;
    }
    e.preventDefault();
    const next = a.href;
    let opened = false;
    const follow = () => { if (!opened && a.isConnected && !window.neuroNight?.ended()) { opened = true; location.assign(next); } };
    setTimeout(follow, 300);
    goal('ticket_notify', follow);
  });

  function sync() {
    if (readChoice() || inApp() || protectedBrowser()) panel.close();
    if (started && allowed()) checkExpiry();
    else if (allowed()) start();
    else stop();
  }
  window.addEventListener('storage', e => { if (e.key === key || !e.key) sync(); });
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
  if (!readChoice() && !protectedBrowser() && !policy) prompt();
  else start();
})();
