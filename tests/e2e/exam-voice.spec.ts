import { expect, test } from './base.ts'

// Soal ujian kota dan tahap yang punya tombol dengar memakai rekaman, bukan suara perangkat (laporan pemilik
// 1 Desember 2026: "テーブルがあります" di ujian Fukuoka dibacakan suara perangkat).
test('ujian: setiap kalimat soal dengar dan baca di ujian Paw punya klip rekaman', async ({
  page,
}) => {
  await page.goto('/')
  const missing = await page.evaluate(async () => {
    const examPath = '/src/screens/lesson/pawExam.ts'
    const voicePath = '/src/domain/voice.ts'
    const contentPath = '/src/services/local/contentService.ts'
    const { pawExams } = await import(examPath)
    const { voiceKey, isSilent } = await import(voicePath)
    const { kanaOf } = await import(contentPath)
    const index = await (await fetch('/src/assets/voice/index.json')).json()
    const out: string[] = []
    for (const exam of Object.values(pawExams) as {
      id: string
      questions: {
        type: string
        audioText?: string
        prompt?: { jp?: string; audioText?: string }
      }[]
    }[])
      for (const question of exam.questions) {
        const text =
          question.type === 'L02'
            ? question.audioText
            : question.type === 'L03'
              ? (question.prompt?.audioText ?? question.prompt?.jp)
              : undefined
        if (!text || isSilent(kanaOf(text))) continue
        // Kalimat berkanji diputar dari klip bacaan kananya kalau tidak punya klip sendiri (audioService, G45).
        if (!index.clips[voiceKey(text)] && !index.clips[voiceKey(kanaOf(text))])
          out.push(`${exam.id}: ${text}`)
      }
    return [...new Set(out)]
  })
  expect(missing).toEqual([])
})
