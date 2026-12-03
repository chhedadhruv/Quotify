#!/usr/bin/env node
// Sets the iOS build number and the Android versionCode to the current local time as yymmddhh
// (for example 26120221 for 2026-12-02 21:00), so every release is higher than the last.
// The user-facing version (`expo.version`, for example 1.2.0) is edited by hand and is not touched.
//
//   node scripts/bump-version.mjs          write app.json
//   node scripts/bump-version.mjs --dry    print the value, change nothing
//
// If a release was already made in the same hour, the number is the previous one plus one,
// so it still increases. Both stores reject a build number that is not higher than the last.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const APP_JSON = fileURLToPath(new URL('../app.json', import.meta.url));
const ANDROID_MAX_VERSION_CODE = 2_100_000_000;

export function stamp(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  const yy = pad(date.getFullYear() % 100);
  return Number(`${yy}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}`);
}

// The next value: the clock stamp, or the highest number already used plus one.
export function nextVersion(current, now = new Date()) {
  const used = Math.max(Number(current.versionCode) || 0, Number(current.buildNumber) || 0);
  return Math.max(stamp(now), used + 1);
}

function main() {
  const dry = process.argv.includes('--dry');
  const raw = readFileSync(APP_JSON, 'utf8');
  const json = JSON.parse(raw);
  const expo = json.expo;
  const next = nextVersion({
    versionCode: expo.android?.versionCode,
    buildNumber: expo.ios?.buildNumber,
  });
  if (next > ANDROID_MAX_VERSION_CODE) {
    throw new Error(`${next} is above the Android versionCode limit`);
  }
  console.log(`version ${expo.version}, build number -> ${next}`);
  if (dry) return;
  expo.ios = {...expo.ios, buildNumber: String(next)};
  expo.android = {...expo.android, versionCode: next};
  const indent = /^\{\n( +)"/.exec(raw)?.[1].length ?? 2;
  writeFileSync(APP_JSON, `${JSON.stringify(json, null, indent)}\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
