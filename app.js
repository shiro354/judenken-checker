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

const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('input', () => {
    setSearchQuery(searchInput.value.trim());
    renderList(showVisited);
  });
}

renderList(showVisited);

// On narrow screens the progress panel itself does not stick (that
// juddered on slow scrolls). Instead a slim fixed bar slides in once
// the panel has scrolled away, and slides out near the top. The fixed
// bar is outside the document flow, so it cannot feed back into the
// scroll position. Thresholds keep a hysteresis gap.
const miniBar = document.getElementById('miniBar');
const stickySentinel = document.getElementById('stickySentinel');
if (miniBar && stickySentinel) {
  let miniVisible = false;
  let ticking = false;
  const updateMiniBar = () => {
    ticking = false;
    const stickPoint = stickySentinel.offsetTop;
    if (!miniVisible && window.scrollY > stickPoint + 48) {
      miniVisible = true;
      miniBar.classList.add('visible');
    } else if (miniVisible && window.scrollY < stickPoint - 8) {
      miniVisible = false;
      miniBar.classList.remove('visible');
    }
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateMiniBar);
    }
  }, { passive: true });
}
