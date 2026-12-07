let showVisited = false;

function toggleCheck(checkbox, id) {
  if (isSharedView()) return;
  if (checkbox.checked) pendingStampId = id;
  toggleSavedDistrict(id, checkbox.checked);
  renderList(showVisited);
}

const shareParam = new URLSearchParams(window.location.search).get('s');
if (shareParam) {
  const sharedIds = decodeShareData(shareParam);
  if (sharedIds !== null) {
    setSharedData(sharedIds);
    showVisited = true;
    document.getElementById('shareBanner').style.display = 'flex';
    document.getElementById('pageFooter').style.display = 'none';
    document.getElementById('listContainer').classList.add('shared-view');
  }
}

document.getElementById('copyLinkBtn').addEventListener('click', async (event) => {
  const btn = event.currentTarget;
  try {
    await navigator.clipboard.writeText(getShareUrl());
    btn.innerText = 'コピーしました';
    setTimeout(() => { btn.innerText = '記録リンクをコピー'; }, 2000);
  } catch (error) {
    window.prompt('このリンクをコピーしてください', getShareUrl());
  }
});

document.getElementById('exportBtn').addEventListener('click', () => exportProgress());

const importFile = document.getElementById('importFile');
document.getElementById('importBtn').addEventListener('click', () => importFile.click());
importFile.addEventListener('change', async () => {
  const file = importFile.files[0];
  importFile.value = '';
  if (!file) return;
  const result = importProgressText(await file.text());
  if (result.ok) {
    renderList(showVisited);
    alert(`読み込みました（訪問済み ${result.visitedCount} 地区）`);
  } else {
    alert('読み込めませんでした。書き出ししたファイルを選んでください。');
  }
});

document.getElementById('toggleVisitedBtn').addEventListener('click', () => {
  showVisited = !showVisited;
  renderList(showVisited);
});

renderList(showVisited);

// When the progress panel sticks to the top while scrolling, collapse
// it to a slim strip (status + bar) on narrow screens.
const progressContainer = document.querySelector('.progress-container');
const stickySentinel = document.getElementById('stickySentinel');
if ('IntersectionObserver' in window && progressContainer && stickySentinel) {
  new IntersectionObserver(
    ([entry]) => {
      progressContainer.classList.toggle('compact', !entry.isIntersecting);
    },
    { rootMargin: '-9px 0px 0px 0px' }
  ).observe(stickySentinel);
}
