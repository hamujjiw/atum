import { expect, test } from './base.ts'
import { adminOpen } from '../../src/domain/adminAccess.ts'
import { normalizeCloset } from '../../src/domain/closet.ts'
import { afterSignInPath, safeReturnPath } from '../../src/domain/returnPath.ts'
import { clampDisplayName, sanitizeAppState } from '../../src/domain/stateSafety.ts'
import { mergeProgress, mergeSrs } from '../../src/domain/syncMerge.ts'
import { initialState, stripAdminFlags } from '../../src/services/local/store.ts'
import type { ProgressDoc } from '../../src/domain/progressModel.ts'
import type { SrsDoc } from '../../src/services/types.ts'

test('stripAdminFlags menghapus auth.admin dan demo.admin tanpa mutasi sambil menjaga demo.preset', () => {
  const input = initialState()
  input.auth = { status: 'linked', provider: 'email', uid: 'u-1', admin: true }
  input.demo = { homeStatus: 'test', preset: true, admin: true }

  const stripped = stripAdminFlags(input)
  expect(stripped).not.toBe(input)
  expect(stripped.auth).toEqual({ status: 'linked', provider: 'email', uid: 'u-1' })
  expect(Object.hasOwn(stripped.auth, 'admin')).toBe(false)
  expect(stripped.demo).toEqual({ homeStatus: 'test', preset: true })
  expect(Object.hasOwn(stripped.demo, 'admin')).toBe(false)
  expect(input.auth.admin).toBe(true)
  expect(input.demo.admin).toBe(true)
  expect(adminOpen(stripped)).toBe(false)

  const clean = initialState()
  expect(stripAdminFlags(clean)).toBe(clean)

  const falseAdmin = {
    ...initialState(),
    auth: { status: 'linked' as const, provider: 'email' as const, admin: false },
    demo: { homeStatus: 'normal' as const, admin: false },
  }
  const strippedFalse = stripAdminFlags(falseAdmin)
  expect(Object.hasOwn(strippedFalse.auth, 'admin')).toBe(false)
  expect(Object.hasOwn(strippedFalse.demo, 'admin')).toBe(false)
  expect(strippedFalse.demo.preset).toBeUndefined()

  // Preset lama hanya membawa demo.admin: true tanpa demo.preset — harus diubah jadi preset: true non-hak-istimewa.
  const legacyPreset = {
    ...initialState(),
    auth: { status: 'guest' as const, provider: null },
    demo: { homeStatus: 'normal' as const, admin: true },
  }
  const strippedLegacy = stripAdminFlags(legacyPreset)
  expect(Object.hasOwn(strippedLegacy.demo, 'admin')).toBe(false)
  expect(strippedLegacy.demo.preset).toBe(true)
  expect(adminOpen(strippedLegacy)).toBe(false)
})

test('clampDisplayName memotong per code point Unicode tanpa surrogate yatim', () => {
  const boundary = 'a'.repeat(119) + '𠮷'
  expect(boundary.length).toBe(121) // 121 unit UTF-16, 120 code point
  expect(clampDisplayName(`  ${boundary}  `)).toBe(boundary)
  expect(clampDisplayName(`${boundary}extra`)).toBe(boundary)
  expect(clampDisplayName('a'.repeat(120) + '𠮷')).toBe('a'.repeat(120))
  expect(clampDisplayName('Rina\uD83D')).toBe('Rina')
  expect(clampDisplayName('   ')).toBe('')
})

test('safeReturnPath dan afterSignInPath menolak backslash, protocol-relative, dan karakter kontrol', () => {
  expect(safeReturnPath('/pengaturan')).toBe('/pengaturan')
  expect(safeReturnPath('/ujian-jlpt/n5?sesi=2#atas')).toBe('/ujian-jlpt/n5?sesi=2#atas')

  const invalid = [
    null,
    undefined,
    '',
    'https://evil.com',
    'javascript:alert(1)',
    '//evil.com',
    '///evil.com',
    '/\\evil.com',
    '/foo\\bar',
    '/\t/evil.com',
    '/\nfoo',
    '/\rfoo',
    '/\x00foo',
    '/\x1ffoo',
    '/\x7ffoo',
  ]
  for (const candidate of invalid) {
    expect(safeReturnPath(candidate)).toBe('/belajar')
    expect(safeReturnPath(candidate, '/')).toBe('/')
  }

  expect(afterSignInPath('/pengaturan', false)).toBe('/')
  expect(afterSignInPath('/belajar', true)).toBe('/')
  expect(afterSignInPath('/pengaturan', true)).toBe('/pengaturan')
  expect(afterSignInPath('/\\evil.com', true)).toBe('/')
  expect(afterSignInPath('//evil.com', true)).toBe('/')
})

