import { useEffect, useRef, useState } from 'react'
import { BottomSheet, Button, Cat, Icon } from '@/components/ui'
import {
  getLoadedCostume25D,
  HAS_COSTUME_25D,
  loadCostume25D,
} from '@/components/ui/costumes25d/registry'
import type { SetId } from '@/domain/costume'
import type { ShareCardSize, ShareCardVariant } from '@/domain/shareProgress'
import { useShareProgressData } from '@/hooks/useShareProgressData'
import { renderProgressShareCard } from '@/lib/progressShareCard'
import { canSharePngFiles, downloadPngBlob, shareOrDownloadPng } from '@/lib/shareCard'
import { t } from '@/strings'
import { Segmented, Switch } from './Segmented'
import styles from './ShareProgressSheet.module.css'

interface ShareProgressSheetProps {
  open: boolean
  onClose: () => void
  /** Jenis kartu sesuai asal layar: profil belajar, milestone streak, atau pamer kostum. */
  variant?: ShareCardVariant
  /** Override angka streak bila dibuka dari layar ringkasan sesi sebelum reward selesai. */
  streakOverride?: number
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => window.requestAnimationFrame(() => resolve()))
}

/**
 * Lembar pratinjau kartu "Bagikan progres" (Story 1080 x 1920 atau Feed 1080 x 1080).
 * Sepenuhnya berjalan di perangkat tanpa server atau penyimpanan tambahan.
 */
