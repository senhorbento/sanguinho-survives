import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
let input = '';
for await (const chunk of process.stdin) input += chunk;
const event = JSON.parse(input || '{}');
if (!event.stop_hook_active && existsSync('node_modules')) {
  const result = spawnSync('npm', ['run', 'check'], { encoding: 'utf8', timeout: 100000 });
  if (result.status !== 0) console.log(JSON.stringify({ decision: 'block', reason: 'Checks failed: ' + (result.stdout || '') + (result.stderr || '') }));
}
