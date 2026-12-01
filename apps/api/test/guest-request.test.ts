import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HttpException } from '@nestjs/common';
import { parseOpeningIntent, sameOpeningContent } from '../src/guest-request.service';

const input = { key: 'synthetic-qr', requestKey: '1'.repeat(32), categoryId: 'category-a', language: 'tr', note: '  Havlu  ' };
test('opening intent normalizes the optional note and hashes its stable key', () => {
  const parsed = parseOpeningIntent(input);
  assert.equal(parsed.note, 'Havlu');
  assert.equal(parsed.language, 'TR');
  assert.equal(parsed.requestKeyHash.length, 64);
  assert.equal(parsed.requestKeyHash, parseOpeningIntent(input).requestKeyHash);
  assert.notEqual(parsed.requestKeyHash, parseOpeningIntent({ ...input, requestKey: '2'.repeat(32) }).requestKeyHash);
  assert.equal(parseOpeningIntent({ ...input, note: ' ' }).note, null);
});

test('same opening content is compared independently of target/status', () => {
  const parsed = parseOpeningIntent(input);
  assert.ok(sameOpeningContent({ categoryId: 'category-a', language: 'TR', note: 'Havlu' }, parsed));
  assert.ok(!sameOpeningContent({ categoryId: 'category-a', language: 'TR', note: 'Different' }, parsed));
  assert.ok(!sameOpeningContent({ categoryId: 'category-b', language: 'TR', note: 'Havlu' }, parsed));
  assert.ok(!sameOpeningContent({ categoryId: 'category-a', language: 'EN', note: 'Havlu' }, parsed));
});

test('invalid submission input is rejected before database access', () => {
  for (const body of [
    { ...input, requestKey: 'bad' }, { ...input, language: 'de' },
    { ...input, categoryId: '' }, { ...input, note: 'x'.repeat(501) },
  ]) assert.throws(() => parseOpeningIntent(body), (e) => e instanceof HttpException && e.getStatus() === 400);
});