export function ShareProgressSheet({
  open,
  onClose,
  variant = 'profile',
  streakOverride,
}: ShareProgressSheetProps) {
  const data = useShareProgressData(streakOverride)
  const [size, setSize] = useState<ShareCardSize>('story')
  const [showOwnerName, setShowOwnerName] = useState(true)
  const [rendered, setRendered] = useState<{ key: string; url: string; blob: Blob } | null>(null)
  const [loadedCostumeId, setLoadedCostumeId] = useState<SetId | null>(() =>
    data.wear && getLoadedCostume25D(data.wear) ? data.wear : null,
  )
  const [sharing, setSharing] = useState(false)
  const catHostRef = useRef<HTMLSpanElement>(null)

  const needsCostume25D = Boolean(
    open && data.wear && data.look?.coat !== 'panjang' && HAS_COSTUME_25D.has(data.wear),
  )
  const costumeReady =
    !needsCostume25D ||
    (data.wear !== null &&
      (Boolean(getLoadedCostume25D(data.wear)) || loadedCostumeId === data.wear))

  useEffect(() => {
    if (!needsCostume25D || !data.wear || costumeReady) return
    let cancelled = false
    const target = data.wear
    void loadCostume25D(target)
      .then(() => {
        if (!cancelled) setLoadedCostumeId(target)
      })
      .catch(() => {
        if (!cancelled) setLoadedCostumeId(target)
      })
    return () => {
      cancelled = true
    }
  }, [needsCostume25D, data.wear, costumeReady])

  const canToggleOwnerName = variant !== 'costume' && Boolean(data.ownerName)
  const activeOwnerName = canToggleOwnerName && showOwnerName ? data.ownerName : null
  const previewTitle = activeOwnerName ? `${activeOwnerName} & ${data.catName}` : data.catName

  const renderKey = [
    variant,
    size,
    activeOwnerName ?? '',
    data.catName,
    data.streak,
    data.streakText,
    data.streakShortLabel,
    data.progressText,
    data.level ?? '',
    data.wordsCount,
    data.kanjiCount,
    data.costumeName ?? '',
    data.costumeTier ?? '',
    data.wear ?? '',
    data.mascot,
    JSON.stringify(data.look),
    costumeReady ? '1' : '0',
  ].join('|')

  useEffect(() => {
    if (!open || !costumeReady) return
    let cancelled = false
    let objectUrl: string | null = null

    const generate = async () => {
      // Tunggu dua frame agar CatRig2D selesai mengisi slot kostum 2.5D dan gaya CSS terhitung.
      await nextFrame()
      await nextFrame()
      if (cancelled) return

      const svg = catHostRef.current?.querySelector('svg') ?? null
      const result = await renderProgressShareCard({
        variant,
        size,
        catSvg: svg,
        ownerName: activeOwnerName,
        catName: data.catName,
        streak: data.streak,
        streakText: data.streakText,
        streakShortLabel: data.streakShortLabel,
        progressText: data.progressText,
        level: data.level,
        wordsCount: data.wordsCount,
        kanjiCount: data.kanjiCount,
        wordsLabel: data.wordsLabel,
        kanjiLabel: data.kanjiLabel,
        costumeName: data.costumeName,
        costumeTier: data.costumeTier,
        costumeTierLabel: data.costumeTierLabel,
      })
      if (cancelled || !result.blob) return

      objectUrl = URL.createObjectURL(result.blob)
      setRendered({ key: renderKey, url: objectUrl, blob: result.blob })
    }

    void generate()

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [
    open,
    costumeReady,
    renderKey,
    variant,
    size,
    activeOwnerName,
    data.catName,
    data.costumeName,
    data.costumeTier,
    data.costumeTierLabel,
    data.kanjiCount,
    data.kanjiLabel,
    data.level,
    data.look,
    data.mascot,
    data.progressText,
    data.streak,
    data.streakShortLabel,
    data.streakText,
    data.wear,
    data.wordsCount,
    data.wordsLabel,
  ])

  const ready = open && costumeReady && rendered !== null && rendered.key === renderKey
  const previewUrl = ready ? rendered.url : null
  const blob = ready ? rendered.blob : null

  const fileNameOf = () => {
    const slug = variant === 'streak' ? 'streak' : variant === 'costume' ? 'kostum' : 'profil'
    return `atum-${slug}-${size}.png`
  }

  const showExplicitDownload = canSharePngFiles()

  const handleShare = async () => {
    if (!blob || sharing) return
    setSharing(true)
    try {
      await shareOrDownloadPng({
        blob,
        fileName: fileNameOf(),
        title: t.share.fileTitle,
      })
    } finally {
      setSharing(false)
    }
  }

  const handleDownload = () => {
    if (!blob || sharing) return
    downloadPngBlob(blob, fileNameOf())
  }

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t.share.sheetTitle[variant]}
      footer={
        <div className={styles.actions}>
          <Button
            block
            icon={<Icon name="share" size={18} />}
            loading={sharing}
            disabled={!blob}
            onClick={() => void handleShare()}
          >
            {sharing ? t.share.sharing : t.share.action}
          </Button>
          {showExplicitDownload && (
            <Button
              block
              variant="ghost"
              icon={<Icon name="download" size={18} />}
              disabled={!blob || sharing}
              onClick={handleDownload}
            >
              {t.share.saveImage}
            </Button>
          )}
        </div>
      }
    >
      {open && (
        <div
          className={styles.content}
          data-share-sheet=""
          data-share-variant={variant}
          data-share-size={size}
          data-share-owner={activeOwnerName ? 'true' : 'false'}
          data-share-ready={blob ? 'true' : 'false'}
        >
          <span ref={catHostRef} className={styles.stage} aria-hidden="true">
            {costumeReady && (
              <Cat
                mascot={data.mascot}
                look={data.look}
                wear={data.wear}
                mood="cheer"
                animated={false}
                size={240}
                label=""
              />
            )}
          </span>

          <div className={styles.previewWrap}>
            <div className={styles.previewFrame} data-size={size}>
              {previewUrl ? (
                <img
                  key={previewUrl}
                  src={previewUrl}
                  alt={t.share.previewAlt(previewTitle)}
                  className={styles.previewImg}
                />
              ) : (
                <div className={styles.placeholder} aria-hidden="true" />
              )}
            </div>
          </div>

          <Segmented
            className={styles.sizeControl}
            label={t.share.sizeLabel}
            value={size}
            onChange={setSize}
            options={[
              { value: 'story', label: t.share.story },
              { value: 'feed', label: t.share.feed },
            ]}
          />

          {canToggleOwnerName && (
            <div className={styles.nameToggle}>
              <span className={styles.nameToggleLabel}>{t.share.showName}</span>
              <Switch
                checked={showOwnerName}
                label={t.share.showName}
                onChange={setShowOwnerName}
              />
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  )
}
