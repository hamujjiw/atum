import { createBrowserRouter, createMemoryRouter, Navigate, type RouteObject } from 'react-router'
import { About, AboutPrivacy, AboutSources } from '@/screens/about/About'
import { BukuPawScreen } from '@/screens/buku/BukuPawScreen'
import { ListenBookScreen } from '@/screens/buku/ListenBookScreen'
import { ChatRoute } from '@/screens/chat/ChatRoute'
import { CafeRoute } from '@/screens/chat/CafeRoute'
import { CityPicker } from '@/screens/city/CityPicker'
import { CityArrival } from '@/screens/city/CityArrival'
import { Home } from '@/screens/home/Home'
import { Intro } from '@/screens/intro/Intro'
import { KanaFlashChallenge } from '@/screens/kana/KanaFlashChallenge'
import { KanaSession } from '@/screens/kana/KanaSession'
import { KanaTable } from '@/screens/kana/KanaTable'
import { KanaStage } from '@/screens/kana/KanaStage'
import { LetterRoute } from '@/screens/letter/LetterRoute'
import { LessonRoute } from '@/screens/lesson/LessonRoute'
import { JlptRoute } from '@/screens/exam/JlptRoute'
import { AuthCallback } from '@/screens/login/AuthCallback'
import { NewPassword } from '@/screens/login/NewPassword'
import { Login } from '@/screens/login/Login'
import { Onboarding } from '@/screens/onboarding/Onboarding'
import { Profile } from '@/screens/profile/Profile'
import { FeedAtum } from '@/screens/feed/FeedAtum'
import { Review } from '@/screens/review/Review'
import { KanaMarksLesson } from '@/screens/kana/KanaMarksLesson'
import { SampleRoute, SimulationRoute } from '@/screens/exam/ExamRoutes'
import { ReviewSession } from '@/screens/review/ReviewSession'
import { FlashChallenge } from '@/screens/review/FlashChallenge'
import { StoryRoute } from '@/screens/story/StoryRoute'
import { Settings } from '@/screens/settings/Settings'
import { AdminFeedback } from '@/screens/settings/AdminFeedback'
import { Wardrobe } from '@/screens/wardrobe/Wardrobe'
import { Welcome } from '@/screens/welcome/Welcome'
import { WordBoard } from '@/screens/words/WordBoard'
import { WordSession } from '@/screens/words/WordSession'
import { ensureVoiceIndex, isVoiceIndexReady } from '@/services/local/voicePack'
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

/**
 * Rute yang menyusun soal atau memutar suara menunggu indeks suara: soal memilih bentuknya dari ada tidaknya rekaman.
 * Peta, tab, sambutan, dan masuk tidak menunggunya, jadi layar pertama tampil tanpa indeks itu (main.tsx).
 */
