const stage = process.argv[2];
if (!['preview', 'complete'].includes(stage)) {
  console.error('Usage: node tools/release-stage.mjs <preview|complete>');
  process.exit(1);
}
if (stage === 'complete') {
  const { execFileSync } = await import('node:child_process');
  execFileSync('npm', ['run', 'seeds:release'], { stdio: 'inherit' });
}
console.log(`${stage} release stage validated`);
