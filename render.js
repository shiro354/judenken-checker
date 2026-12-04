const SITE_URL = 'https://shiro354.github.io/judenken-checker/';

// Id of the district checked just now; its stamp plays the press
// animation once after the list re-renders.
let pendingStampId = null;

function renderList(showVisited) {
  const container = document.getElementById('listContainer');
  const savedData = getSavedData();
  const savedSet = new Set(savedData);
  container.innerHTML = '';

  const grouped = districts.reduce((acc, district) => {
    if (!acc[district.region]) acc[district.region] = [];
    acc[district.region].push(district);
    return acc;
  }, {});

  let visibleRegionCount = 0;

  Object.entries(grouped).forEach(([region, items]) => {
    const visibleItems = items.filter(({ id }) => showVisited || !savedSet.has(id));
    if (visibleItems.length === 0) return;

    const regionCard = document.createElement('section');
    regionCard.className = 'region-card';
    visibleRegionCount += 1;

    const regionTitle = document.createElement('h2');
    regionTitle.className = 'region-title';
    regionTitle.innerHTML = `
      <span>${region}</span>
      <span class="region-count">${showVisited ? `${items.length}地区` : `あと${visibleItems.length}地区`}</span>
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
          <input type="checkbox" onchange="toggleCheck(this, '${id}')" ${savedSet.has(id) ? 'checked' : ''}>
        </div>
        <div class="district-info">
          <span class="pref-name">${pref}</span>
          <span class="district-name">${name}</span>
          <span class="type-badge">${type}</span>
        </div>
        <span class="stamp" aria-hidden="true">済</span>
      `;
      list.appendChild(item);
    });

    regionCard.appendChild(list);
    container.appendChild(regionCard);
  });

  if (visibleRegionCount === 0) {
    const empty = document.createElement('section');
    empty.className = 'empty-state';
    empty.innerHTML = showVisited
      ? '<strong>まだ訪問済みの地区がありません</strong>地区をチェックすると、ここに表示されます。'
      : '<strong>行きたい候補をすべて巡りました</strong>すごいです！必要なら「訪問済みを表示」で記録を見返せます。';
    container.appendChild(empty);
  }

  updateUI(showVisited);
}

function updateUI(showVisited) {
  const checkedCount = getSavedData().length;
  const total = districts.length;
  const percentage = Math.round((checkedCount / total) * 100);
  document.getElementById('progressBar').style.width = percentage + '%';
  document.getElementById('statusText').innerText = `${checkedCount} / ${total} 地区 (${percentage}%)`;
  const tweetText = `重伝建制覇の旅！現在、${checkedCount}/${total}地区 (${percentage}%)を達成しました！ ぜひチェックしてね！ #重伝建 #町並み #旅行 ${SITE_URL}`;
  const url = 'https://x.com/intent/tweet?text=' + encodeURIComponent(tweetText);
  document.getElementById('tweetBtn').href = url;
  document.getElementById('toggleVisitedBtn').innerText = showVisited ? '未訪問だけ表示' : '訪問済みを表示';
}
