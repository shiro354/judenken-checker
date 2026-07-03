let showVisited = false;

function toggleCheck(checkbox, id) {
  toggleSavedDistrict(id, checkbox.checked);
  renderList(showVisited);
}

document.getElementById('toggleVisitedBtn').addEventListener('click', () => {
  showVisited = !showVisited;
  renderList(showVisited);
});

renderList(showVisited);
