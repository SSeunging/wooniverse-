// 새 학습 사이트가 준비되면 해당 메뉴의 주소만 바꾸세요.
const learningSites = {
  labs: 'https://sseunging.github.io/wooniverse-base/#base',
  library: 'https://sseunging.github.io/wooniverse-core/',
  practice: './practice.html'
};

for (const link of document.querySelectorAll('[data-go]')) {
  link.href = learningSites[link.dataset.go];
  if (link.href === location.href.split('#')[0]) link.setAttribute('aria-current','page');
}

function followBookmark() {
  const key = location.hash.slice(1);
  if (Object.hasOwn(learningSites,key)) {
    location.replace(learningSites[key]);
  } else if (key === 'material-search') {
    const library = learningSites.library;
    location.replace(library === './library.html' ? library+'#material-search' : library);
  }
}

function parseNotices(text) {
  const notices = [];
  let current;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const heading = line.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (heading || !current) {
      current = {type:heading ? heading[1].trim() : '알림',title:heading ? heading[2] : line,body:[]};
      notices.push(current);
    } else if (!current.title) {
      current.title = line;
    } else {
      current.body.push(line);
    }
  }
  return notices.filter(notice => notice.title);
}

async function showNotices(list) {
  const state = list.querySelector('.notice-empty');
  try {
    const response = await fetch('./notices.txt',{cache:'no-cache'});
    if (!response.ok) throw new Error('Notice file unavailable');
    const notices = parseNotices(await response.text());
    if (!notices.length) {
      state.textContent = '아직 등록된 시험·수행평가 공지가 없어요.';
      return;
    }
    const rows = notices.map(({type,title,body}) => {
      const row = document.createElement('article');
      const tag = document.createElement('span');
      tag.textContent = type;
      tag.dataset.type = type;
      const heading = document.createElement('h3');
      heading.textContent = title;
      row.append(tag,heading);
      if (body.length) {
        const details = document.createElement('p');
        details.textContent = body.join('\n');
        row.append(details);
      }
      return row;
    });
    list.replaceChildren(...rows);
    const latest = document.querySelector('.latest-notice');
    latest.querySelector('span').textContent = notices[0].type+' · '+notices[0].title;
    latest.hidden = false;
    if (location.hash === '#notices') document.getElementById('notices').scrollIntoView();
  } catch {
    state.textContent = '공지를 불러오지 못했어요. 잠시 후 새로고침해 주세요.';
  }
}

const noticeList = document.getElementById('notice-list');
if (!noticeList && location.hash === '#practice') location.replace(learningSites.practice);
if (noticeList) {
  followBookmark();
  window.addEventListener('hashchange',followBookmark);
  showNotices(noticeList);
}
