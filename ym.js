/* Яндекс Метрика сайта карты — номера счётчиков только здесь, каждая цель уходит во все одной функцией ymGoal.
   Включается только после «Принять» в окне про cookie (политика обработки данных; 152-ФЗ ст. 9).
   108565991 — прежний счётчик, история с 15.04.2026; 115846580 — счётчик под входом siteautoschool, с 26.12.2026. */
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
  /* Уход в бота или в канал (Telegram, MAX, ВКонтакте) с любой страницы. Кнопки, которые открывают окно покупки, не считаются. */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented || a.id === 'buyTgLink' || a.id === 'buyMaxLink') return;
    var h = a.href, net = /\/\/t\.me\//.test(h) ? 'telegram' : /\/\/max\.ru\//.test(h) ? 'max' : /\/\/vk\.com\//.test(h) ? 'vk' : '';
    if (!net) return;
    ymGoal(/_bot\b|bot\?/.test(h) ? 'bot_click' : 'channel_click', {net: net, to: h.split('?')[0].slice(-40)});
  });
  try { if (localStorage.getItem('ym_consent') === 'yes') window.loadYM(); } catch (e) {}
})();
