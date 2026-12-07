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

document.getElementById('toggleVisitedBtn').addEventListener('click', () => {
  showVisited = !showVisited;
  renderList(showVisited);
});

renderList(showVisited);
