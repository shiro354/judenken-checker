function getSavedData() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveSavedData(savedData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...savedData].sort()));
}

function toggleSavedDistrict(id, checked) {
  const savedSet = new Set(getSavedData());
  if (checked) {
    savedSet.add(id);
  } else {
    savedSet.delete(id);
  }
  saveSavedData(savedSet);
}
