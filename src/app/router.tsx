import { createBrowserRouter, createMemoryRouter, Navigate, type RouteObject } from 'react-router'
import { BooksLayout } from '@/screens/buku/BooksLayout'
import { BukuPawScreen } from '@/screens/buku/BukuPawScreen'
import { CityPicker } from '@/screens/city/CityPicker'
import { CityArrival } from '@/screens/city/CityArrival'
import { Home } from '@/screens/home/Home'
import { Intro } from '@/screens/intro/Intro'
import { KanaSession } from '@/screens/kana/KanaSession'
import { KanaTable } from '@/screens/kana/KanaTable'
import { KanaStage } from '@/screens/kana/KanaStage'
import { LessonRoute } from '@/screens/lesson/LessonRoute'
import { JlptRoute } from '@/screens/exam/JlptRoute'
import { AuthCallback } from '@/screens/login/AuthCallback'
import { NewPassword } from '@/screens/login/NewPassword'
import { Login } from '@/screens/login/Login'
import { Onboarding } from '@/screens/onboarding/Onboarding'
import { Profile } from '@/screens/profile/Profile'
import { Review } from '@/screens/review/Review'
import { KanaMarksLesson } from '@/screens/kana/KanaMarksLesson'
import { Settings } from '@/screens/settings/Settings'
import { Welcome } from '@/screens/welcome/Welcome'
import { WordBoard } from '@/screens/words/WordBoard'
import {
  bucketsForCity,
  bucketsForLevel,
  bucketsForStage,
  bucketsForTicket,
  bucketsForUnitOrPaw,
  VOICE_BUCKETS,
  type VoiceBucket,
} from '@/domain/voiceBuckets'
import { loadStories } from '@/services/local/contentService'
import { ensureVoiceBuckets, isVoiceBucketsReady } from '@/services/local/voicePack'
import { AppShell } from './AppShell'
import { BootSplash } from './BootSplash'
import { RouteError } from './RouteError'
import {
  KanaLearningEntry,
  RequireAdmin,
  RequireGuestQuota,
  RequireKana,
  RequireDemoTools,
  RequireGuestOrUser,
  RequireHomeLearning,
  RequireSignedOut,
  RequireUser,
  RootRedirect,
} from './guards'
import { TabLayout } from './TabLayout'

const CORE_VOICE_BUCKETS: readonly VoiceBucket[] = ['core']

type VoiceBucketSelector = (
  params: Readonly<Record<string, string | undefined>>,
  url: URL,
) => readonly VoiceBucket[]

const unitParamBuckets = (url: URL, fallback: readonly VoiceBucket[] = VOICE_BUCKETS) => {
  const unit = url.searchParams.get('unit')
  return unit ? bucketsForUnitOrPaw(unit) : fallback
}

/**
 * Rute yang menyusun soal atau memutar suara menunggu ember indeks suara yang dibutuhkannya: soal memilih
 * bentuknya dari ada tidaknya rekaman. Peta, tab, sambutan, dan masuk tidak menunggunya, jadi layar pertama
 * tampil tanpa indeks itu (main.tsx).
 */
const voiceGate = (
  children: RouteObject[],
  buckets: readonly VoiceBucket[] | VoiceBucketSelector = VOICE_BUCKETS,
): RouteObject => {
  const resolve = typeof buckets === 'function' ? buckets : () => buckets
  return {
    loader: async ({ params, request }) => {
      await ensureVoiceBuckets(resolve(params, new URL(request.url)))
      return null
    },
    shouldRevalidate: ({ nextParams, nextUrl }) =>
      !isVoiceBucketsReady(resolve(nextParams, nextUrl)),
    children,
  }
}

