// Public routes only. Google runs in a disposable, referrer-free document.
// Never expose application forms, arbitrary URLs or the app's history to the tag.
(() => {
  const origin = 'https://michaelkokin.github.io';
  if (location.origin !== origin || self !== top || window.__publicStatsInstalled) return;
  window.__publicStatsInstalled = true;
  const id = 'G-JHPXTN2YD0';
  const pages = new Set([
  "/llm-price-trends/"
]);
  const scope = '/llm-price-trends/';
  const key = 'stats.v1.' + id;
  const prefix = 'p' + id.slice(2);
  const ttl = 180 * 86400;
  let frame, last, timer, button, panel, hidden = false;
  function preference() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (['yes','no'].includes(value?.choice) && Number.isFinite(value.until) &&
          value.until > Date.now() && value.until <= Date.now() + ttl * 1000) return value;
    } catch { /* fail closed */ }
    return null;
  }
  function stop(erase) {
    if (frame) {
      try { frame.contentWindow['ga-disable-' + id] = true; }
      catch { /* A blocked or cross-origin frame must still be removed. */ }
      frame.remove();
      frame = null;
    }
    last = null;
    if (erase) {
      for (const suffix of ['', '_' + id.slice(2)]) {
        try { document.cookie = prefix + '_ga' + suffix + '=; Path=' + scope + '; Max-Age=0; Secure; SameSite=Lax'; } catch { /* cookies disabled */ }
      }
    }
  }
  function start(path) {
    if (last === path) return;
    if (frame?.report) { frame.report(path); return; }
    if (frame) return;
    const box = frame = document.createElement('iframe');
    box.hidden = true;
    box.title = 'Analytics';
    box.referrerPolicy = 'no-referrer';
    box.src = scope + 'stats-frame.html';
    box.addEventListener('load', () => {
      let d, w;
      try { d = box.contentDocument; w = box.contentWindow; }
      catch { return; }
      if (box !== frame || !d || d.referrer || d.body?.id !== 'stats-frame' ||
          preference()?.choice !== 'yes' || !pages.has(location.pathname)) return;
      w.dataLayer = [];
      function tag() { w.dataLayer.push(arguments); }
      const fields = p => ({page_location: origin + p, page_referrer: '', page_title: p});
      const options = {...fields(location.pathname), send_page_view:false, cookie_domain:'none',
        cookie_prefix:prefix, cookie_path:scope, cookie_expires:ttl, cookie_update:false,
        cookie_flags:'SameSite=Lax;Secure', allow_google_signals:false,
        allow_ad_personalization_signals:false, allow_enhanced_conversions:false};
      tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',
        ad_user_data:'denied',ad_personalization:'denied'});
      tag('set', options);
      tag('js', new Date());
      tag('config', id, options);
      box.report = p => {
        if (p === last || box !== frame || !pages.has(p) || preference()?.choice !== 'yes') return;
        last = p;
        tag('event','page_view',{send_to:id,...fields(p)});
      };
      box.report(location.pathname);
      const script = d.createElement('script');
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      d.head.append(script);
    }, {once:true});
    document.body.append(box);
  }
  function choose(choice) {
    try {
      localStorage.setItem(key,JSON.stringify({choice,until:Date.now()+ttl*1000}));
    } catch {
      try { localStorage.removeItem(key); } catch {}
      stop(true);
      panel.hidden = true;
      button.style.visibility = 'visible';
      return;
    }
    if (choice === 'no') stop(true);
    hidden = true;
    sync();
    button.focus({preventScroll:true});
  }
  function controls() {
    const ru = /^\/ru(\/|$)/.test(location.pathname) || document.documentElement.lang.startsWith('ru');
    const t = (en,rus) => ru ? rus : en;
    if (!button) {
      const host = document.createElement('div');
      host.id = 'public-stats';
      document.body.append(host);
      // Keep the control outside React roots and in normal document flow.

      const root = host.attachShadow({mode:'open'});
      root.innerHTML = `<style>
        :host{display:block;clear:both;font:inherit;color:inherit;text-align:center;line-height:1.45}
        section,button{background:Canvas;color:CanvasText;border:0;border-radius:12px}section{font-size:15px;text-align:left}section button{background:color-mix(in srgb,currentColor 9%,Canvas)}
        section{position:fixed;z-index:2147483646;bottom:14px;left:14px;max-width:min(390px,calc(100vw - 64px));max-height:72vh;overflow:auto;padding:16px;box-shadow:0 6px 32px #0002}
        button{font:inherit;padding:9px 12px;cursor:pointer}button:focus-visible{outline:3px solid #285af0}
        div{display:flex;gap:8px}div button{flex:1}
        p{margin:0 0 12px}summary{cursor:pointer}details{margin-bottom:12px}
      </style><section aria-label="Analytics"><p></p><details><summary></summary><span></span> <a class="privacy" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer"></a></details><div><button id="no"></button><button id="yes"></button></div></section>`;
      const footer = document.querySelector('footer');
      const theme = getComputedStyle(footer || document.body);
      const bg = theme.backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)') {
        host.style.backgroundColor = bg;
        host.style.color = theme.color;
        const sheet = root.querySelector('section');
        sheet.style.backgroundColor = bg;
        sheet.style.color = theme.color;
      }
      host.style.fontFamily = theme.fontFamily;
      panel = root.querySelector('section');
      button = document.createElement('a');
      button.href = '#public-stats';
      button.id = 'analytics-settings';
      button.setAttribute('aria-haspopup','dialog');
      button.style.cssText = 'display:inline-block;font:inherit;font-size:14px;color:inherit;text-decoration:underline;text-underline-offset:3px;padding:10px 0;pointer-events:auto';
      const fallback = document.createElement('footer');
      fallback.style.cssText = 'text-align:center;clear:both';
      function attachLink() {
        const footer = document.querySelector('footer:not([data-stats-footer])');
        if (footer && footer !== fallback) {
          if (button.parentElement !== footer) footer.append(button);
          fallback.remove();
        } else if (!button.isConnected) {
          fallback.dataset.statsFooter = '';
          fallback.append(button);
          document.body.append(fallback);
        }
      }
      // React may mount or replace the footer after this script starts.
      attachLink();
      new MutationObserver(() => {
        if (pages.has(location.pathname) && (!button.isConnected || fallback.isConnected)) attachLink();
      }).observe(document.body,{childList:true,subtree:true});
      button.onclick = event => {
        event.preventDefault();
        if (!pages.has(location.pathname)) return;
        panel.hidden = false;
        button.style.visibility = 'hidden';
        root.querySelector('#no').focus();
      };
      root.querySelector('#no').onclick = () => choose('no');
      root.querySelector('#yes').onclick = () => choose('yes');
      panel.onkeydown = e => { if(e.key==='Escape'){ hidden=true;panel.hidden=true;button.style.visibility='visible';button.focus(); } };
    }
    button.style.display = 'inline-block';
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label', t('Analytics settings','Настройки аналитики'));
    button.textContent = t('Analytics settings','Настройки аналитики');
    panel.querySelector('p').textContent = t('Allow Google Analytics to count page views using cookies? Optional. No advertising. Change your choice here at any time.', 'Разрешить Google Analytics считать просмотры с помощью cookies? Это необязательно. Без рекламы. Выбор можно изменить здесь в любой момент.');
    panel.querySelector('summary').textContent = t('Privacy and cookies','Приватность и cookies');
    panel.querySelector('span').textContent = t(
      'Michael Kokin (2michaelkokin@gmail.com) uses GA4 with your consent to measure visits and engagement. Declining does not limit access. Google receives the public path without query or fragment, browser and device information, events and pseudonymous identifiers. Google processes your IP on connection and may process data outside your country, including in the US. No advertising. Your choice and analytics cookies last up to 180 days. Use Analytics settings → Turn off analytics to stop collection and clear these cookies. This does not undo earlier processing. Reports are aggregated. Contact the publisher for access, correction, erasure or restriction. You may complain to your local data protection authority.',
      'Михаил Кокин (2michaelkokin@gmail.com) с вашего согласия использует GA4 для статистики посещений и вовлечённости. Отказ не ограничит доступ. Google получает публичный путь без параметров и фрагмента, данные браузера и устройства, события и псевдонимные идентификаторы. При соединении Google обрабатывает IP. Обработка возможна за пределами вашей страны, в том числе в США. Рекламные функции выключены. Выбор и cookies аналитики хранятся до 180 дней. Чтобы остановить сбор и удалить эти cookies, выберите «Настройки аналитики» → «Отключить аналитику». Отзыв не отменяет предыдущую обработку. Отчёты сводные. Для доступа, исправления, удаления или ограничения обработки напишите издателю. Вы вправе обратиться в местный орган защиты данных.');
    panel.querySelector('.privacy').textContent = t('Google privacy policy','Политика Google');
    panel.querySelector('#yes').textContent = t('Allow','Разрешить');
    panel.querySelector('#no').textContent = preference()?.choice === 'yes' ? t('Turn off analytics','Отключить аналитику') : t('Decline','Отказаться');
  }
  function sync() {
    clearTimeout(timer);
    const pref = preference();
    if (!pages.has(location.pathname)) {
      stop(!pref || pref.choice !== 'yes');
      if (button) { button.style.display = 'none'; panel.hidden = true; }
      return;
    }
    controls();
    panel.hidden = !!pref || hidden;
    button.style.visibility = panel.hidden ? 'visible' : 'hidden';
    if (pref?.choice === 'yes') start(location.pathname);
    else stop(true);
    if (pref) timer = setTimeout(sync,Math.min(2147483647,Math.max(1,pref.until-Date.now())));
  }
  for (const name of ['pushState','replaceState']) {
    const original = history[name];
    history[name] = function(...args) {
      const result = original.apply(this,args);
      sync();
      return result;
    };
  }
  addEventListener('storage',e=>{ if (!e.key || e.key===key) sync(); });
  addEventListener('popstate',sync);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  addEventListener('pageshow',sync);
  addEventListener('pagehide',()=>stop(false));
  sync();
})();
