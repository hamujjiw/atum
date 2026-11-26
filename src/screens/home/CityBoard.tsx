import { useEffect, useState, type ReactNode } from 'react'
import { Button, Icon, Jp } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { ROUTE_KANA, ticketWait } from '@/domain/city'
import type { CityView } from '@/domain/courseView'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './CityBoard.module.css'

// Bertahan saat peta ditinggalkan, supaya kembali dari pelajaran tidak memutar reveal lagi.
let lastMapCity: string | undefined

/**
 * Siluet kota yang samar di belakang papan: bangunan khas di kiri dan kanan, deret gedung atau bukit di tengah.
 * Bagian tengah diregangkan mengikuti lebar papan, bangunan khasnya tidak.
 */
const SKYLINES: Record<string, { left: ReactNode; middle: ReactNode; right: ReactNode }> = {
  // Fukuoka saat senja: PayPay Dome dan hotel di tepi teluk, dua lapis gedung Tenjin, Fukuoka Tower di depan matahari.
  fukuoka: {
    left: (
      <>
        <g className={styles.skyCloud}>
          <path d="M12 21H54A3.5 3.5 0 0 0 54 14H47A6 6 0 0 0 36 11A7.5 7.5 0 0 0 22 14H12A3.5 3.5 0 0 0 12 21Z" />
        </g>
        <g className={cx(styles.skyCloud, styles.skyCloudSlow)}>
          <path d="M68 15H94A2.5 2.5 0 0 0 94 10H88A4.5 4.5 0 0 0 79 8.5A4 4 0 0 0 72 10H68A2.5 2.5 0 0 0 68 15Z" />
        </g>
        <g className={styles.skyBack}>
          <rect x="30" y="30" width="14" height="34" />
          <rect x="128" y="34" width="12" height="30" />
        </g>
        <path className={styles.skySea} d="M0 64V50Q46 30 92 50V64Z" />
        <path className={styles.skyBack} d="M98 64V24Q104 17 112 23V64Z" />
        <rect className={styles.skyCity} x="114" y="44" width="14" height="20" />
        <g className={styles.skyWindow}>
          <rect x="101" y="28" width="2" height="2.5" rx="0.4" />
          <rect x="106" y="34" width="2" height="2.5" rx="0.4" />
          <rect x="117" y="48" width="2" height="2.5" rx="0.4" />
          <rect x="122" y="53" width="2" height="2.5" rx="0.4" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowAlt)}>
          <rect x="34" y="35" width="2" height="2" rx="0.4" />
          <rect x="106" y="28" width="2" height="2.5" rx="0.4" />
          <rect x="101" y="40" width="2" height="2.5" rx="0.4" />
          <rect x="122" y="48" width="2" height="2.5" rx="0.4" />
          <rect x="132" y="40" width="2" height="2" rx="0.4" />
        </g>
        <rect className={styles.skySea} x="0" y="60" width="140" height="4" />
      </>
    ),
    middle: (
      <>
        <path
          className={styles.skyBack}
          d="M0 64V34H14V24H28V38H40V20H52V32H66V26H80V40H96V22H110V34H124V28H138V38H152V18H164V30H178V36H200V64Z"
        />
        <path
          className={styles.skyCity}
          d="M0 64V50H10V40H22V46H34V36H44V48H56V42H70V52H82V38H94V46H108V54H120V44H132V50H146V40H158V48H170V56H184V46H200V64Z"
        />
        <g className={styles.skyWindow}>
          <rect x="15" y="44" width="2.2" height="2.2" rx="0.3" />
          <rect x="44" y="25" width="2.2" height="2.2" rx="0.3" />
          <rect x="61" y="46" width="2.2" height="2.2" rx="0.3" />
          <rect x="101" y="27" width="2.2" height="2.2" rx="0.3" />
          <rect x="125" y="48" width="2.2" height="2.2" rx="0.3" />
          <rect x="156" y="23" width="2.2" height="2.2" rx="0.3" />
          <rect x="189" y="50" width="2.2" height="2.2" rx="0.3" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowAlt)}>
          <rect x="19" y="29" width="2.2" height="2.2" rx="0.3" />
          <rect x="38" y="41" width="2.2" height="2.2" rx="0.3" />
          <rect x="71" y="31" width="2.2" height="2.2" rx="0.3" />
          <rect x="87" y="43" width="2.2" height="2.2" rx="0.3" />
          <rect x="129" y="33" width="2.2" height="2.2" rx="0.3" />
          <rect x="151" y="45" width="2.2" height="2.2" rx="0.3" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowCalm)}>
          <rect x="38" y="47" width="2.2" height="2.2" rx="0.3" />
          <rect x="87" y="49" width="2.2" height="2.2" rx="0.3" />
          <rect x="151" y="51" width="2.2" height="2.2" rx="0.3" />
        </g>
        <rect className={styles.skySea} x="0" y="60" width="200" height="4" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="40" cy="30" r="13" />
        <g className={cx(styles.skyCloud, styles.skyCloudSlow)}>
          <path d="M12 18H46A3 3 0 0 0 46 12H40A5.5 5.5 0 0 0 30 9.5A5 5 0 0 0 21 12H12A3 3 0 0 0 12 18Z" />
        </g>
        <g className={styles.skyCity}>
          <rect x="2" y="46" width="12" height="18" />
          <rect x="16" y="38" width="14" height="26" />
          <rect x="80" y="48" width="12" height="16" />
        </g>
        <g className={styles.skySea}>
          <path d="M52 64L60.5 12H63.5L72 64Z" />
          <rect x="61.3" y="0" width="1.4" height="12" />
          <rect x="57.5" y="15" width="9" height="4" rx="1" />
          <rect x="0" y="60" width="96" height="4" />
        </g>
        <g className={styles.skyWindow}>
          <rect x="5" y="50" width="2" height="2.5" rx="0.4" />
          <rect x="19" y="43" width="2" height="2.5" rx="0.4" />
          <rect x="24" y="49" width="2" height="2.5" rx="0.4" />
          <rect x="60.5" y="25" width="3" height="1.6" rx="0.4" />
          <rect x="83" y="52" width="2" height="2.5" rx="0.4" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowAlt)}>
          <rect x="9" y="54" width="2" height="2.5" rx="0.4" />
          <rect x="24" y="43" width="2" height="2.5" rx="0.4" />
          <rect x="19" y="54" width="2" height="2.5" rx="0.4" />
          <rect x="60" y="34" width="4" height="1.6" rx="0.4" />
          <rect x="87" y="55" width="2" height="2.5" rx="0.4" />
        </g>
      </>
    ),
  },
  // Hiroshima: Kubah Genbaku di antara pepohonan, dua lapis bukit Miyajima, torii merah di depan matahari.
  hiroshima: {
    left: (
      <>
        <g className={styles.skyCloud}>
          <path d="M74 20H116A3.5 3.5 0 0 0 116 13H109A6 6 0 0 0 98 10A7 7 0 0 0 85 13H74A3.5 3.5 0 0 0 74 20Z" />
        </g>
        <g className={cx(styles.skyCloud, styles.skyCloudSlow)}>
          <path d="M6 25H32A2.5 2.5 0 0 0 32 20H27A4.5 4.5 0 0 0 18 18A4 4 0 0 0 11 20H6A2.5 2.5 0 0 0 6 25Z" />
        </g>
        <g className={styles.skyHill}>
          <circle cx="4" cy="56" r="9" />
          <circle cx="84" cy="54" r="10" />
          <circle cx="98" cy="57" r="8" />
        </g>
        <g className={styles.skyStone}>
          <path
            d="M6 64V38H28V26H52V38H74V64ZM12 44H18V52H12ZM24 44H30V52H24ZM50 44H56V52H50ZM62 44H68V52H62Z"
            fillRule="evenodd"
          />
          <path
            d="M28 26Q40 2 52 26M40 8V26M33 14L31 26M47 14L49 26M30 20H50"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </g>
        <g className={styles.skyWindow}>
          <rect x="35" y="31" width="3" height="4" rx="0.5" />
          <rect x="42" y="31" width="3" height="4" rx="0.5" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowCalm)}>
          <circle cx="88" cy="57" r="1.1" />
          <circle cx="110" cy="58" r="1.1" />
        </g>
      </>
    ),
    middle: (
      <>
        <path className={styles.skyBack} d="M0 64V40Q40 14 80 32Q120 6 160 28Q184 22 200 34V64Z" />
        <path className={styles.skyHill} d="M0 64V48Q30 30 60 42Q92 22 124 38Q160 28 200 46V64Z" />
        <g className={styles.skyWindow}>
          <rect x="24" y="54" width="2" height="2" rx="0.4" />
          <rect x="96" y="53" width="2" height="2" rx="0.4" />
          <rect x="164" y="54" width="2" height="2" rx="0.4" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowAlt)}>
          <rect x="58" y="55" width="2" height="2" rx="0.4" />
          <rect x="132" y="54" width="2" height="2" rx="0.4" />
        </g>
        <rect className={styles.skySea} x="0" y="60" width="200" height="4" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="46" cy="30" r="14" />
        <g className={cx(styles.skyCloud, styles.skyCloudSlow)}>
          <path d="M52 24H88A3 3 0 0 0 88 18H82A5.5 5.5 0 0 0 72 15.5A5 5 0 0 0 63 18H52A3 3 0 0 0 52 24Z" />
        </g>
        <g className={styles.skyTorii}>
          <path d="M6 14Q46 6 86 14V19Q46 12 6 19Z" />
          <rect x="18" y="19" width="6" height="40" />
          <rect x="68" y="19" width="6" height="40" />
          <rect x="12" y="28" width="68" height="4" />
          <rect x="43" y="19" width="6" height="9" />
        </g>
        <g className={styles.skyWindow}>
          <circle cx="10" cy="55" r="1.2" />
          <circle cx="82" cy="55" r="1.2" />
        </g>
        <rect className={styles.skySea} x="0" y="58" width="96" height="6" />
      </>
    ),
  },
  // Okayama: kastel gagak hitam bertingkat di tepi Sungai Asahi, pepohonan Kōrakuen, paviliun taman di depan matahari.
  okayama: {
    left: (
      <>
        <g className={styles.skyCloud}>
          <path d="M6 22H42A3 3 0 0 0 42 16H36A5.5 5.5 0 0 0 26 13.5A5 5 0 0 0 17 16H6A3 3 0 0 0 6 22Z" />
        </g>
        <g className={cx(styles.skyCloud, styles.skyCloudSlow)}>
          <path d="M96 19H130A3 3 0 0 0 130 13H124A5 5 0 0 0 115 10.5A4.5 4.5 0 0 0 106 13H96A3 3 0 0 0 96 19Z" />
        </g>
        <g className={styles.skyBack}>
          <rect x="0" y="38" width="16" height="26" />
          <rect x="116" y="34" width="14" height="30" />
        </g>
        <g className={styles.skyHill}>
          <circle cx="12" cy="55" r="9" />
          <circle cx="26" cy="57" r="7" />
          <circle cx="110" cy="56" r="8" />
          <circle cx="126" cy="54" r="9" />
        </g>
        <path className={styles.skyStone} d="M38 62L44 49H88L94 62Z" />
        <path
          className={styles.skyCity}
          d="M46 49V40H38L49 34H83L94 40H86V49ZM52 42H56V46H52ZM64 42H68V46H64ZM76 42H80V46H76Z
             M50 34V28H44L55 23H77L88 28H82V34Z
             M60 23L66 18L72 23Z
             M55 23V17H49L59 11H73L83 17H77V23Z
             M60 11V7H72V11Z"
          fillRule="evenodd"
        />
        <g className={styles.skyWindow}>
          <rect x="52" y="42" width="4" height="4" rx="0.5" />
          <rect x="64" y="42" width="4" height="4" rx="0.5" />
          <rect x="76" y="42" width="4" height="4" rx="0.5" />
          <rect x="63" y="18" width="2.2" height="2.6" rx="0.4" />
          <rect x="67" y="18" width="2.2" height="2.6" rx="0.4" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowAlt)}>
          <rect x="4" y="42" width="2" height="2.5" rx="0.4" />
          <rect x="9" y="47" width="2" height="2.5" rx="0.4" />
          <rect x="59" y="29" width="2.5" height="2.8" rx="0.4" />
          <rect x="70.5" y="29" width="2.5" height="2.8" rx="0.4" />
          <rect x="120" y="39" width="2" height="2.5" rx="0.4" />
          <rect x="124" y="44" width="2" height="2.5" rx="0.4" />
        </g>
        <g className={styles.skySun}>
          <rect x="58" y="4" width="3" height="4" rx="1" />
          <rect x="71" y="4" width="3" height="4" rx="1" />
        </g>
        <rect className={styles.skySea} x="0" y="60" width="140" height="4" />
      </>
    ),
    middle: (
      <>
        <path
          className={styles.skyBack}
          d="M0 64V44H16V38H30V46H48V36H62V44H200V64ZM120 64V40H136V34H150V42H170V38H186V46H200V64Z"
        />
        <g className={styles.skyWindow}>
          <rect x="21" y="41" width="2.2" height="2.2" rx="0.3" />
          <rect x="53" y="39" width="2.2" height="2.2" rx="0.3" />
          <rect x="141" y="37" width="2.2" height="2.2" rx="0.3" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowAlt)}>
          <rect x="7" y="47" width="2.2" height="2.2" rx="0.3" />
          <rect x="127" y="43" width="2.2" height="2.2" rx="0.3" />
          <rect x="176" y="41" width="2.2" height="2.2" rx="0.3" />
        </g>
        <path
          className={styles.skyHill}
          d="M0 64V52Q8 42 18 48Q28 38 40 46Q50 40 58 48Q72 30 90 44Q104 38 114 48Q126 40 138 47Q150 36 164 46Q176 42 186 49Q194 44 200 50V64Z"
        />
        <path className={styles.skySea} d="M0 64V57Q50 54 100 57T200 57V64Z" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="54" cy="28" r="13" />
        <g className={cx(styles.skyCloud, styles.skyCloudSlow)}>
          <path d="M8 19H42A3 3 0 0 0 42 13H36A5.5 5.5 0 0 0 26 10.5A5 5 0 0 0 17 13H8A3 3 0 0 0 8 19Z" />
        </g>
        <circle className={styles.skyHill} cx="86" cy="50" r="10" />
        <g className={styles.skyStone}>
          <path d="M4 38L18 30H46L60 38Z" />
          <rect x="10" y="38" width="4" height="16" />
          <rect x="30" y="38" width="4" height="16" />
          <rect x="50" y="38" width="4" height="16" />
          <rect x="6" y="52" width="52" height="4" />
          <path d="M62 58Q72 46 82 58" fill="none" stroke="currentColor" strokeWidth="3" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowCalm)}>
          <rect x="20" y="43" width="3" height="5" rx="0.6" />
          <rect x="41" y="43" width="3" height="5" rx="0.6" />
        </g>
        <rect className={styles.skySea} x="0" y="58" width="96" height="6" />
      </>
    ),
  },
  // Kobe: Gunung Rokko dengan lampu lereng & jembatan pelabuhan di kiri, deret pelabuhan + Museum Maritim + Port Tower di tengah, rumah Kitano & menara pelabuhan di depan matahari di kanan.
  kobe: {
    left: (
      <>
        <g className={styles.skyCloud}>
          <path d="M10 19H50A3.5 3.5 0 0 0 50 12H43A6 6 0 0 0 32 9A7 7 0 0 0 19 12H10A3.5 3.5 0 0 0 10 19Z" />
        </g>
        <g className={cx(styles.skyCloud, styles.skyCloudSlow)}>
          <path d="M84 16H114A2.5 2.5 0 0 0 114 11H108A4.5 4.5 0 0 0 99 9A4 4 0 0 0 91 11H84A2.5 2.5 0 0 0 84 16Z" />
        </g>
        <path className={styles.skyBack} d="M0 64V36Q24 14 54 26Q84 10 116 28Q130 24 140 32V64Z" />
        <path className={styles.skyHill} d="M0 64V44Q28 28 60 40Q92 26 124 42L140 46V64Z" />
        {/* Jembatan gantung pelabuhan di depan lereng Rokko */}
        <g className={styles.skyCity}>
          <rect x="18" y="34" width="2.4" height="26" />
          <rect x="64" y="34" width="2.4" height="26" />
          <rect x="2" y="50" width="80" height="2.2" />
          <path
            d="M2 50Q10 46 19.2 35Q42 52 65.2 35Q74 46 82 50"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </g>
        <g className={styles.skyCity}>
          <rect x="92" y="42" width="12" height="18" />
          <rect x="108" y="36" width="14" height="24" />
          <rect x="124" y="46" width="12" height="14" />
        </g>
        {/* Lampu lereng Rokko & jendela gedung pelabuhan */}
        <g className={styles.skyWindow}>
          <circle cx="30" cy="36" r="1.1" />
          <circle cx="52" cy="40" r="1.1" />
          <circle cx="78" cy="35" r="1.1" />
          <rect x="96" y="46" width="2" height="2.4" rx="0.4" />
          <rect x="112" y="41" width="2" height="2.4" rx="0.4" />
          <rect x="117" y="48" width="2" height="2.4" rx="0.4" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowAlt)}>
          <circle cx="42" cy="32" r="1" />
          <circle cx="68" cy="42" r="1" />
          <circle cx="96" cy="34" r="1" />
          <rect x="112" y="49" width="2" height="2.4" rx="0.4" />
          <rect x="128" y="50" width="2" height="2.4" rx="0.4" />
        </g>
        <rect className={styles.skySea} x="0" y="60" width="140" height="4" />
      </>
    ),
    middle: (
      <>
        <path className={styles.skyBack} d="M0 64V36Q36 20 74 32Q114 18 154 32Q180 24 200 34V64Z" />
        <path
          className={styles.skyCity}
          d="M0 64V48H18V40H32V46H52V38H68V48H128V40H144V46H164V38H182V46H200V64Z"
        />
        {/* Atap layar Museum Maritim Kobe */}
        <path className={styles.skyBack} d="M72 60Q84 36 96 28Q106 44 116 32Q126 42 134 60Z" />
        <g className={styles.skyWindow}>
          <rect x="23" y="44" width="2.2" height="2.2" rx="0.3" />
          <rect x="57" y="42" width="2.2" height="2.2" rx="0.3" />
          <rect x="134" y="44" width="2.2" height="2.2" rx="0.3" />
          <rect x="170" y="42" width="2.2" height="2.2" rx="0.3" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowAlt)}>
          <rect x="10" y="52" width="2.2" height="2.2" rx="0.3" />
          <rect x="40" y="50" width="2.2" height="2.2" rx="0.3" />
          <rect x="150" y="50" width="2.2" height="2.2" rx="0.3" />
          <rect x="188" y="50" width="2.2" height="2.2" rx="0.3" />
        </g>
        <rect className={styles.skySea} x="0" y="60" width="200" height="4" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="46" cy="28" r="13" />
        <g className={cx(styles.skyCloud, styles.skyCloudSlow)}>
          <path d="M52 21H88A3 3 0 0 0 88 15H82A5.5 5.5 0 0 0 72 12.5A5 5 0 0 0 63 15H52A3 3 0 0 0 52 21Z" />
        </g>
        {/* Rumah Ijinkan Kitano dengan menara sudut & ayam penunjuk angin */}
        <g className={styles.skyStone}>
          <path d="M46 60V38H52L58 30L64 38H86V60Z" />
          <path d="M44 38L65 28L88 38Z" />
          <rect x="57.3" y="22" width="1.4" height="8" />
          <path d="M54 24.5H62L60 22.5H56Z" />
        </g>
        {/* Kobe Port Tower merah di depan matahari senja */}
        <g className={styles.skyKobe}>
          <path d="M16 60Q22 40 19 20H29Q26 40 32 60Z" />
          <rect x="17" y="15" width="14" height="5" rx="1" />
          <path d="M19 15L24 10L29 15Z" />
          <rect x="23.2" y="3" width="1.6" height="8" />
        </g>
        <g className={styles.skyWindow}>
          <rect x="20" y="16.5" width="8" height="2" rx="0.5" />
          <rect x="55" y="42" width="3" height="4.5" rx="0.5" />
          <rect x="65" y="42" width="3" height="4.5" rx="0.5" />
          <rect x="75" y="42" width="3" height="4.5" rx="0.5" />
        </g>
        <g className={cx(styles.skyWindow, styles.skyWindowCalm)}>
          <rect x="65" y="50" width="3" height="4.5" rx="0.5" />
          <rect x="75" y="50" width="3" height="4.5" rx="0.5" />
        </g>
        <rect className={styles.skySea} x="0" y="58" width="96" height="6" />
      </>
    ),
  },
}

