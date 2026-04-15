/**
 * Windows: Cursor/some sandboxes set GRADLE_USER_HOME under a very deep Temp path.
 * That makes Prefab header paths exceed MAX_PATH and breaks :react-native-screens native build.
 * Force a normal short Gradle home before invoking the CLI.
 */
const { spawnSync } = require('child_process');
const os = require('os');
const path = require('path');

const projectRoot = path.join(__dirname, '..');

function defaultGradleUserHome() {
  if (process.platform === 'win32') {
    // In-repo .gradle-local: DSL cache rename failures (Defender/IDE locks).
    // %LOCALAPPDATA%\... is still too long: Ninja hits MAX_PATH on Prefab headers under
    // Gradle transforms (react-native-screens CMake). Use a very short path at drive root.
    return path.join(process.env.SystemDrive || 'C:', 'rngradle');
  }
  // Non-Windows: short project-local path (avoids Cursor/sandbox MAX_PATH in Ninja).
  return path.join(projectRoot, '.gradle-local');
}

if (!process.env.GRADLE_USER_HOME) {
  process.env.GRADLE_USER_HOME = defaultGradleUserHome();
}
if (process.platform === 'win32') {
  process.env.USERPROFILE = process.env.USERPROFILE || os.homedir();
}

const extraArgs = process.argv.slice(2);
const result = spawnSync(
  'npx',
  ['react-native', 'run-android', ...extraArgs],
  {
    stdio: 'inherit',
    shell: true,
    env: process.env,
    cwd: projectRoot,
  },
);

process.exit(result.status === null ? 1 : result.status);