const voiceGate = (children: RouteObject[]): RouteObject => ({
  loader: async () => {
    await ensureVoiceIndex()
    return null
  },
  shouldRevalidate: () => !isVoiceIndexReady(),
  children,
})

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
      voiceGate([
        // Tentang menyebut pengisi suara dari indeks suara.
        { path: 'tentang', element: <About /> },
        { path: 'tentang/sumber', element: <AboutSources /> },
        { path: 'tentang/privasi', element: <AboutPrivacy /> },
        { path: 'buku-paw', element: <BukuPawScreen /> },
        { path: 'dengar/:pawId', element: <ListenBookScreen /> },
      ]),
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
          { path: 'feed-atum', element: <FeedAtum /> },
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
              { path: 'profil', element: <Profile /> },
              { path: 'pengaturan', element: <Settings /> },
              { path: 'lemari', element: <Wardrobe /> },
              { path: 'kota', element: <CityPicker /> },
            ],
          },
          voiceGate([
            { path: 'persiapan-kana', element: <KanaStage /> },
            {
              element: <RequireKana />,
              children: [{ path: 'tiba', element: <CityArrival /> }],
            },
            { path: 'ujian/jlpt', element: <JlptRoute /> },
            {
              element: <RequireGuestQuota />,
              children: [
                { path: 'persiapan-kana/belajar', element: <KanaStage mode="learn" /> },
                { path: 'persiapan-kana/belajar/:groupId', element: <KanaStage mode="learn" /> },
                { path: 'persiapan-kana/tes', element: <KanaStage mode="test" /> },
                { path: 'persiapan-kana/bertitik', element: <KanaMarksLesson /> },
                {
                  element: <RequireKana />,
                  children: [
                    {
                      path: 'tes',
                      lazy: async () => ({
                        Component: (await import('@/screens/placement/Placement')).Placement,
                      }),
                    },
                    { path: 'pelajaran/:lessonId', element: <LessonRoute /> },
                    {
                      path: 'ulangan-unit/:unitId',
                      lazy: async () => ({
                        Component: (await import('@/screens/lesson/UnitTestRoute')).UnitTestRoute,
                      }),
                    },
                    {
                      path: 'ujian-tahap/:stageId',
                      lazy: async () => ({
                        Component: (await import('@/screens/exam/PhaseExamRoute')).StageExamSwitch,
                      }),
                    },
                    {
                      path: 'ujian-jlpt/:level',
                      lazy: async () => ({
                        Component: (await import('@/screens/lesson/LevelExamRoute')).LevelExamRoute,
                      }),
                    },
                    {
                      path: 'lompat-tahap/:stageId',
                      lazy: async () => ({
                        Component: (await import('@/screens/lesson/StageSkipRoute')).StageSkipRoute,
                      }),
                    },
                    {
                      path: 'tiket/:city',
                      lazy: async () => ({
                        Component: (await import('@/screens/lesson/TicketRoute')).TicketRoute,
                      }),
                    },
                  ],
                },
                { path: 'ngobrol', element: <ChatRoute /> },
                { path: 'ngobrol/kafe', element: <CafeRoute /> },
                { path: 'surat/:id', element: <LetterRoute /> },
                { path: 'ulangan/sesi', element: <ReviewSession /> },
                { path: 'ulangan/kilat', element: <FlashChallenge /> },
                { path: 'ujian/simulasi-n5', element: <SimulationRoute level="N5" /> },
                { path: 'ujian/simulasi-n4', element: <SimulationRoute level="N4" /> },
                { path: 'ujian/simulasi-n3', element: <SimulationRoute level="N3" /> },
                { path: 'ujian/simulasi-n2', element: <SimulationRoute level="N2" /> },
                { path: 'ujian/contoh', element: <SampleRoute level="N5" /> },
                { path: 'ujian/contoh-n4', element: <SampleRoute level="N4" /> },
                { path: 'ujian/contoh-n3', element: <SampleRoute level="N3" /> },
                { path: 'ujian/contoh-n2', element: <SampleRoute level="N2" /> },
                {
                  path: 'ujian/latsol/:level/:type',
                  lazy: async () => ({
                    Component: (await import('@/screens/exam/LatsolRoute')).LatsolRoute,
                  }),
                },
                {
                  path: 'ujian/latihan/:stageId',
                  lazy: async () => ({
                    Component: (await import('@/screens/exam/PhaseExamRoute')).PracticeExamRoute,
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
                { path: 'cerita/:unitId', element: <StoryRoute /> },
                { path: 'pelajari-kana/:script', element: <KanaSession mode="learn" /> },
                { path: 'latihan-kana/:script', element: <KanaSession mode="practice" /> },
                { path: 'latihan-kana/:script/mirip', element: <KanaSession mode="confusable" /> },
                { path: 'kana/kilat/:script', element: <KanaFlashChallenge /> },
                { path: 'latihan-kata', element: <WordSession /> },
                { path: 'latihan-kata/mirip', element: <WordSession mode="confusable" /> },
              ],
            },
          ]),
          {
            path: 'admin/saran',
            element: (
              <RequireAdmin>
                <AdminFeedback />
              </RequireAdmin>
            ),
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
