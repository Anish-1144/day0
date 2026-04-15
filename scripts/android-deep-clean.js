/**
 * React Native (New Architecture): `./gradlew clean` often fails on `:app:externalNativeBuildCleanDebug`
 * because clean deletes per-package android codegen jni dirs under node_modules, then CMake re-runs
 * during the same clean and autolinking still expects those paths ("not an existing directory").
 *
 * Prefer this script, then run `npm run android`.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');

if (process.platform === 'win32') {
  const shortGradle = path.join(process.env.SystemDrive || 'C:', 'rngradle');
  const legacyGradle = path.join(
    process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
    'DotYearWallpaper-gradle',
  );
  for (const winGradle of [shortGradle, legacyGradle]) {
    try {
      fs.rmSync(winGradle, { recursive: true, force: true });
      console.log('Removed', winGradle);
    } catch {
      /* ignore */
    }
  }
}

function rm(p) {
  try {
    fs.rmSync(p, { recursive: true, force: true });
    console.log('Removed', path.relative(root, p) || p);
  } catch {
    /* ignore */
  }
}

function cleanPkgAndroid(pkgRoot) {
  rm(path.join(pkgRoot, 'android', '.cxx'));
  rm(path.join(pkgRoot, 'android', 'build'));
}

for (const rel of [
  path.join('.gradle-local'),
  path.join('android', 'app', '.cxx'),
  path.join('android', 'app', 'build'),
  path.join('android', 'build'),
]) {
  rm(path.join(root, rel));
}

const nm = path.join(root, 'node_modules');
if (fs.existsSync(nm)) {
  for (const ent of fs.readdirSync(nm, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    if (ent.name.startsWith('.')) continue;
    const p = path.join(nm, ent.name);
    if (ent.name.startsWith('@')) {
      for (const sub of fs.readdirSync(p, { withFileTypes: true })) {
        if (sub.isDirectory()) cleanPkgAndroid(path.join(p, sub.name));
      }
    } else {
      cleanPkgAndroid(p);
    }
  }
}

console.log('\nDone. Next: npm run android  (skip `./gradlew clean` for native RN projects)\n');