const routes: RouteObject[] = [
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <BootSplash />,
    children: [
      { index: true, element: <RootRedirect /> },
      { element: <RequireSignedOut />, children: [{ path: 'mulai', element: <Welcome /> }] },
      { path: 'masuk', element: <Login /> },
      { path: 'masuk/lanjut', element: <AuthCallback /> },
      { path: 'masuk/sandi-baru', element: <NewPassword /> },
      // Feed Atum sudah ditutup; tautan lama di luar aplikasi pulang ke awal.
      { path: 'feed-atum', element: <Navigate to="/" replace /> },
      // Publik: harga harus bisa dibaca tanpa akun, termasuk oleh penyedia pembayaran.
      {
        path: 'beli',
        lazy: async () => ({ Component: (await import('@/screens/plans/Plans')).Plans }),
      },
      {
        path: 'beli/bayar',
        lazy: async () => ({ Component: (await import('@/screens/plans/Checkout')).Checkout }),
      },
      {
        path: 'beli/selesai',
        lazy: async () => ({
          Component: (await import('@/screens/plans/PurchaseDone')).PurchaseDone,
        }),
      },
      {
        path: 'beli/riwayat',
        lazy: async () => ({
          Component: (await import('@/screens/plans/PurchaseHistory')).PurchaseHistory,
        }),
      },
      voiceGate(
        [
          // Tentang menyebut pengisi suara dari indeks suara; dimuat malas agar tidak membebani render pertama.
          {
            path: 'tentang',
            lazy: async () => ({ Component: (await import('@/screens/about/About')).About }),
          },
          {
            path: 'tentang/sumber',
            lazy: async () => ({
              Component: (await import('@/screens/about/About')).AboutSources,
            }),
          },
          {
            path: 'tentang/privasi',
            lazy: async () => ({
              Component: (await import('@/screens/about/About')).AboutPrivacy,
            }),
          },
          {
            path: 'tentang/syarat',
            lazy: async () => ({
              Component: (await import('@/screens/about/About')).AboutTerms,
            }),
          },
          {
            element: <BooksLayout />,
            children: [
              { path: 'buku-paw', element: <BukuPawScreen /> },
              {
                path: 'buku-jft',
                lazy: async () => ({
                  Component: (await import('@/screens/buku/BukuJftScreen')).BukuJftScreen,
                }),
              },
            ],
          },
        ],
        CORE_VOICE_BUCKETS,
      ),
      voiceGate(
        [
          {
            path: 'dengar/:pawId',
            lazy: async () => ({
              Component: (await import('@/screens/buku/ListenRoute')).ListenRoute,
            }),
          },
        ],
        ({ pawId }) => bucketsForUnitOrPaw(pawId),
      ),
      // Kenalan dan onboarding tidak memakai indeks suara; sambutan memudar ke sini, jadi jangan ditahan.
      {
        element: <RequireGuestOrUser />,
        children: [
          { path: 'kenalan', element: <Intro /> },
          { path: 'onboarding', element: <Onboarding /> },
        ],
      },
      {
        element: <RequireUser />,
        children: [
          {
            element: <TabLayout />,
            children: [
              {
                path: 'belajar',
                element: (
                  <KanaLearningEntry>
                    <Home />
                  </KanaLearningEntry>
                ),
              },
              { path: 'ulangan', element: <Review /> },
              { path: 'kana', element: <KanaTable /> },
              { path: 'kata', element: <WordBoard /> },
              voiceGate(
                [
                  {
                    path: 'kata/n3',
                    lazy: async () => ({
                      Component: (await import('@/screens/words/KotobaN3Hub')).KotobaN3Hub,
                    }),
                  },
                  {
                    path: 'kata/n3/:themeId',
                    lazy: async () => ({
                      Component: (await import('@/screens/words/KotobaN3Theme')).KotobaN3Theme,
                    }),
                  },
                ],
                bucketsForLevel('N3', 'kotoba-n3'),
              ),
              {
                path: 'peringkat',
                lazy: async () => ({
                  Component: (await import('@/screens/rank/Rank')).Rank,
                }),
              },
              { path: 'profil', element: <Profile /> },
              { path: 'pengaturan', element: <Settings /> },
              {
                path: 'lemari',
                lazy: async () => ({
                  Component: (await import('@/screens/wardrobe/Wardrobe')).Wardrobe,
                }),
              },
              {
                path: 'event',
                lazy: async () => ({
                  Component: (await import('@/screens/event/EventPage')).EventPage,
                }),
              },
              { path: 'kota', element: <CityPicker /> },
            ],
          },
          voiceGate(
            [
              { path: 'persiapan-kana', element: <KanaStage /> },
              {
                element: <RequireKana />,
                children: [{ path: 'tiba', element: <CityArrival /> }],
              },
              { path: 'ujian/jlpt', element: <JlptRoute /> },
            ],
            CORE_VOICE_BUCKETS,
          ),
          {
            element: <RequireGuestQuota />,
            children: [
              voiceGate(
                [
                  { path: 'persiapan-kana/belajar', element: <KanaStage mode="learn" /> },
                  { path: 'persiapan-kana/belajar/:groupId', element: <KanaStage mode="learn" /> },
                  { path: 'persiapan-kana/tes', element: <KanaStage mode="test" /> },
                  { path: 'persiapan-kana/bertitik', element: <KanaMarksLesson /> },
                  { path: 'pelajari-kana/:script', element: <KanaSession mode="learn" /> },
                  { path: 'latihan-kana/:script', element: <KanaSession mode="practice" /> },
                  {
                    path: 'latihan-kana/:script/mirip',
                    element: <KanaSession mode="confusable" />,
                  },
                  {
                    path: 'kana/kilat/:script',
                    lazy: async () => ({
                      Component: (await import('@/screens/kana/KanaFlashChallenge'))
                        .KanaFlashChallenge,
                    }),
                  },
                ],
                CORE_VOICE_BUCKETS,
              ),
              {
                element: <RequireKana />,
                children: [
                  voiceGate([
                    {
                      path: 'tes',
                      lazy: async () => ({
                        Component: (await import('@/screens/placement/Placement')).Placement,
                      }),
                    },
                  ]),
                  voiceGate(
                    [{ path: 'pelajaran/:lessonId', element: <LessonRoute /> }],
                    ({ lessonId }) => bucketsForUnitOrPaw(lessonId),
                  ),
                  voiceGate(
                    [
                      {
                        path: 'ulangan-unit/:unitId',
                        lazy: async () => ({
                          Component: (await import('@/screens/lesson/UnitTestRoute')).UnitTestRoute,
                        }),
                      },
                    ],
                    ({ unitId }) => bucketsForUnitOrPaw(unitId),
                  ),
                  voiceGate(
                    [
                      {
                        path: 'ujian-tahap/:stageId',
                        lazy: async () => ({
                          Component: (await import('@/screens/exam/PhaseExamRoute'))
                            .StageExamSwitch,
                        }),
                      },
                      {
                        path: 'lompat-tahap/:stageId',
                        lazy: async () => ({
                          Component: (await import('@/screens/lesson/StageSkipRoute'))
                            .StageSkipRoute,
                        }),
                      },
                    ],
                    ({ stageId }) => bucketsForStage(stageId),
                  ),
                  voiceGate(
                    [
                      {
                        path: 'ujian-jlpt/:level',
                        lazy: async () => ({
                          Component: (await import('@/screens/lesson/LevelExamRoute'))
                            .LevelExamRoute,
                        }),
                      },
                    ],
                    ({ level }) => bucketsForLevel(level, 'exams', 'simulasi'),
                  ),
                  voiceGate(
                    [
                      {
                        path: 'tiket/:city',
                        lazy: async () => ({
                          Component: (await import('@/screens/lesson/TicketRoute')).TicketRoute,
                        }),
                      },
                    ],
                    ({ city }) => bucketsForTicket(city),
                  ),
                ],
              },
              voiceGate(
                [
                  {
                    path: 'ngobrol',
                    lazy: async () => ({
                      Component: (await import('@/screens/chat/ChatRoute')).ChatRoute,
                    }),
                  },
                  {
                    path: 'surat/:id',
                    lazy: async () => ({
                      Component: (await import('@/screens/letter/LetterRoute')).LetterRoute,
                    }),
                  },
                ],
                (_, url) => unitParamBuckets(url),
              ),
              voiceGate(
                [
                  {
                    path: 'ngobrol/kafe',
                    lazy: async () => ({
                      Component: (await import('@/screens/chat/CafeRoute')).CafeRoute,
                    }),
                  },
                ],
                (_, url) => unitParamBuckets(url, bucketsForCity('fukuoka')),
              ),
              voiceGate(
                [
                  {
                    path: 'cerita/:unitId',
                    lazy: async () => {
                      const [{ StoryRoute }] = await Promise.all([
                        import('@/screens/story/StoryRoute'),
                        loadStories(),
                      ])
                      return { Component: StoryRoute }
                    },
                  },
                ],
                ({ unitId }) => bucketsForUnitOrPaw(unitId),
              ),
              voiceGate(
                [
                  {
                    path: 'ujian/simulasi-n5',
                    lazy: async () => {
                      const { SimulationRoute } = await import('@/screens/exam/ExamRoutes')
                      return { Component: () => <SimulationRoute level="N5" /> }
                    },
                  },
                  {
                    path: 'ujian/contoh',
                    lazy: async () => {
                      const { SampleRoute } = await import('@/screens/exam/ExamRoutes')
                      return { Component: () => <SampleRoute level="N5" /> }
                    },
                  },
                ],
                bucketsForLevel('N5', 'simulasi'),
              ),
              voiceGate(
                [
                  {
                    path: 'ujian/simulasi-n4',
                    lazy: async () => {
                      const { SimulationRoute } = await import('@/screens/exam/ExamRoutes')
                      return { Component: () => <SimulationRoute level="N4" /> }
                    },
                  },
                  {
                    path: 'ujian/contoh-n4',
                    lazy: async () => {
                      const { SampleRoute } = await import('@/screens/exam/ExamRoutes')
                      return { Component: () => <SampleRoute level="N4" /> }
                    },
                  },
                ],
                bucketsForLevel('N4', 'simulasi'),
              ),
              voiceGate(
                [
                  {
                    path: 'ujian/simulasi-n3',
                    lazy: async () => {
                      const { SimulationRoute } = await import('@/screens/exam/ExamRoutes')
                      return { Component: () => <SimulationRoute level="N3" /> }
                    },
                  },
                  {
                    path: 'ujian/contoh-n3',
                    lazy: async () => {
                      const { SampleRoute } = await import('@/screens/exam/ExamRoutes')
                      return { Component: () => <SampleRoute level="N3" /> }
                    },
                  },
                ],
                bucketsForLevel('N3', 'simulasi'),
              ),
              voiceGate(
                [
                  {
                    path: 'ujian/simulasi-n2',
                    lazy: async () => {
                      const { SimulationRoute } = await import('@/screens/exam/ExamRoutes')
                      return { Component: () => <SimulationRoute level="N2" /> }
                    },
                  },
                  {
                    path: 'ujian/contoh-n2',
                    lazy: async () => {
                      const { SampleRoute } = await import('@/screens/exam/ExamRoutes')
                      return { Component: () => <SampleRoute level="N2" /> }
                    },
                  },
                ],
                bucketsForLevel('N2', 'simulasi'),
              ),
              voiceGate(
                [
                  {
                    path: 'ujian/contoh-jft',
                    lazy: async () => ({
                      Component: (await import('@/screens/exam/ExamRoutes')).JftSampleRoute,
                    }),
                  },
                  {
                    path: 'ujian/simulasi-jft',
                    lazy: async () => ({
                      Component: (await import('@/screens/exam/ExamRoutes')).JftSimulationRoute,
                    }),
                  },
                ],
                bucketsForLevel('N4', 'simulasi'),
              ),
              voiceGate(
                [
                  {
                    path: 'ujian/latsol/:level/:type',
                    lazy: async () => ({
                      Component: (await import('@/screens/exam/LatsolRoute')).LatsolRoute,
                    }),
                  },
                ],
                ({ level }) => bucketsForLevel(level, 'latsol'),
              ),
              voiceGate(
                [
                  {
                    path: 'ujian/latihan/:stageId',
                    lazy: async () => ({
                      Component: (await import('@/screens/exam/PhaseExamRoute')).PracticeExamRoute,
                    }),
                  },
                ],
                ({ stageId }) => bucketsForStage(stageId),
              ),
              voiceGate(
                [
                  {
                    path: 'ulangan/pola',
                    lazy: async () => ({
                      Component: (await import('@/screens/review/PatternSession')).PatternSession,
                    }),
                  },
                ],
                (_, url) => {
                  const paw = url.searchParams.get('paw')
                  return paw
                    ? bucketsForUnitOrPaw(paw)
                    : bucketsForCity(url.searchParams.get('kota') ?? 'hiroshima')
                },
              ),
              voiceGate([
                {
                  path: 'ulangan/sesi',
                  lazy: async () => ({
                    Component: (await import('@/screens/review/ReviewSession')).ReviewSession,
                  }),
                },
                {
                  path: 'ulangan/kilat',
                  lazy: async () => ({
                    Component: (await import('@/screens/review/FlashChallenge')).FlashChallenge,
                  }),
                },
                {
                  path: 'ujian/rumah',
                  lazy: async () => {
                    const { HomeCheckRoute } = await import('@/screens/exam/HomeCheckRoute')
                    return {
                      Component: () => (
                        <RequireHomeLearning>
                          <HomeCheckRoute />
                        </RequireHomeLearning>
                      ),
                    }
                  },
                },
                {
                  path: 'latihan-kata',
                  lazy: async () => ({
                    Component: (await import('@/screens/words/WordSession')).WordSession,
                  }),
                },
                {
                  path: 'latihan-kata/mirip',
                  lazy: async () => {
                    const { WordSession } = await import('@/screens/words/WordSession')
                    return { Component: () => <WordSession mode="confusable" /> }
                  },
                },
              ]),
              voiceGate(
                [
                  {
                    path: 'latihan-kata/n3',
                    lazy: async () => ({
                      Component: (await import('@/screens/words/KotobaN3Session')).KotobaN3Session,
                    }),
                  },
                  {
                    path: 'latihan-kata/n3/:themeId',
                    lazy: async () => ({
                      Component: (await import('@/screens/words/KotobaN3Session')).KotobaN3Session,
                    }),
                  },
                ],
                bucketsForLevel('N3', 'kotoba-n3'),
              ),
            ],
          },
          {
            path: 'admin/saran',
            lazy: async () => {
              const { AdminFeedback } = await import('@/screens/settings/AdminFeedback')
              return {
                Component: () => (
                  <RequireAdmin>
                    <AdminFeedback />
                  </RequireAdmin>
                ),
              }
            },
          },
        ],
      },
      ...(import.meta.env.DEV || import.meta.env.VITE_E2E === '1'
        ? [
            voiceGate([
              {
                path: '_komponen',
                lazy: async () => ({
                  Component: (await import('@/screens/dev/ComponentGallery')).ComponentGallery,
                }),
              },
              {
                path: '_soal',
                lazy: async () => ({
                  Component: (await import('@/screens/dev/QuestionShot')).QuestionShot,
                }),
              },
              {
                path: '_bacaan',
                lazy: async () => ({
                  Component: (await import('@/screens/dev/ReadingSweep')).ReadingSweep,
                }),
              },
            ]),
          ]
        : []),
      ...(import.meta.env.DEV ||
      import.meta.env.VITE_E2E === '1' ||
      import.meta.env.VITE_DEMO === '1' ||
      import.meta.env.VITE_DEMO_MODE === 'true'
        ? [
            voiceGate([
              {
                path: '_ringkasan',
                lazy: async () => ({
                  Component: (await import('@/screens/dev/SummaryShot')).SummaryShot,
                }),
              },
              {
                path: '_hasil-tes',
                lazy: async () => ({
                  Component: (await import('@/screens/dev/AssessmentShot')).AssessmentShot,
                }),
              },
            ]),
          ]
        : []),
      {
        path: 'demo/animasi',
        lazy: async () => {
          const { DemoAnimations } = await import('@/screens/dev/DemoAnimations')
          return {
            Component: () => (
              <RequireDemoTools>
                <DemoAnimations />
              </RequireDemoTools>
            ),
          }
        },
      },
      {
        path: 'gerak-kucing',
        lazy: async () => {
          const { CatLab } = await import('@/screens/dev/CatLab')
          return {
            Component: () => (
              <RequireDemoTools>
                <CatLab />
              </RequireDemoTools>
            ),
          }
        },
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

const createRouter =
  import.meta.env.VITE_MEMORY_ROUTER === '1' ? createMemoryRouter : createBrowserRouter

export // Ujian dan tes penempatan dimuat saat dibuka: bank soalnya memakai isi lengkap semua Paw (pawCourseFull).
const router = createRouter(routes)
