function getSavedData() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(parsed)) return [];
    // Ignore anything that is not the id of an existing district, so a
    // damaged or outdated saved value can never break the page or
    // inflate the progress count.
    const validIds = new Set(districts.map((district) => district.id));
    return parsed.filter((id) => typeof id === 'string' && validIds.has(id));
  } catch (error) {
    console.warn('Saved progress could not be read; starting empty:', error);
    return [];
  }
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
    deleteRecord(id);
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
// (later districts are appended at the end, so these indexes stay valid)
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

// --- Visit records -------------------------------------------------------
// Optional per-district visit date and one-line memo, stored separately
// from the progress data under RECORDS_KEY as
// { districtId: { date: 'YYYY-MM-DD', memo: '...' } }.
// A record is removed when its district is unchecked.
const RECORDS_KEY = 'judenken_records_by_id_v1';

function sanitizeRecord(record) {
  if (!record || typeof record !== 'object') return null;
  const date = typeof record.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.date) ? record.date : '';
  const memo = typeof record.memo === 'string' ? record.memo.slice(0, 200) : '';
  if (!date && !memo) return null;
  return { date, memo };
}

function getRecords() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECORDS_KEY));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const validIds = new Set(districts.map((district) => district.id));
    const records = {};
    Object.entries(parsed).forEach(([id, record]) => {
      const clean = validIds.has(id) ? sanitizeRecord(record) : null;
      if (clean) records[id] = clean;
    });
    return records;
  } catch (error) {
    return {};
  }
}

function saveRecords(records) {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch (error) {
    console.warn('Records could not be saved:', error);
  }
}

function setRecord(id, patch) {
  const records = getRecords();
  const clean = sanitizeRecord({ ...(records[id] || {}), ...patch });
  if (clean) records[id] = clean;
  else delete records[id];
  saveRecords(records);
}

function deleteRecord(id) {
  const records = getRecords();
  if (id in records) {
    delete records[id];
    saveRecords(records);
  }
}

// --- Backup (export / import) ---------------------------------------------
// Export downloads progress + records as one JSON file. Import merges
// into the current data (nothing is removed) and ignores unknown ids,
// so a backup can be restored on another device or browser.
function exportProgress() {
  const payload = {
    app: 'judenken-checker',
    version: 1,
    exportedAt: new Date().toISOString(),
    visited: getSavedData(),
    records: getRecords(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'judenken-checker-backup.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importProgressText(text) {
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false };
    const validIds = new Set(districts.map((district) => district.id));

    const merged = new Set(getSavedData());
    if (Array.isArray(data.visited)) {
      data.visited.forEach((id) => {
        if (typeof id === 'string' && validIds.has(id)) merged.add(id);
      });
    }
    saveSavedData(merged);

    if (data.records && typeof data.records === 'object' && !Array.isArray(data.records)) {
      const records = getRecords();
      Object.entries(data.records).forEach(([id, record]) => {
        const clean = validIds.has(id) ? sanitizeRecord(record) : null;
        if (clean) records[id] = clean;
      });
      saveRecords(records);
    }
    return { ok: true, visitedCount: merged.size };
  } catch (error) {
    return { ok: false };
  }
}
