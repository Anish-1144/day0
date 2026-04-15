/** Stop Gradle daemons for this project (works from Git Bash or cmd on Windows). */
const { spawnSync } = require('child_process');
const path = require('path');

const androidDir = path.join(__dirname, '..', 'android');
const win = process.platform === 'win32';
const result = spawnSync(win ? 'gradlew.bat' : './gradlew', ['--stop'], {
  cwd: androidDir,
  stdio: 'inherit',
  shell: true,
});

process.exit(result.status === null ? 1 : result.status);
