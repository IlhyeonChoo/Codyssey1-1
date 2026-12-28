const githubUser = 'IlhyeonChoo';
const formId = 'mwlbyoww';

const owner = document.querySelector('h1 [data-name]').textContent;
document.querySelector('footer [data-name]').textContent = owner;
const mail = document.querySelector('#mail');
if (!mail.textContent.startsWith('[')) mail.href = 'mailto:' + mail.textContent.trim();

const theme = document.querySelector('#theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let preference = null;
try {
  preference = localStorage.getItem('theme');
} catch {
  // Storage can be disabled by browser settings.
}

function renderTheme() {
  const dark = preference ? preference === 'dark' : systemDark.matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  theme.querySelector('path').setAttribute('d', dark
    ? 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'
    : 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z');
}

theme.addEventListener('click', () => {
  preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  renderTheme();
  try {
    localStorage.setItem('theme', preference);
  } catch {
    // Keep the user's choice for the current page.
  }
});
systemDark.addEventListener('change', renderTheme);
renderTheme();

const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
const desktop = matchMedia('(min-width: 768px)');
const sectionLinks = Array.from(links.querySelectorAll('a'));
const sections = sectionLinks.map(link => document.querySelector(link.hash));

function closeMenu() {
  links.classList.remove('active');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(links.classList.toggle('active')));
});
sectionLinks.forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => {
  if (!event.target.closest('header')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('active')) {
    closeMenu();
    menu.focus();
  }
});
desktop.addEventListener('change', closeMenu);

const header = document.querySelector('header');
const topButton = document.querySelector('#top');
function updateScroll() {
  header.classList.toggle('scrolled', window.scrollY >= 60);
  topButton.hidden = window.scrollY < 300;
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const index = atEnd ? sections.length - 1 :
    Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= 100));
  const active = sectionLinks[index];
  if (!active.hasAttribute('aria-current')) {
    sectionLinks.forEach(link => link.removeAttribute('aria-current'));
    active.setAttribute('aria-current', 'location');
  }
}
window.addEventListener('scroll', updateScroll, { passive: true });
topButton.addEventListener('click', () => window.scrollTo({ top: 0 }));
updateScroll();

if (!reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.intersectionRatio >= 0.2) {
        entry.target.classList.remove('pending');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.reveal').forEach(element => {
    element.classList.add('pending');
    observer.observe(element);
  });

  const intro = document.querySelector('.intro');
  const line = intro.textContent;
  if (!line.startsWith('[')) {
    intro.textContent = '';
    Array.from(line).forEach((letter, i) => {
      setTimeout(() => { intro.textContent += letter; }, i * 55);
    });
  }
}

const form = document.querySelector('form');
const fields = Array.from(form.querySelectorAll('input, textarea'));
const result = document.querySelector('#result');
const submit = form.querySelector('button');
const canSend = /^[a-zA-Z0-9_-]+$/.test(formId);
if (canSend) {
  submit.firstChild.textContent = '메시지 보내기 ';
  result.textContent = '입력한 내용은 Formspree를 통해 전달됩니다.';
}
const hint = result.textContent;

function validate(field) {
  const value = field.value.trim();
  let error = '';
  if (!value) error = '필수 입력 항목입니다.';
  else if (field.type === 'email' && (!field.validity.valid || !/@.+\..+$/.test(value))) {
    error = '이메일 형식을 확인해 주세요.';
  }
  field.setAttribute('aria-invalid', String(Boolean(error)));
  document.getElementById(field.id + '-error').textContent = error;
  return !error;
}
fields.forEach(field => field.addEventListener('input', () => {
  result.textContent = hint;
  validate(field);
}));
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!fields.map(validate).every(Boolean)) {
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  if (!canSend) {
    result.textContent = '입력 확인이 완료되었습니다. 이메일은 발송되지 않았습니다.';
    return;
  }

  const data = new FormData(form);
  submit.disabled = true;
  fields.forEach(field => { field.readOnly = true; });
  result.textContent = '전송 중…';
  try {
    const response = await fetch('https://formspree.io/f/' + formId, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
    });
    if (!response.ok) throw new Error(String(response.status));
    form.reset();
    result.textContent = '메시지가 전송되었습니다.';
  } catch {
    result.textContent = '메시지를 전송하지 못했습니다. 다시 시도해 주세요.';
  } finally {
    submit.disabled = false;
    fields.forEach(field => { field.readOnly = false; });
  }
});
submit.disabled = false;

const projects = document.querySelector('#repos');
const filters = document.querySelector('#filters');
const github = document.querySelector('#github');

// Keep this order aligned with the public GitHub profile.
const pinnedRepos = [
  'gaussian-splatting',
  'CNU',
  'nvim',
  'CityGaussian',
  'Questbook_Daejeon',
  'skillpath-ai',
];

function createCard({ name, description, html_url, language, stargazers_count }) {
  const card = document.createElement('article');
  // Keep API values out of the HTML parser.
  card.innerHTML = `<h3><a target="_blank" rel="noopener noreferrer"></a></h3>
                    <p></p><div></div>`;
  const link = card.querySelector('a');
  link.textContent = name + ' ↗';
  if (pinnedRepos.includes(name)) {
    const badge = document.createElement('span');
    badge.className = 'pin';
    badge.textContent = '고정';
    card.querySelector('h3').append(badge);
  }
  if (html_url.startsWith('https://github.com/')) link.href = html_url;
  card.querySelector('p').textContent = description || '설명이 없습니다.';
  card.querySelector('div').textContent = (language || '기타') + '  ·  ★ ' + stargazers_count;
  return card;
}

