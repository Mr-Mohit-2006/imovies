const { spawn } = require('child_process');
const path = require('path');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function runProcess(name, args, cwd, color) {
  const child = spawn(npmCmd, args, {
    cwd,
    stdio: 'pipe',
    shell: isWin
  });

  const prefix = `${color}[${name}]\x1b[0m `;
  child.stdout.on('data', (chunk) => {
    chunk
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .forEach((line) => process.stdout.write(`${prefix}${line}\n`));
  });
  child.stderr.on('data', (chunk) => {
    chunk
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .forEach((line) => process.stderr.write(`${prefix}${line}\n`));
  });
  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`${prefix}exited with code ${code}`);
    }
  });
  return child;
}

const rootDir = path.resolve(__dirname, '..');
const server = runProcess('server', ['run', 'dev'], path.join(rootDir, 'server'), '\x1b[36m');
const client = runProcess('client', ['run', 'dev'], path.join(rootDir, 'client'), '\x1b[35m');

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
