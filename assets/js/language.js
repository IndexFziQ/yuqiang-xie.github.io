// English is the source language. Keep the same DOM, media playback and focus
// when switching languages, including links embedded inside a paragraph.
(() => {
  const chinese = window.portfolioChinese;
  const switcher = document.querySelector('.language-switch');
  const entries = [];
  const clean = value => value.trim().replace(/\s+/g, ' ');
  const requested = new URL(location.href).searchParams.get('lang');
  let saved;
  try { saved = localStorage.getItem('portfolio-language'); } catch {}
  let language = (requested || saved) === 'zh' ? 'zh' : 'en';

  function translate(value) {
    return language === 'zh' ? (chinese[clean(value)] ?? value) : value;
  }
  window.portfolioLanguage = { translate };
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest('script,style,.language-switch,.cut-headline,.cut-deck,.cut-hint,.cut-play')) continue;
    const en = node.nodeValue;
    const zh = chinese[clean(en)];
    if (zh !== undefined) {
      entries.push({ en, zh: en.replace(/\S[\s\S]*\S|\S/, zh), write: v => { node.nodeValue = v; } });
    }
  }
  for (const element of document.querySelectorAll('[alt],[aria-label],meta[name="description"]')) {
    for (const attr of ['alt','aria-label','content']) {
      const en = element.getAttribute(attr);
      if (en && chinese[en]) entries.push({ en, zh: chinese[en], write: v => element.setAttribute(attr,v) });
    }
  }
  const internalPages = [...document.querySelectorAll('a[href]')].filter(link => {
    const href = link.getAttribute('href');
    return !/^(?:[a-z]+:|\/\/|#)/i.test(href) && /\.html(?:[?#]|$)/.test(href);
  });
  function apply() {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    for (const entry of entries) entry.write(entry[language]);
    for (const link of internalPages) {
      const url = new URL(link.href);
      url.searchParams.set('lang',language);
      link.href = url.href;
    }
    for (const option of switcher.querySelectorAll('[data-lang]')) {
      option.setAttribute('aria-pressed', String(option.dataset.lang === language));
    }
    window.dispatchEvent(new Event('portfolio-language'));
  }
  switcher.addEventListener('click',event => {
    const option = event.target.closest('button[data-lang]');
    if (!option || option.dataset.lang === language) return;
    language = option.dataset.lang;
    try { localStorage.setItem('portfolio-language',language); } catch {}
    const url = new URL(location.href);
    url.searchParams.set('lang',language);
    try { history.replaceState(history.state,'',url); } catch {}
    apply();
  });
  apply();
})();
