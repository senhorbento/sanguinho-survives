import { readFileSync, writeFileSync } from 'node:fs';
const dir = 'data/seeds/';
const read = name => JSON.parse(readFileSync(dir + name + '.json', 'utf8'));
const campaign = read('campaign');
const blacklist = read('blacklist');
const candidates = read('candidates');
const [action, chapter, difficulty, seed, ...reason] = process.argv.slice(2);
if (action === 'report') console.log(JSON.stringify({ approved: campaign.entries.length, candidates: candidates.entries.length, blacklisted: blacklist.entries.length }, null, 2));
else if (action === 'blacklist') {
  if (!seed || !reason.length || !/^[1-5]$/.test(chapter) || !/^(?:[1-9]|1[0-5])$/.test(difficulty)) throw new Error('Usage: blacklist <chapter> <difficulty> <seed> <reason>');
  blacklist.entries.push({chapter: Number(chapter), difficulty: Number(difficulty), seed, reason: reason.join(' '), date: new Date().toISOString(), generatorVersion: campaign.generatorVersion});
  writeFileSync(dir + 'blacklist.json', JSON.stringify(blacklist, null, 2) + '\n');
} else if (action === 'release') {
  const e = campaign.entries;
  const slots = new Set(e.map(x => `${x.chapter}:${x.level}`));
  if (e.length !== 35 || slots.size !== 35 || new Set(e.map(x => x.seed)).size !== 35 || new Set(e.map(x => x.layoutHash)).size !== 35 || e.some(x => !x.seed || !x.layoutHash || x.approved !== true || !x.approvedBy || !x.evidence || x.generatorVersion !== campaign.generatorVersion || !Number.isFinite(x.score) || x.score < 0 || x.score > 10 || !Number.isInteger(x.chapter) || x.chapter < 1 || x.chapter > 5 || !Number.isInteger(x.level) || x.level < 1 || x.level > 7 || blacklist.entries.some(b => b.seed === x.seed))) throw new Error('Campaign seed registry is not release-ready');
  console.log('Registry metadata checks passed; runtime certification evidence still required.');
} else throw new Error('Unknown action');
