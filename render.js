const SITE_URL = 'https://shiro354.github.io/judenken-checker/';

// Id of the district checked just now; its stamp plays the press
// animation once after the list re-renders.
let pendingStampId = null;

// When a share link (?s=...) is opened, this holds the shared record
// and the page renders it read-only instead of the visitor's own data.
let sharedData = null;

function setSharedData(ids) {
  sharedData = ids;
}

function isSharedView() {
  return sharedData !== null;
}

// Current search text; empty means no filtering. Matches name, pref,
// type and region by substring. Records (date/memo) are not searched.
let searchQuery = '';

function setSearchQuery(query) {
  searchQuery = query;
}

function matchesSearch(district) {
  if (!searchQuery) return true;
  return district.name.includes(searchQuery)
    || district.pref.includes(searchQuery)
    || district.type.includes(searchQuery)
    || district.region.includes(searchQuery);
}

function renderList(showVisited) {
  const container = document.getElementById('listContainer');
  const savedData = isSharedView() ? sharedData : getSavedData();
  const savedSet = new Set(savedData);
  const records = isSharedView() ? {} : getRecords();
  container.innerHTML = '';

  const grouped = districts.reduce((acc, district) => {
    if (!acc[district.region]) acc[district.region] = [];
    acc[district.region].push(district);
    return acc;
  }, {});

  let visibleRegionCount = 0;
  let totalVisible = 0;

  Object.entries(grouped).forEach(([region, items]) => {
    const visibleItems = items.filter((district) => matchesSearch(district) && (showVisited || !savedSet.has(district.id)));
    if (visibleItems.length === 0) return;
    totalVisible += visibleItems.length;

    const regionCard = document.createElement('section');
    regionCard.className = 'region-card';
    visibleRegionCount += 1;

    const regionTitle = document.createElement('h2');
    regionTitle.className = 'region-title';
    regionTitle.innerHTML = `
      <span>${region}</span>
      <span class="region-count">${searchQuery ? `${visibleItems.length}地区` : showVisited ? `${items.length}地区` : `あと${visibleItems.length}地区`}</span>
    `;
    regionCard.appendChild(regionTitle);

    const visitedInRegion = items.filter(({ id }) => savedSet.has(id)).length;
    const regionPct = Math.round((visitedInRegion / items.length) * 100);
    const regionProgress = document.createElement('div');
    regionProgress.className = 'region-progress';
    regionProgress.innerHTML = `<div class="region-progress-bar" style="width: ${regionPct}%"></div>`;
    regionCard.appendChild(regionProgress);

    const list = document.createElement('div');
    list.className = 'district-list';

    visibleItems.forEach(({ id, pref, name, type }) => {
      const item = document.createElement('label');
      item.className = 'district-item';
      if (savedSet.has(id)) item.classList.add('checked');
      // Slight per-district tilt so the seals look hand-pressed.
      const tilt = [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 13 - 6;
      item.style.setProperty('--stamp-rot', `${tilt}deg`);
      if (id === pendingStampId) {
        item.classList.add('stamping');
        pendingStampId = null;
      }
      item.innerHTML = `
        <div class="check-area">
          <input type="checkbox" onchange="toggleCheck(this, '${id}')" ${savedSet.has(id) ? 'checked' : ''} ${isSharedView() ? 'disabled' : ''}>
        </div>
        <div class="district-info">
          <span class="pref-name">${pref}</span>
          <span class="district-name">${name}</span>
          <span class="type-badge">${type}</span>
        </div>
        <span class="stamp" aria-hidden="true">済</span>
      `;
      if (showVisited && !isSharedView() && savedSet.has(id)) {
        const editor = document.createElement('div');
        editor.className = 'record-editor';
        const record = records[id] || {};
        const dateInput = document.createElement('input');
        dateInput.type = 'date';
        dateInput.className = 'record-date';
        dateInput.value = record.date || '';
        dateInput.setAttribute('aria-label', '訪問日');
        dateInput.addEventListener('change', () => setRecord(id, { date: dateInput.value }));
        const memoInput = document.createElement('input');
        memoInput.type = 'text';
        memoInput.className = 'record-memo';
        memoInput.placeholder = '一言メモ';
        memoInput.maxLength = 100;
        memoInput.value = record.memo || '';
        memoInput.setAttribute('aria-label', '一言メモ');
        memoInput.addEventListener('change', () => setRecord(id, { memo: memoInput.value }));
        editor.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
        });
        editor.append(dateInput, memoInput);
        item.appendChild(editor);
      }
      list.appendChild(item);
    });

    regionCard.appendChild(list);
    container.appendChild(regionCard);
  });

  if (visibleRegionCount === 0) {
    const empty = document.createElement('section');
    empty.className = 'empty-state';
    if (searchQuery) {
      const strong = document.createElement('strong');
      strong.textContent = `「${searchQuery}」に一致する地区が見つかりませんでした`;
      empty.appendChild(strong);
      empty.append('いまの表示条件（訪問済み／未訪問）に合う地区がありません。');
    } else {
      empty.innerHTML = showVisited
        ? '<strong>まだ訪問済みの地区がありません</strong>地区をチェックすると、ここに表示されます。'
        : '<strong>行きたい候補をすべて巡りました</strong>すごいです！必要なら「訪問済みを表示」で記録を見返せます。';
    }
    container.appendChild(empty);
  }

  const searchResult = document.getElementById('searchResult');
  if (searchResult) {
    searchResult.textContent = searchQuery ? `${totalVisible} 件` : '';
  }

  updateUI(showVisited);
}

function updateUI(showVisited) {
  const checkedCount = isSharedView() ? sharedData.length : getSavedData().length;
  const total = districts.length;
  const percentage = Math.round((checkedCount / total) * 100);
  document.getElementById('progressBar').style.width = percentage + '%';
  document.getElementById('statusText').innerText = `${checkedCount} / ${total} 地区 (${percentage}%)`;
  const miniStatus = document.getElementById('miniStatus');
  if (miniStatus) miniStatus.innerText = `${checkedCount} / ${total} 地区 (${percentage}%)`;
  const miniFill = document.getElementById('miniFill');
  if (miniFill) miniFill.style.width = percentage + '%';
  const shareLink = isSharedView() ? SITE_URL : getShareUrl();
  const tweetText = `重伝建制覇の旅！現在、${checkedCount}/${total}地区 (${percentage}%)を達成しました！ ぜひチェックしてね！ #重伝建 #町並み #旅行 ${shareLink}`;
  const url = 'https://x.com/intent/tweet?text=' + encodeURIComponent(tweetText);
  const tweetBtn = document.getElementById('tweetBtn');
  tweetBtn.href = url;
  tweetBtn.style.display = isSharedView() ? 'none' : '';
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  if (copyLinkBtn) copyLinkBtn.style.display = isSharedView() ? 'none' : '';
  ['exportBtn', 'importBtn'].forEach((btnId) => {
    const btn = document.getElementById(btnId);
    if (btn) btn.style.display = isSharedView() ? 'none' : '';
  });
  const caption = document.querySelector('.progress-caption');
  if (caption) caption.style.display = isSharedView() ? 'none' : '';
  document.getElementById('toggleVisitedBtn').innerText = showVisited ? '未訪問だけ表示' : '訪問済みを表示';
}
