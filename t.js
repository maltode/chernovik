/*
  Маячок «кто открыл черновик» (на всех черновиках с 8.12.2026; 22.12.2026: быстрое закрытие и запасной адрес).

  Что делает: когда человек открывает черновик сайта, страница сама тихо сообщает нашей облачной функции
  «открыли черновик granel», а потом обновляет: «смотрели 1 мин 20 с, долистали до 80 %».
  Функция присылает это Егору в Telegram одним сообщением (оно обновляется, а не множится).

  Чего НЕ делает: не ставит cookie, не передаёт имя человека, не передаёт IP (его видит только сервер, и он его не сохраняет).
  Код бизнеса берётся из адреса страницы: maltode.github.io/chernovik/granel/ -> «granel».

  Как подключить: этот файл кладётся в корень сайта черновиков под именем t.js,
  а в каждую страницу перед </body> вставляется одна строка (это делает vstavit.mjs):
      <script src="/chernovik/t.js" defer data-chv="1"></script>

  Необязательные настройки в этой строке:
      data-dnt="1"            не считать тех, у кого в браузере включено «Не отслеживать» (Do Not Track / GPC)
      data-priemnik="https://..."  другой адрес приёмника (для проверки)
      data-sajty="localhost"  на каких адресах маячок работает (для проверки на своём компьютере)

  Свои открытия не считать: один раз открыть любой черновик с ?svoj=1 в конце адреса
  на каждом своём телефоне и компьютере (браузер это запомнит). Вернуть как было: ?svoj=0.

  Главное правило: маячок никогда не ломает страницу. Любая ошибка глушится, приёмник недоступен — страница работает как обычно.
*/
(function () {
  'use strict';

  // ===== Настройки =====
  // Адрес приёмника
  var PRIEMNIK = 'https://chernovik-tracker.capybaria-bot.workers.dev/v'; // с 8.12.2026 Cloudflare (было: функция Яндекса)
  // Запасной адрес, если первый не ответил за ZHDAT_MS (у части провайдеров в РФ Cloudflare режут). Пусто = нет.
  var ZAPASNOJ = '';
  var ZHDAT_MS = 8000;
  // На каких сайтах маячок работает. На своём компьютере (файл, localhost) он молчит.
  var SAJTY = ['maltode.github.io'];
  // Папка сайта на GitHub Pages: код бизнеса — это следующая за ней папка в адресе
  var KOREN = 'chernovik';
  // Повторное «открыл» с одного устройства не чаще раза в 30 минут
  var PAUZA_MS = 30 * 60 * 1000;
  // Уважать «Не отслеживать», если в строке подключения не указано data-dnt (false = считать всех)
  var DNT_PO_UMOLCHANIYU = false;
  // Через сколько секунд просмотра тихо обновлять сообщение (на случай, если телефон закроет вкладку молча)
  // Первая отметка на 5-й секунде: встроенный браузер Telegram на телефоне может закрыться без предупреждения
  var OBNOVLYAT_CHEREZ = [5, 15, 60, 180, 600];

  // Код бизнеса из адреса страницы.
  // /chernovik/granel/            -> { kod: 'granel', stranica: '' }
  // /chernovik/royal-beauty/lpg/  -> { kod: 'royal-beauty', stranica: 'lpg' }
  // /chernovik/                   -> null (это общая страница, не черновик)
  function kodIzPuti(put, koren) {
    var chasti = String(put || '').split('/').filter(function (s) { return s.length > 0; });
    if (chasti.length && /\.html?$/i.test(chasti[chasti.length - 1])) chasti.pop();
    var i = chasti.indexOf(koren);
    var ostatok = i >= 0 ? chasti.slice(i + 1) : chasti;
    if (!ostatok.length) return null;
    var kod = decodeURIComponentBezOshibok(ostatok[0]).toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(kod)) return null;
    var stranica = ostatok.slice(1).join('/').toLowerCase();
    if (!/^[a-z0-9\/-]{0,80}$/.test(stranica)) stranica = '';
    return { kod: kod, stranica: stranica };
  }

  function decodeURIComponentBezOshibok(s) {
    try { return decodeURIComponent(s); } catch (e) { return s; }
  }

  // В Node (для test-local.mjs) только отдаём функцию разбора адреса и выходим
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    if (typeof module !== 'undefined' && module.exports) module.exports = { kodIzPuti: kodIzPuti };
    return;
  }

  var skript = document.currentScript;
  try { zapusk(); } catch (e) { /* маячок никогда не ломает страницу */ }

  function zapusk() {
    var nastr = function (imya) { return skript ? skript.getAttribute('data-' + imya) : null; };
    var priemnik = nastr('priemnik') || PRIEMNIK;
    var adresa = [priemnik];
    var zapasnoj = nastr('zapasnoj') || ZAPASNOJ;
    if (zapasnoj) adresa.push(zapasnoj);
    var sajty = (nastr('sajty') || SAJTY.join(',')).split(',');
    if (!priemnik || priemnik.indexOf('ZAMENIT') !== -1) return;   // приёмник ещё не развёрнут
    if (sajty.indexOf(location.hostname) === -1) return;            // чужой адрес или свой компьютер

    // Честная пометка внизу черновика (совет критика 273, 8.12): страница отмечает факт открытия
    try {
      if (kodIzPuti(location.pathname, KOREN) && !document.getElementById('chv-pometka')) {
        var pom = document.createElement('p');
        pom.id = 'chv-pometka';
        pom.textContent = 'Страница отмечает факт открытия, cookie не используются.';
        pom.style.cssText = 'margin:0;padding:12px 16px 24px;font:12px/1.4 system-ui,sans-serif;text-align:center;color:inherit;opacity:.55';
        (document.body || document.documentElement).appendChild(pom);
      }
    } catch (e) { /* молчим */ }

    // Хранилище браузера (localStorage). Если недоступно (приватный режим), работаем без него.
    var hran = null;
    try { localStorage.setItem('chv_test', '1'); localStorage.removeItem('chv_test'); hran = localStorage; } catch (e) { hran = null; }
    var chitat = function (k) { try { return hran ? JSON.parse(hran.getItem(k) || 'null') : null; } catch (e) { return null; } };
    var pisat = function (k, v) { try { if (hran) hran.setItem(k, JSON.stringify(v)); } catch (e) { /* место кончилось и т. п. */ } };

    // Свои устройства: ?svoj=1 запоминает «это я, не считать», ?svoj=0 снимает отметку
    var svoj = /[?&]svoj=([01])\b/.exec(location.search);
    if (svoj) pisat('chv_svoj', svoj[1] === '1');
    if (chitat('chv_svoj') === true) return;

    // Роботы и автоматические браузеры (скриншоты, проверки сайта) не считаем
    var ua = navigator.userAgent || '';
    if (navigator.webdriver === true) return;
    if (/HeadlessChrome|Lighthouse|PhantomJS|Googlebot|Yandex\w*Bot|bingbot|Applebot|TelegramBot|Twitterbot|facebookexternalhit|^WhatsApp\/|Slackbot|Discordbot|crawler|spider|\bbot\b/i.test(ua)) return;

    // «Не отслеживать»: по желанию (data-dnt="1" в строке подключения)
    var dnt = nastr('dnt');
    var uvazhatDnt = dnt === null ? DNT_PO_UMOLCHANIYU : dnt === '1';
    if (uvazhatDnt && (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true)) return;

    var put = kodIzPuti(location.pathname, KOREN);
    if (!put) return;
    var kod = put.kod;

    // Название для сообщения: из заголовка вкладки до первого « — », « · » или « | »
    var imya = String(document.title || '').split(/\s[—·|–]\s/)[0].replace(/\s+/g, ' ').trim().slice(0, 60);
    var telefon = /Mobi|Android|iPhone|iPad|iPod/i.test(ua) || (window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false);

    // Запись об этом черновике на этом устройстве: когда «открыл» ушло, номер сообщения в Telegram, что уже насмотрели
    var kluch = 'chv_' + kod;
    var zapis = chitat(kluch);
    var novoeOkno = !zapis || typeof zapis.nachalo !== 'number' || !(Date.now() - zapis.nachalo < PAUZA_MS);
    if (novoeOkno) zapis = { nachalo: 0, m: 0, t: '', sek: 0, pct: 0, blok: '', z: sluchajnyj(), net: 0 };
    if (!zapis.z) zapis.z = sluchajnyj();   // запись от прежней версии маячка
    var bazaSek = zapis.sek || 0;      // секунды с прошлых заходов в эти 30 минут
    var bazaPct = zapis.pct || 0;
    var bazaBlok = zapis.blok || '';

    // Случайный номер захода: по нему приёмник складывает «открыли» и «смотрели». О человеке ничего не говорит, живёт 30 минут.
    function sluchajnyj() {
      var s = '', i;
      try {
        var b = new Uint8Array(8);
        window.crypto.getRandomValues(b);
        for (i = 0; i < 8; i++) s += ('0' + b[i].toString(16)).slice(-2);
      } catch (e) { s = ''; for (i = 0; i < 16; i++) s += Math.floor(Math.random() * 16).toString(16); }
      return s;
    }

    // ---- Сколько секунд страницу реально видели (вкладка на экране) ----
    var aktivnoMs = 0, startMs = null;
    var start = function () { if (startMs === null) startMs = Date.now(); };
    var stop = function () { if (startMs !== null) { aktivnoMs += Date.now() - startMs; startMs = null; } };
    var sekund = function () { return Math.min(Math.round((aktivnoMs + (startMs !== null ? Date.now() - startMs : 0)) / 1000), 4 * 3600); };

    // ---- До куда долистали: проценты страницы и последний блок с id (section id="zapis" и т. п.) ----
    var maxPct = 0, blok = '', maxBlokNomer = -1;
    var zamer = function () {
      var el = document.documentElement, b = document.body;
      var vysota = Math.max(el.scrollHeight || 0, b ? b.scrollHeight : 0);
      var ekran = window.innerHeight || el.clientHeight || 0;
      var niz = (window.pageYOffset || el.scrollTop || 0) + ekran;
      var p = vysota > 0 ? Math.min(100, Math.round(niz / vysota * 100)) : 100;
      if (p > maxPct) maxPct = p;
      var bloki = document.querySelectorAll('section[id], header[id], footer[id], [data-blok]');
      for (var i = bloki.length - 1; i > maxBlokNomer; i--) {
        if (bloki[i].getBoundingClientRect().top < ekran * 0.7) {
          maxBlokNomer = i;
          blok = String(bloki[i].getAttribute('data-blok') || bloki[i].id || '').slice(0, 40);
          break;
        }
      }
    };
    var zhdemSkroll = false;
    var naSkroll = function () {
      if (zhdemSkroll) return;
      zhdemSkroll = true;
      setTimeout(function () { zhdemSkroll = false; try { zamer(); } catch (e) { /* молчим */ } }, 250);
    };

    // ---- Что отправляем: только код бизнеса и цифры просмотра ----
    var vremya = function () { var d = new Date(); return d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); };
    var snimok = function (tip) {
      var pct = Math.max(maxPct, bazaPct);
      return {
        v: 1, tip: tip, kod: kod, str: put.stranica, imya: imya, ustr: telefon ? 'tel' : 'pk', vr: vremya(),
        sek: bazaSek + sekund(), pct: pct, blok: maxPct >= bazaPct ? blok : bazaBlok,
        m: zapis.m || 0, t: zapis.t || '', z: zapis.z
      };
    };
    var zapomnit = function (d) {
      zapis.sek = d.sek; zapis.pct = d.pct; zapis.blok = d.blok;
      pisat(kluch, zapis);
    };
    // Тихая отправка, ответ не нужен (работает и при закрытии вкладки)
    var poslatNa = function (adres, telo) {
      try { if (navigator.sendBeacon && navigator.sendBeacon(adres, telo)) return; } catch (e) { /* дальше запасной путь */ }
      try { if (window.fetch) window.fetch(adres, { method: 'POST', body: telo, keepalive: true, credentials: 'omit', mode: 'no-cors' }).catch(function () {}); } catch (e) { /* молчим */ }
    };
    // Какой адрес ответил, туда и шлём. Пока не ответил ни один, шлём на все: повтор приёмник узнает по номеру захода
    var zhivoj = null;
    var poslat = function (telo) {
      if (zhivoj) { poslatNa(zhivoj, telo); return; }
      for (var i = 0; i < adresa.length; i++) poslatNa(adresa[i], telo);
    };

    var svoeOtkrytie = false;     // именно этот заход отправил «открыл»
    var zhdemOtvet = false;       // ответ на «открыл» (номер сообщения) ещё не пришёл
    var bezNomeraOtpravleno = false;
    var poslednee = '';
    var obnovlenij = 0;

    // Один запрос с ответом и с пределом ожидания: замедленное соединение не держим
    var sprosit = function (adres, telo) {
      var nastrojki = { method: 'POST', body: telo, keepalive: true, credentials: 'omit' };
      var stoj = null, t = null;
      if (window.AbortController) {
        stoj = new AbortController();
        nastrojki.signal = stoj.signal;
        t = setTimeout(function () { try { stoj.abort(); } catch (e) { /* молчим */ } }, ZHDAT_MS);
      }
      // Тело — обычный текст, поэтому браузер не делает лишний предварительный запрос
      return window.fetch(adres, nastrojki).then(function (r) {
        if (r.status >= 500) throw new Error('priemnik');
        return r.ok ? r.json() : {};
      }).then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; });
    };

    // «Открыл»: отправляем и получаем номер сообщения в Telegram, чтобы дальше обновлять его, а не слать новые
    var otpravitOtkryl = function () {
      var d = snimok('open');
      var telo = JSON.stringify(d);
      svoeOtkrytie = true;
      zapis.nachalo = Date.now();
      zapis.net = 1;               // пока не ответили, считаем недошедшим: следующий заход пошлёт «открыл» ещё раз
      zapomnit(d);
      poslednee = d.sek + '|' + d.pct + '|' + d.blok;
      if (!window.fetch) { poslat(telo); return; }
      zhdemOtvet = true;
      var poprobovat = function (i) {
        if (i >= adresa.length) { zhdemOtvet = false; return; }   // никто не ответил: страница работает как обычно
        var zapros;
        try { zapros = sprosit(adresa[i], telo); } catch (e) { zhdemOtvet = false; return; }
        zapros.then(function (j) {
          zhivoj = adresa[i];
          zhdemOtvet = false;
          zapis.net = 0;
          if (j && j.m) { zapis.m = j.m; zapis.t = j.t || ''; }
          pisat(kluch, zapis);
        }, function () { poprobovat(i + 1); });
      };
      poprobovat(0);
    };

    // «Сколько смотрел»: обновляет то же сообщение (без нового звука в Telegram)
    var otpravitObnovlenie = function () {
      try { zamer(); } catch (e) { /* молчим */ }
      var d = snimok('upd');
      zapomnit(d);
      var otpechatok = d.sek + '|' + d.pct + '|' + d.blok;
      if (otpechatok === poslednee || obnovlenij >= 20) return;   // ничего не изменилось или уже хватит
      // Номера сообщения нет (открыли и сразу закрыли, ответ не дошёл): в Telegram не больше одного отдельного сообщения
      // за заход и только от того, кто отправил «открыл»; остальное тихо, только в таблицу (tiho)
      if (!d.m) {
        if (zhdemOtvet || !svoeOtkrytie || bezNomeraOtpravleno) d.tip = 'tiho';
        else bezNomeraOtpravleno = true;
      }
      poslednee = otpechatok;
      obnovlenij++;
      poslat(JSON.stringify(d));
    };

    // Ждём, пока страницу действительно покажут (не считаем фоновые вкладки и предзагрузку)
    var kogdaVidno = function (fn) {
      if (document.prerendering) {
        document.addEventListener('prerenderingchange', function () { kogdaVidno(fn); }, { once: true });
        return;
      }
      if (document.visibilityState === 'hidden') {
        var zhdat = function () {
          if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', zhdat); fn(); }
        };
        document.addEventListener('visibilitychange', zhdat);
        return;
      }
      fn();
    };

    kogdaVidno(function () {
      start();
      try { zamer(); } catch (e) { /* молчим */ }
      if (novoeOkno || zapis.net) otpravitOtkryl();
      window.addEventListener('scroll', naSkroll, { passive: true });
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') { stop(); otpravitObnovlenie(); } else { start(); }
      });
      window.addEventListener('pagehide', function () { stop(); otpravitObnovlenie(); });
      for (var i = 0; i < OBNOVLYAT_CHEREZ.length; i++) {
        setTimeout(function () { if (document.visibilityState === 'visible') otpravitObnovlenie(); }, OBNOVLYAT_CHEREZ[i] * 1000);
      }
    });
  }
})();