export function CitySkyline({ city }: { city: string }) {
  const art = SKYLINES[city]
  if (!art) return null
  return (
    <span className={styles.skyline} aria-hidden="true">
      <svg viewBox="0 0 140 64" className={styles.skyLeft}>
        {art.left}
      </svg>
      <svg viewBox="0 0 200 64" preserveAspectRatio="none" className={styles.skyMiddle}>
        {art.middle}
      </svg>
      <svg viewBox="0 0 96 64" className={styles.skyRight}>
        {art.right}
      </svg>
    </span>
  )
}

/** Papan nama stasiun (ekimeihyō): nama kota dan stasiun sebelum dan sesudahnya. */
export function StationSign({
  city,
  compact = false,
  showLevel = true,
}: {
  city: CityView['meta']
  compact?: boolean
  showLevel?: boolean
}) {
  const index = ROUTE_KANA.indexOf(city.kana as (typeof ROUTE_KANA)[number])
  const previous = index > 0 ? ROUTE_KANA[index - 1] : undefined
  const next = index >= 0 ? ROUTE_KANA[index + 1] : undefined
  return (
    <div
      className={cx(styles.sign, compact && styles.signCompact)}
      role="img"
      aria-label={t.city.sign(city.kanji, city.name, showLevel ? city.jlptLevel : undefined)}
    >
      <CitySkyline city={city.id} />
      <span className={styles.signName}>
        <span className={styles.signKanji} lang="ja">
          <KanjiRuby text={city.kanji} kana={city.kana} />
        </span>
        <span className={styles.signLabel}>
          <span className={styles.signRomaji}>{city.name}</span>
          {showLevel && city.jlptLevel && (
            <span className={styles.levelBadge}>{city.jlptLevel}</span>
          )}
        </span>
      </span>
      <span className={styles.signRail}>
        <span lang="ja">{previous ? `← ${previous}` : ''}</span>
        <span lang="ja">{next ? `${next} →` : ''}</span>
      </span>
    </div>
  )
}