test('mergeRecords melewati kunci prototype-chain dan memakai Object.hasOwn', () => {
  const validLesson = { completedAt: 10, bestAccuracy: 0.9, timesCompleted: 1, sessionsDone: 1 }
  const malicious = JSON.parse(
    '{"__proto__":{"completedAt":1,"bestAccuracy":1,"timesCompleted":1,"sessionsDone":1,"polluted":true},"constructor":{"completedAt":1,"bestAccuracy":1,"timesCompleted":1,"sessionsDone":1},"prototype":{"completedAt":1,"bestAccuracy":1,"timesCompleted":1,"sessionsDone":1},"paw-01:one":{"completedAt":10,"bestAccuracy":0.9,"timesCompleted":1,"sessionsDone":1},"toString":{"completedAt":5,"bestAccuracy":0.5,"timesCompleted":1,"sessionsDone":1}}',
  ) as ProgressDoc['lessons']
  const baseProgress: ProgressDoc = {
    lessons: malicious,
    units: {},
    placement: null,
    guestLessonUsed: false,
  }
  const otherProgress: ProgressDoc = {
    lessons: JSON.parse(
      '{"__proto__":{"polluted":true},"paw-02:one":{"completedAt":20,"bestAccuracy":1,"timesCompleted":1,"sessionsDone":1}}',
    ) as ProgressDoc['lessons'],
    units: {},
    placement: null,
    guestLessonUsed: false,
  }

  const mergedProgress = mergeProgress(baseProgress, otherProgress)
  expect(Object.keys(mergedProgress.lessons).sort()).toEqual([
    'paw-01:one',
    'paw-02:one',
    'toString',
  ])
  expect(Object.hasOwn(mergedProgress.lessons, '__proto__')).toBe(false)
  expect(Object.hasOwn(mergedProgress.lessons, 'constructor')).toBe(false)
  expect(Object.hasOwn(mergedProgress.lessons, 'prototype')).toBe(false)
  expect(mergedProgress.lessons['paw-01:one']).toEqual(validLesson)
  expect(({} as Record<string, unknown>).polluted).toBeUndefined()

  const srsA: SrsDoc = {
    items: JSON.parse(
      '{"__proto__":{"lvl":9,"due":0,"ok":1,"ng":0,"last":1},"vocab:a":{"lvl":2,"due":0,"ok":1,"ng":0,"last":10}}',
    ) as SrsDoc['items'],
  }
  const mergedSrs = mergeSrs(srsA, { items: {} })
  expect(Object.keys(mergedSrs.items)).toEqual(['vocab:a'])
  expect(Object.hasOwn(mergedSrs.items, '__proto__')).toBe(false)
})

test('normalizeCloset membuang kunci prototype-chain dari claims', () => {
  const raw = JSON.parse(
    '{"migrated":4,"claims":{"__proto__":1,"constructor":1,"prototype":1,"unit:f-u1":1}}',
  )
  const closet = normalizeCloset(raw)
  expect(closet.claims).toEqual({ 'unit:f-u1': 1 })
  expect(Object.hasOwn(closet.claims, '__proto__')).toBe(false)
  expect(Object.hasOwn(closet.claims, 'constructor')).toBe(false)
  expect(Object.hasOwn(closet.claims, 'prototype')).toBe(false)
  expect(({} as Record<string, unknown>).toString).toBe(Object.prototype.toString)
})

test('sanitizeAppState membuang kunci prototype-chain dari srs, lessons, dan units', () => {
  const base = initialState()
  base.progress.lessons = JSON.parse(
    '{"__proto__":{"completedAt":1},"constructor":{"completedAt":1},"prototype":{"completedAt":1},"paw-01:one":{"completedAt":1,"bestAccuracy":1,"timesCompleted":1,"sessionsDone":1}}',
  ) as ProgressDoc['lessons']
  base.progress.units = JSON.parse(
    '{"__proto__":{"status":"completed"},"constructor":{"status":"completed"},"prototype":{"status":"completed"},"f-u1":{"status":"completed"}}',
  ) as ProgressDoc['units']
  base.srs.items = JSON.parse(
    '{"__proto__":{"lvl":1,"due":0,"ok":1,"ng":0,"last":1},"constructor":{"lvl":1,"due":0,"ok":1,"ng":0,"last":1},"prototype":{"lvl":1,"due":0,"ok":1,"ng":0,"last":1},"vocab:a":{"lvl":1,"due":0,"ok":1,"ng":0,"last":1}}',
  ) as SrsDoc['items']

  const sanitized = sanitizeAppState(base, new Set(['f-u1']), 1000)
  for (const record of [
    sanitized.progress.lessons,
    sanitized.progress.units,
    sanitized.srs.items,
  ]) {
    expect(Object.hasOwn(record, '__proto__')).toBe(false)
    expect(Object.hasOwn(record, 'constructor')).toBe(false)
    expect(Object.hasOwn(record, 'prototype')).toBe(false)
  }
  expect(Object.keys(sanitized.progress.lessons)).toEqual(['paw-01:one'])
  expect(Object.keys(sanitized.progress.units)).toEqual(['f-u1'])
  expect(Object.keys(sanitized.srs.items)).toEqual(['vocab:a'])
})
