#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.join(__dirname, '..');
const districtsFile = path.join(rootDir, 'districts.js');

function fail(message) {
  console.error(`Validation failed: ${message}`);
  process.exit(1);
}

const source = fs.readFileSync(districtsFile, 'utf8');
const sandbox = {
  console,
};

vm.createContext(sandbox);
vm.runInContext(source, sandbox, { filename: 'districts.js' });

const districts = vm.runInContext('districts', sandbox);
const createDistrictId = vm.runInContext('createDistrictId', sandbox);

if (!Array.isArray(districts)) {
  fail('districts is not an array');
}

const expectedTotal = 130;
if (districts.length !== expectedTotal) {
  fail(`expected ${expectedTotal} districts, got ${districts.length}`);
}

const seenIds = new Map();
for (const [index, district] of districts.entries()) {
  if (!district || typeof district !== 'object') {
    fail(`district at index ${index} is not an object`);
  }

  for (const key of ['region', 'pref', 'name', 'type', 'id']) {
    if (typeof district[key] !== 'string' || district[key].trim() === '') {
      fail(`district at index ${index} is missing a valid ${key}`);
    }
  }

  const expectedId = createDistrictId(district);
  if (district.id !== expectedId) {
    fail(`district id mismatch at index ${index}: expected ${expectedId}, got ${district.id}`);
  }

  if (seenIds.has(district.id)) {
    const firstIndex = seenIds.get(district.id);
    fail(`duplicate district id "${district.id}" at indexes ${firstIndex} and ${index}`);
  }
  seenIds.set(district.id, index);
}

console.log(`OK: ${districts.length} districts, ${seenIds.size} unique ids.`);