const search = document.querySelector('#search');
const clearSearch = document.querySelector('#clear-search');
search.addEventListener('focus', closeMenu);
document.querySelector('.brand').addEventListener('click', closeMenu);
search.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    search.blur();
    document.querySelector('#projects').scrollIntoView();
  }
});

function renderRecent(repos) {
  const recent = document.querySelector('#recent');
  const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
  repos.filter(repo => repo.pushed_at).slice(0, 5).forEach(repo => {
    const link = document.createElement('a');
    const name = document.createElement('span');
    name.textContent = repo.name;
    const date = document.createElement('time');
    date.dateTime = repo.pushed_at;
    date.textContent = dateFormat.format(new Date(repo.pushed_at));
    link.append(name, date);
    if (repo.html_url.startsWith('https://github.com/')) link.href = repo.html_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    recent.append(link);
  });
  document.querySelector('#updates').hidden = !recent.childElementCount;
}

function renderProjects(repos) {
  const pinned = pinnedRepos.map(name => repos.find(repo => repo.name === name)).filter(Boolean);
  const others = repos.filter(repo => !pinnedRepos.includes(repo.name));
  const cards = [...pinned, ...others].slice(0, 12);
  let selected = '전체';
  const languages = new Set(cards.map(repo => repo.language || '기타'));
  function renderSelection() {
    const query = search.value.trim().toLowerCase();
    clearSearch.hidden = !query;
    clearSearch.textContent = '“' + search.value.trim() + '” 검색 해제 ×';
    const visible = cards.filter(repo => {
      const matches = selected === '전체' || (repo.language || '기타') === selected;
      const text = [repo.name, repo.description].join(' ').toLowerCase();
      return matches && text.includes(query);
    });
    projects.replaceChildren(...visible.map(createCard));
    if (!visible.length) projects.textContent = '검색 조건에 맞는 프로젝트가 없습니다.';
    filters.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.textContent === selected));
    });
  }
  ['전체', ...languages].forEach(language => {
    const button = document.createElement('button');
    button.textContent = language;
    button.addEventListener('click', () => {
      selected = language;
      renderSelection();
    });
    filters.append(button);
  });
  search.addEventListener('input', renderSelection);
  clearSearch.addEventListener('click', () => {
    search.value = '';
    renderSelection();
    filters.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  });
  renderSelection();
}

function githubErrorMessage({ status, headers }) {
  const limited = headers.get('x-ratelimit-remaining') === '0' || headers.has('retry-after');
  if (status === 429 || (status === 403 && limited)) {
    return 'GitHub API 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요.';
  }
  if (status === 403) {
    return 'GitHub가 요청을 거부했습니다. 접근 권한이나 요청 제한을 확인해 주세요.';
  }
  if (status === 404) {
    return 'GitHub 사용자를 찾을 수 없습니다. 사용자 이름과 요청 주소를 확인해 주세요.';
  }
  if (status >= 500) {
    return 'GitHub 서버에 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
  return 'GitHub API 요청에 실패했습니다. 요청 주소와 설정을 확인해 주세요.';
}

function showProjectError(message) {
  projects.innerHTML = `<div>프로젝트를 불러올 수 없습니다.
    <p></p><button id="retry">다시 시도</button></div>`;
  projects.querySelector('p').textContent = message;
  projects.querySelector('#retry').addEventListener('click', loadProjects);
}

async function loadProjects() {
  projects.textContent = '프로젝트를 불러오는 중…';
  filters.replaceChildren();
  let response;
  try {
    response = await fetch(`https://api.github.com/users/${githubUser}/repos?sort=pushed&direction=desc&per_page=100`);
  } catch {
    showProjectError('GitHub에 연결하지 못했습니다. 네트워크 연결을 확인한 후 다시 시도해 주세요.');
    return;
  }

  if (!response.ok) {
    showProjectError(`${githubErrorMessage(response)} (HTTP ${response.status})`);
    return;
  }

  let repos;
  try {
    repos = await response.json();
  } catch (error) {
    showProjectError(error instanceof SyntaxError
      ? 'GitHub 응답 형식이 올바르지 않습니다. 잠시 후 다시 시도해 주세요.'
      : '응답을 받는 중 연결이 끊겼습니다. 네트워크 연결을 확인해 주세요.');
    return;
  }
  if (!Array.isArray(repos) || !repos.every(repo =>
    typeof repo?.name === 'string' && typeof repo.html_url === 'string' &&
    (!repo.pushed_at || Number.isFinite(Date.parse(repo.pushed_at)))
  )) {
    showProjectError('GitHub 저장소 목록의 응답 형식이 올바르지 않습니다.');
    return;
  }
  if (!repos.length) {
    projects.textContent = '표시할 프로젝트가 없습니다.';
    return;
  }
  renderRecent(repos);
  renderProjects(repos);
}

if (!githubUser.trim() || githubUser.startsWith('[')) {
  projects.textContent = 'GitHub 아이디를 설정하면 공개 저장소가 표시됩니다.';
  github.textContent = githubUser;
} else {
  github.href = 'https://github.com/' + githubUser;
  loadProjects();
}
