let showVisited = false;

function getSavedData() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function renderList() {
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

    const list = document.createElement('div');
    list.className = 'district-list';

    visibleItems.forEach(({ id, pref, name, type }) => {
      const item = document.createElement('label');
      item.className = 'district-item';
      if (savedSet.has(id)) item.classList.add('checked');
      item.innerHTML = `
        <div class="check-area">
          <input type="checkbox" onchange="toggleCheck(this, '${id}')" ${savedSet.has(id) ? 'checked' : ''}>
        </div>
        <div class="district-info">
          <span class="pref-name">${pref}</span>
          <span class="district-name">${name}</span>
          <span class="type-badge">${type}</span>
        </div>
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
      ? '<strong>表示できる訪問済み地区がありません</strong>まだチェックされた地区はありません。'
      : '<strong>行きたい候補をすべて巡りました</strong>すごいです！必要なら「訪問済みを表示」で記録を見返せます。';
    container.appendChild(empty);
  }

  updateUI();
}

function toggleCheck(checkbox, id) {
  const savedSet = new Set(getSavedData());
  if (checkbox.checked) {
    savedSet.add(id);
  } else {
    savedSet.delete(id);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...savedSet].sort()));
  renderList();
}

const SITE_URL = 'https://shiro354.github.io/judenken-checker/';
function updateUI() {
  const checkedCount = getSavedData().length;
  const total = districts.length;
  const percentage = Math.round((checkedCount / total) * 100);
  document.getElementById('progressBar').style.width = percentage + '%';
  document.getElementById('statusText').innerText = `${checkedCount} / ${total} 地区 (${percentage}%)`;
  const tweetText = `重伝建制覇の旅！現在、${checkedCount}/${total}地区 (${percentage}%)を達成しました！ ぜひチェックしてね！　＃重伝建 ＃町並み ＃旅行 ${SITE_URL}`;
  const url = 'https://x.com/intent/tweet?text=' + encodeURIComponent(tweetText);
  document.getElementById('tweetBtn').href = url;
  document.getElementById('toggleVisitedBtn').innerText = showVisited ? '未訪問だけ表示' : '訪問済みを表示';
}

document.getElementById('toggleVisitedBtn').addEventListener('click', () => {
  showVisited = !showVisited;
  renderList();
});

renderList();
