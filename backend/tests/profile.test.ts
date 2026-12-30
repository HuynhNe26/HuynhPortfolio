import assert from 'node:assert/strict';
import { test } from 'node:test';
import { profileSchema } from '../src/validation.js';

const patch = profileSchema.partial().strict();

test('profile patches keep Vietnamese, English and shared fields separate', () => {
  const changes = {
    headline: 'Lập trình viên web',
    translations: { en: { headline: 'Web developer', resumeUrl: '/cv/english.pdf' } },
    email: 'owner@example.org',
  };
  assert.deepEqual(patch.parse(changes), changes);
  const englishOnly = { translations: { en: { location: '', availability: '', resumeUrl: '' } } };
  assert.deepEqual(patch.parse(englishOnly), englishOnly);
  assert.deepEqual(patch.parse({ skills: ['Next.js'] }), { skills: ['Next.js'] });
});

test('English profile copy accepts only localized fields with the same constraints as Vietnamese', () => {
  for (const invalid of [
    { name: 'x' },
    { title: '' },
    { headline: 'a'.repeat(201) },
    { introduction: 'short' },
    { biography: 'short' },
    { dateOfBirth: 'a'.repeat(51) },
    { hometown: 'a'.repeat(101) },
    { location: 'a'.repeat(101) },
    { availability: 'a'.repeat(151) },
    { resumeUrl: 'javascript:alert(1)' },
  ]) {
    assert.equal(patch.safeParse(invalid).success, false);
    assert.equal(patch.safeParse({ translations: { en: invalid } }).success, false);
  }
  for (const translations of [{ vi: {} }, { en: { email: 'owner@example.org' } }, { en: { skills: [] } }]) {
    assert.equal(patch.safeParse({ translations }).success, false);
  }
});
