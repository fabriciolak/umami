// Sobe o servidor (porta 4174) e o Vite (porta 5173) juntos. Funciona no Windows também.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const win = process.platform === 'win32';
const procs = [];
function run(name, cmd, args) {
  const p = spawn(cmd, args, { cwd: root, stdio: 'inherit', shell: win, env: process.env });
  p.on('exit', (code) => {
    console.log(`[dev] ${name} saiu (${code ?? 'sinal'})`);
    for (const o of procs) if (o !== p) o.kill();
    process.exit(code ?? 0);
  });
  procs.push(p);
}
// o canvas e o runtime de efeitos precisam existir em dist/ antes de abrir o editor
run('canvas', 'npx', ['vite', 'build', '-c', 'vite.canvas.config.ts', '--watch', '--logLevel', 'warn']);
run('efeitos', 'npx', ['vite', 'build', '-c', 'vite.fx.config.ts', '--watch', '--logLevel', 'warn']);
run('servidor', 'node', ['server/index.mjs']);
run('editor', 'npx', ['vite', '--open']);
process.on('SIGINT', () => procs.forEach((p) => p.kill()));
