import assert from 'node:assert/strict';
import test from 'node:test';
import { auditPdfLinks } from './cli.mjs';

test('Test 1: detects /Link annotations, /URI URLs, mailto, and /Launch actions', () => {
  const buf = Buffer.from(
    '%PDF-1.7\n1 0 obj << /Type /Annot /Subtype /Link /A << /S /URI /URI (https://tracker.example.com/click?id=9) >> >> endobj\n' +
    '2 0 obj << /Type /Annot /Subtype /Link /A << /S /URI /URI (mailto:billing@example.com) >> >> endobj\n' +
    '3 0 obj << /S /Launch >> endobj\n%%EOF\n',
    'latin1'
  );
  const r = auditPdfLinks(buf, 'brochure.pdf');
  assert.equal(r.ok, true);
  assert.equal(r.linkAnnotations, 2);
  assert.equal(r.uriActions, 2);
  assert.equal(r.launchActions, 1);
  assert.equal(r.externalHttpCount, 1);
  assert.equal(r.mailtoCount, 1);
  assert.equal(r.hasLinks, true);
});

test('Test 2: clean link-free PDF reports hasLinks=false', () => {
  const buf = Buffer.from('%PDF-1.7\n1 0 obj << /Type /Page >> endobj\n%%EOF\n', 'latin1');
  const r = auditPdfLinks(buf, 'clean.pdf');
  assert.equal(r.ok, true);
  assert.equal(r.hasLinks, false);
});

test('Test 3: non-PDF buffer fails cleanly', () => {
  assert.equal(auditPdfLinks(Buffer.from('not a pdf document'), 'bad.pdf').ok, false);
});
