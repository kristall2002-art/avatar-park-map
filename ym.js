/* Общий скрипт страниц сайта карты: наш счётчик (events в sales.db) и Яндекс Метрика.
   Наш счётчик — без cookie и без данных о человеке: событие, источник, имя страницы, у ухода в бота — какой бот.
   Метрика — номера счётчиков только здесь, каждая цель уходит во все одной функцией ymGoal.
   Метрика включается только после «Принять» в окне про cookie (политика обработки данных; 152-ФЗ ст. 9).
   108565991 — прежний счётчик, история с 15.04.2026; 115846580 — счётчик под входом siteautoschool, с 26.12.2026. */
(function () {
  /* тот же список, что API_URLS в index.html (там он нужен оплате и от этого файла не зависит); на статьях его нет */
  var API = window.API_URLS || ["https://rinazolotareva.ru/avatar-api", "https://avatarparkmap-autopost.kristall2002.workers.dev/api"];
  // Наши проверки и роботы — пометка check (источник остаётся виден в отдельном показе проверок, в общую сводку не идут):
  // браузер под управлением скрипта (navigator.webdriver — Playwright наших проверок), поисковые и прочие роботы по имени
  // браузера, ссылка с ?utm_source=check (27.12.2026). Ничего сверх этого не сохраняется.
  var BOT_UA = /googlebot|google-inspectiontool|yandex(bot|renderresources|metrika|images|direct)|bingbot|applebot|duckduckbot|petalbot|crawler|spider|headlesschrome|lighthouse|telegrambot|vkshare|facebookexternalhit|semrush|ahrefs|mj12bot|dotbot/i;
  function isCheck() {
    try { return navigator.webdriver === true || BOT_UA.test(navigator.userAgent || ''); } catch (e) { return false; }
  }
  // Откуда пришли: только название сайта (домен), без адреса страницы и запроса (решение KATE по #93, 27.12.2026).
  function refSource() {
    var r = document.referrer, h = '';
    if (!r) return 'direct';
    try { h = new URL(r).hostname.toLowerCase(); } catch (e) { return 'direct'; }
    if (h === location.hostname) return 'direct';
    return h.replace(/^www\./, '').slice(0, 64);
  }
  // Источник визита: utm_source из ссылки (VK/TG/MAX) или домен — живёт в памяти вкладки (sessionStorage), cookie нет.
  // Уходит только счётчику, отдельным запросом без почты; в заказ не идёт (решение KATE по #93, 27.12.2026).
  function getSource() {
    try {
      var s = new URLSearchParams(location.search).get('utm_source');
      if (s) { sessionStorage.setItem('apm_src', s); return s; }
      var st = sessionStorage.getItem('apm_src');
      if (st) return st;
      var r = refSource();
      if (/(^|\.)(yoomoney|yookassa)\./.test(r)) return 'unknown';  // вернулись с оплаты в новой вкладке — источник не знаем
      sessionStorage.setItem('apm_src', r);
      return r;
    } catch (e) { return 'unknown'; }
  }
  // Имя страницы: файл без .html, у языковых версий — папка (en, es…), главная — index. Чужие имена сервер не принимает.
  function pageName() {
    var s = location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '').split('/').filter(Boolean);
    var n = s.length ? s[s.length - 1].toLowerCase() : '';
    return (!n || n === 'avatar-park-map') ? 'index' : n.slice(0, 32);
  }
  function send(body, i) {
    i = i || 0;
    try {
      fetch(API[i] + '/track', {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body), keepalive: true}).catch(function () { if (i + 1 < API.length) send(body, i + 1); });
    } catch (e) {}
  }
  window.apmTrack = function (event, extra) {
    var b = {event: event, source: getSource(), check: isCheck() ? 1 : 0, page: pageName()};
    for (var k in (extra || {})) b[k] = extra[k];
    send(b);
  };
  // Заход: главная шлёт его сама (index.html, вместе с возвратом с оплаты), остальные страницы — здесь.
  if (pageName() !== 'index') window.apmTrack('visit');
})();
(function () {
  var IDS = [108565991, 115846580];
  var on = false;
  window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
  window.ym.l = 1 * new Date();
  window.loadYM = function () {
    if (on) return; on = true;
    IDS.forEach(function (id) {
      /* у каждого счётчика свой tag.js?id=…: в нём его настройки (ssr), с чужим он данных не шлёт — проверено 26.12.2026 */
      var s = document.createElement('script'); s.async = 1; s.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id;
      document.head.appendChild(s);
      ym(id, 'init', {ssr: true, webvisor: true, clickmap: true, ecommerce: 'dataLayer', referrer: document.referrer,
        url: location.href, accurateTrackBounce: true, trackLinks: true});
    });
  };
  window.ymGoal = function (name, params) {
    if (!on) return;
    params = params || {}; if (!params.page) params.page = location.pathname;
    IDS.forEach(function (id) { ym(id, 'reachGoal', name, params); });
  };
  /* Уход в бота или в канал (Telegram, MAX, ВКонтакте) с любой страницы. Наш счётчик видит каждое нажатие на ссылку бота,
     кнопки окна покупки тоже; у Метрики для них свои цели, поэтому её общая цель их не считает. */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented) return;
    var h = a.href, net = /\/\/t\.me\//.test(h) ? 'telegram' : /\/\/max\.ru\//.test(h) ? 'max' : /\/\/vk\.com\//.test(h) ? 'vk' : '';
    if (!net) return;
    var bot = /_bot\b|bot\?/.test(h);
    if (bot && net !== 'vk') window.apmTrack('bot_click', {bot: net});
    if (a.id === 'buyTgLink' || a.id === 'buyMaxLink') return;
    ymGoal(bot ? 'bot_click' : 'channel_click', {net: net, to: h.split('?')[0].slice(-40)});
  });
  try { if (localStorage.getItem('ym_consent') === 'yes') window.loadYM(); } catch (e) {}
})();
