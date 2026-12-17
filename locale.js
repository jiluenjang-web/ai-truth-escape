const languageKey = 'ai-truth-escape:language';
const languageResumeKey = 'ai-truth-escape:language-resume';
const localeUrl = new URL(window.location.href);
const requestedLocale = localeUrl.searchParams.get('lang');
let preferredLocale;
try { preferredLocale = localStorage.getItem(languageKey); } catch {}
const locale = [requestedLocale, preferredLocale].find((value) => ['en', 'zh-Hant'].includes(value)) ?? 'zh-Hant';
const inEnglish = locale === 'en';
const sentenceGap = inEnglish ? ' ' : '';
const listDivider = inEnglish ? ', ' : '、';

function t(message, ...values) {
  const copy = inEnglish && Object.hasOwn(englishText, message) ? englishText[message] : message;
  return values.length ? copy.replace(/\{(\d+)\}/g, (_, index) => values[index] ?? '') : copy;
}

document.documentElement.lang = locale;
try { localStorage.setItem(languageKey, locale); } catch {}

if (inEnglish) {
  const textNodes = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  for (let node = textNodes.nextNode(); node; node = textNodes.nextNode()) {
    const key = node.data.trim();
    if (Object.hasOwn(englishText, key)) {
      const start = node.data.indexOf(key);
      node.data = node.data.slice(0, start) + t(key) + node.data.slice(start + key.length);
    }
  }
  for (const attr of ['aria-label', 'title', 'placeholder', 'content']) {
    for (const node of document.querySelectorAll(`[${attr}]`)) {
      node.setAttribute(attr, t(node.getAttribute(attr)));
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  for (const switcher of document.querySelectorAll('[data-language-switch]')) {
    const target = new URL(location.href);
    const nextLocale = inEnglish ? 'zh-Hant' : 'en';
    target.searchParams.set('lang', nextLocale);
    switcher.href = target.href;
    switcher.lang = nextLocale;
    switcher.hreflang = nextLocale;
    switcher.textContent = inEnglish ? '繁體中文' : 'English';
    switcher.addEventListener('click', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (runActive) saveRun();
      const resume = activeShort ? { short: activeShort } : runActive ? { campaign: true, pickedChapter, difficulty } : null;
      if (resume) {
        target.hash = '';
        try { sessionStorage.setItem(languageResumeKey, JSON.stringify({ ...resume, locale: nextLocale })); } catch {}
      }
      location.assign(target.href);
    });
  }
  let resume;
  try {
    resume = JSON.parse(sessionStorage.getItem(languageResumeKey));
    sessionStorage.removeItem(languageResumeKey);
  } catch {}
  if (resume?.locale !== locale) return;
  if (Number.isInteger(resume.pickedChapter) && chapters[resume.pickedChapter]) {
    openPickedChapter(resume.pickedChapter, resume.difficulty, null, true);
  } else if (resume.campaign) resumeSavedRun();
  else if (Object.hasOwn(shortCases, resume.short)) openShortCase(resume.short);
});
