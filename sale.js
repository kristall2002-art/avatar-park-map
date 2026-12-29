/* Новогодняя распродажа набора (слово Сергея 29.12.2026): 300 ₽ вместо 500 ₽ по 5 января 2027 включительно.
   Включается одной строкой ON (sale_ny.sh on/off в ~/avatarparkmap-bot). С 6 января 00:00 МСК скрипт сам ничего
   не делает — на странице снова 500 ₽, даже если файл не успели выключить. Цену оплаты считает сервер (nabor.price). */
(function () {
  var ON = true;
  var END = Date.UTC(2027, 0, 5, 21, 0, 0);  // 06.01.2027 00:00 МСК
  if (!ON || Date.now() >= END) return;
  var OLD = 500, NEW = 300;
  // язык страницы: на русской — плашка, на других (en, es, zh, ko, ja) — только цена и срок на языке страницы
  var L = (document.documentElement.lang || 'ru').slice(0, 2);
  var TAIL = {ru: 'до 5 января', en: 'until 5 January', es: 'hasta el 5 de enero', zh: '至1月5日', ko: '1월 5일까지', ja: '1月5日まで'}[L] || 'до 5 января';
  window.APM_SALE = {old: OLD, price: NEW, end: END};
  var re = /500(?:\u00a0|\s)?(₽|руб\.?)/;
  function inButton(n) { for (var e = n.parentNode; e && e !== document.body; e = e.parentNode) { if (/^(A|BUTTON)$/.test(e.tagName) || /\bbtn\b|buy-btn/.test(e.className || '')) return true; } return false; }
  // Кнопки и ссылки: «за 500 ₽» → «за 300 ₽»; в тексте — зачёркнутая 500 ₽ и новая цена
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), nodes = [];
  while (walker.nextNode()) { var t = walker.currentNode; if (re.test(t.nodeValue) && !/^(SCRIPT|STYLE)$/.test(t.parentNode.tagName)) nodes.push(t); }
  nodes.forEach(function (t) {
    if (inButton(t)) { t.nodeValue = t.nodeValue.replace(/500((?:\u00a0|\s)?)₽/g, NEW + '$1₽'); return; }
    var span = document.createElement('span');
    span.innerHTML = t.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/500((?:\u00a0|\s)?)(₽|руб\.?)/g, '<s class="sale-old">500$1$2</s> <b class="sale-new">' + NEW + '$1₽</b>' + (L === 'ru' ? '' : ' ' + TAIL));
    t.parentNode.replaceChild(span, t);
  });
  // крупная цена в карточке набора: «500 руб.» отдельными блоками
  document.querySelectorAll('.price-amount').forEach(function (e) {
    if (e.textContent.trim() === '500') e.innerHTML = '<s class="sale-old" style="font-size:.55em;opacity:.7">500</s> ' + NEW + (L === 'ru' ? '' : '<small style="font-size:.4em;display:block">' + TAIL + '</small>');
  });
  // форма заказа на сайте берёт тексты отсюда
  if (window.BUY_PRODUCTS && BUY_PRODUCTS.nabor) {
    BUY_PRODUCTS.nabor.desc = BUY_PRODUCTS.nabor.desc.replace('<b>500 ₽</b>', '<s>500 ₽</s> <b>' + NEW + ' ₽</b> ' + TAIL);
    BUY_PRODUCTS.nabor.pay = BUY_PRODUCTS.nabor.pay.replace('500 ₽', NEW + ' ₽');
  }
  if (L !== 'ru') return;  // плашка и шутка — только на русской странице
  // плашка вверху страницы
  var css = document.createElement('style');
  css.textContent = '.sale-bar{position:sticky;top:0;z-index:9999;background:linear-gradient(90deg,#b3121f,#e0412b);color:#fff;' +
    'font:600 15px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:10px 14px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.25)}' +
    '.sale-bar a{color:#fff;background:rgba(255,255,255,.18);border-radius:999px;padding:4px 12px;margin-left:8px;text-decoration:none;white-space:nowrap;display:inline-block;margin-top:4px}' +
    '.sale-bar s{opacity:.8}.sale-old{opacity:.65}.sale-new{color:inherit}';
  document.head.appendChild(css);
  var bar = document.createElement('div');
  bar.className = 'sale-bar';
  var buy = document.getElementById('buy') ? '#buy' : 'https://kristall2002-art.github.io/avatar-park-map/#buy';
  if (/\/app\//.test(location.pathname)) buy = '';  // «Магазин» в боте: карточки ниже, ссылка не нужна
  bar.innerHTML = '🎁 Новогодний подарок: полный набор <s>500&nbsp;₽</s> <b>300&nbsp;₽</b> до&nbsp;5&nbsp;января. Мы уговорили начальство!' +
    (buy ? '<a href="' + buy + '">Смотреть набор</a>' : '');
  document.body.insertBefore(bar, document.body.firstChild);
})();