/** Kepala peta Belajar: papan stasiun kota yang sedang dibuka dan tombol ganti kota. */
export function CityHeader({
  city,
  index,
  total,
  onChange,
}: {
  city: CityView
  index: number
  total: number
  onChange: () => void
}) {
  const [arriving] = useState(() => lastMapCity !== city.meta.id)
  useEffect(() => {
    lastMapCity = city.meta.id
  }, [city.meta.id])

  return (
    <header className={styles.header} data-arriving={arriving || undefined}>
      <StationSign city={city.meta} />
      <div className={styles.headerRow}>
        <span className={styles.headerSub}>
          {t.city.number(index + 1, total)} · {t.city.units(city.unitsDone, city.unitsTotal)}
        </span>
        <button type="button" className={styles.change} onClick={onChange}>
          <Icon name="map" size={18} strokeWidth={2.2} />
          {t.city.change}
        </button>
      </div>
    </header>
  )
}

/** Gerbang Shinkansen di ujung peta kota: lanjut ke kota berikutnya atau ambil tes tiket. */
export function CityGate({
  from,
  to,
  failedAt,
  now,
  onGo,
  onTicket,
}: {
  from: CityView
  to: CityView
  failedAt: number | undefined
  now: number
  onGo: () => void
  onTicket: () => void
}) {
  const wait = ticketWait(failedAt, now)
  return (
    <section className={cx(styles.gate, to.unlocked && styles.gateOpen)}>
      <div className={styles.ticket}>
        <span className={styles.ticketLabel}>
          <Icon name="train" size={18} strokeWidth={2.2} />
          {t.city.gateLabel}
        </span>
        <span className={styles.ticketRoute}>
          <Jp>{from.meta.kanji}</Jp>
          <Icon name="chevronRight" size={20} strokeWidth={2.6} />
          <Jp>{to.meta.kanji}</Jp>
        </span>
        <span className={styles.ticketNames}>{t.city.gateTitle(from.meta.name, to.meta.name)}</span>
      </div>
      <p className={styles.gateBody}>
        {to.unlocked ? t.city.gateOpenBody(to.meta.name) : t.city.gateLockedBody(from.meta.name)}
      </p>
      {to.unlocked ? (
        <Button block onClick={onGo}>
          {t.city.gateOpen(to.meta.name)}
        </Button>
      ) : (
        <Button
          block
          variant="secondary"
          disabled={wait > 0}
          onClick={onTicket}
          icon={<Icon name="ticket" size={20} strokeWidth={2.2} />}
        >
          {wait > 0 ? t.city.ticketWait(Math.ceil(wait / 3_600_000)) : t.city.ticketTake}
        </Button>
      )}
    </section>
  )
}
