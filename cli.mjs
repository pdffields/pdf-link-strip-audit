#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

function countMatches(str, regex) {
  let c = 0;
  while (regex.exec(str) !== null) c += 1;
  return c;
}

export function auditPdfLinks(buf, fileName = 'document.pdf') {
  if (!Buffer.isBuffer(buf) || buf.length < 12) {
    return { ok: false, fileName, error: 'Buffer too small to be a valid PDF.' };
  }
  const head = buf.subarray(0, Math.min(1024, buf.length)).toString('latin1');
  if (!head.includes('%PDF-')) {
    return { ok: false, fileName, error: 'Missing %PDF- header signature.' };
  }
  const raw = buf.toString('latin1');
  const linkAnnotations = countMatches(raw, /\/Subtype\s*\/Link\b/g);
  const uriActions = countMatches(raw, /\/S\s*\/URI\b/g);
  const gotoRemoteActions = countMatches(raw, /\/S\s*\/GoToR\b/g);
  const launchActions = countMatches(raw, /\/S\s*\/Launch\b/g);

  const uris = [];
  const uriRegex = /\/URI\s*\(([^()]{1,300})\)/g;
  let m;
  while ((m = uriRegex.exec(raw)) !== null && uris.length < 200) {
    const clean = m[1].replace(/[^\x20-\x7e]/g, '').trim();
    if (clean && !uris.includes(clean)) uris.push(clean);
  }
  const externalHttpCount = uris.filter((u) => /^https?:\/\//i.test(u)).length;
  const mailtoCount = uris.filter((u) => /^mailto:/i.test(u)).length;
  const totalInteractiveLinks = Math.max(linkAnnotations, uriActions + gotoRemoteActions + launchActions);

  return {
    ok: true,
    fileName: path.basename(fileName),
    bytes: buf.length,
    linkAnnotations,
    uriActions,
    gotoRemoteActions,
    launchActions,
    externalHttpCount,
    mailtoCount,
    sampleUris: uris.slice(0, 25),
    hasLinks: totalInteractiveLinks > 0 || uris.length > 0
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: node cli.mjs <file.pdf> [--json]');
    process.exit(1);
  }
  const report = auditPdfLinks(fs.readFileSync(target), target);
  if (asJson) console.log(JSON.stringify(report, null, 2));
  else if (!report.ok) {
    console.error(`FAIL ${report.fileName}: ${report.error}`);
    process.exit(2);
  } else {
    console.log(`PDF Link Audit: ${report.fileName} (${report.bytes} B)`);
    console.log(`  /Link Annotations: ${report.linkAnnotations} | /URI: ${report.uriActions} | /GoToR: ${report.gotoRemoteActions} | /Launch: ${report.launchActions}`);
    console.log(`  Clean (No Links): ${report.hasLinks ? 'NO' : 'YES'}`);
    for (const u of report.sampleUris) console.log(`  URI: ${u}`);
  }
}
