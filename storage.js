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

// --- Legacy progress migration -------------------------------------------
// The previous version stored checked districts as numeric indexes under
// LEGACY_STORAGE_KEY ('judenken_progress_full_129'). The current version
// stores district ids under STORAGE_KEY. On first load, legacy indexes are
// converted to ids and merged into the current data.
//
// Index mapping: the legacy list had 129 districts. In the current
// 130-district list, Kitakata Odatsu was inserted at index 128, shifting
// only the last district (Matsue Mihonoseki, legacy index 128) to 129.
// If a legacy value of 129 is present, the data was saved by the short-lived
// 130-district index-based version, so indexes are used as-is.
//
// The legacy key is left untouched as a backup. The migration flag prevents
// re-running the merge, so districts unchecked after migration stay
// unchecked.
const LEGACY_STORAGE_KEY = 'judenken_progress_full_129';
const MIGRATION_DONE_KEY = 'judenken_progress_migrated_to_id_v1';

function migrateLegacyProgress() {
  try {
    if (localStorage.getItem(MIGRATION_DONE_KEY)) return;

    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(MIGRATION_DONE_KEY, '1');
      return;
    }

    const legacy = JSON.parse(raw);
    if (!Array.isArray(legacy)) {
      localStorage.setItem(MIGRATION_DONE_KEY, '1');
      return;
    }

    const indexes = legacy.filter(
      (value) => Number.isInteger(value) && value >= 0 && value < districts.length
    );
    const usesCurrentOrder = indexes.includes(129);

    const merged = new Set(getSavedData());
    for (const legacyIndex of indexes) {
      const districtIndex =
        !usesCurrentOrder && legacyIndex === 128 ? 129 : legacyIndex;
      const district = districts[districtIndex];
      if (district) merged.add(district.id);
    }

    saveSavedData(merged);
    localStorage.setItem(MIGRATION_DONE_KEY, '1');
  } catch (error) {
    // If anything goes wrong, leave both keys untouched and continue
    // with the current data rather than breaking the page.
    console.warn('Legacy progress migration skipped:', error);
  }
}

migrateLegacyProgress();

// --- Share links -------------------------------------------------------
// The visited district indexes are packed into a bitset and encoded as
// base64url, so a whole record fits in a short ?s= URL parameter.
// Districts are only ever appended, so indexes in old links stay valid.
function encodeShareData(ids) {
  const indexById = new Map(districts.map((district, index) => [district.id, index]));
  const bytes = new Uint8Array(Math.ceil(districts.length / 8));
  ids.forEach((id) => {
    const index = indexById.get(id);
    if (index !== undefined) bytes[index >> 3] |= (1 << (index & 7));
  });
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeShareData(param) {
  try {
    const base64 = param.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    if (binary.length === 0 || binary.length > Math.ceil(districts.length / 8)) return null;
    const ids = [];
    for (let index = 0; index < districts.length; index += 1) {
      const byte = binary.charCodeAt(index >> 3) || 0;
      if (byte & (1 << (index & 7))) ids.push(districts[index].id);
    }
    return ids;
  } catch (error) {
    return null;
  }
}

function getShareUrl() {
  return SITE_URL + '?s=' + encodeShareData(getSavedData());
}
