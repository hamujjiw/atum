import { useEffect, useState, type ReactNode } from 'react'
import { Button, Icon, Jp } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { CITY_IDS, HIDDEN_CITIES, ROUTE_KANA, ticketWait } from '@/domain/city'
import type { CityView } from '@/domain/courseView'
import { useAdmin } from '@/hooks/useAdmin'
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
  kobe: {
    left: (
      <>
        <path
          className={styles.skyCloud}
          d="M5 22H35A3 3 0 0 0 35 16H29A5 5 0 0 0 20 14A5 5 0 0 0 12 16H5A3 3 0 0 0 5 22Z"
        />
        <path
          className={cx(styles.skyCloud, styles.skyCloudSlow)}
          d="M94 19H130A3 3 0 0 0 130 13H124A5 5 0 0 0 115 11A5 5 0 0 0 106 13H94A3 3 0 0 0 94 19Z"
        />
        <path
          className={styles.skyBack}
          d="M0 59V40H11V34H22V43H33V38H44V59ZM86 59V42H98V34H109V39H120V44H134V59Z"
        />
        <path className={styles.skyStone} d="M20 59H85V62H20Z" />
        <g className={styles.skyTorii}>
          <path d="M58 3H61V10H58ZM46 10H73L77 15V20H42V15ZM45 58H74V61H45Z" />
          <path
            d="M46 20Q55 39 44 58M73 20Q64 39 75 58M46 20L70 34L49 46L74 58M73 20L49 34L70 46L45 58M50 30H69M51 38H68M49 46H70M47 53H72"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
        <path className={styles.skyStone} d="M93 58Q115 41 125 29L121 55L136 58Z" />
        <path
          className={styles.skyWindow}
          d="M99 53L123 39L122 42ZM105 54L122 47L121 49ZM111 55L121 53L120 55Z"
        />
        <path className={styles.skySea} d="M0 61Q29 58 57 61T112 60Q126 59 140 60V64H0Z" />
      </>
    ),
    middle: <path className={styles.skySea} d="M0 64V57Q26 53 50 57T100 57T150 57T200 57V64Z" />,
    right: (
      <>
        <path className={styles.skyBack} d="M42 59V45H52V36H60V43H71V40H84V47H96V59Z" />
        <path className={styles.skyStone} d="M52 57H96V60H52Z" />
        <path className={styles.skyCity} d="M4 51H51L45 59H12Z" />
        <path className={styles.skyStone} d="M12 51V46H23V40H33V46H41V51Z" />
        <path className={styles.skyTorii} d="M26 37H30V44H26Z" />
        <path className={styles.skyWindow} d="M16 47H20V49H16ZM25 47H29V49H25ZM34 47H38V49H34Z" />
        <path className={styles.skySea} d="M0 59Q24 57 48 59T96 59V64H0Z" />
      </>
    ),
  },
  // Osaka: Istana Osaka di atas tembok batu di kiri, deret gedung Umeda di tengah, Tsutenkaku di kanan.
  osaka: {
    left: (
      <>
        <path
          className={styles.skyCloud}
          d="M8 20H40A3 3 0 0 0 40 14H34A5 5 0 0 0 25 12A5 5 0 0 0 17 14H8A3 3 0 0 0 8 20Z"
        />
        <path
          className={cx(styles.skyCloud, styles.skyCloudSlow)}
          d="M96 17H128A3 3 0 0 0 128 11H122A5 5 0 0 0 113 9A5 5 0 0 0 105 11H96A3 3 0 0 0 96 17Z"
        />
        <path
          className={styles.skyBack}
          d="M0 59V44H12V38H24V46H30V59ZM104 59V40H116V46H128V36H140V59Z"
        />
        <path className={styles.skyStone} d="M36 59L42 46H98L104 59Z" />
        <g className={styles.skyTorii}>
          <path d="M48 46V38H92V46ZM44 38L54 32H86L96 38ZM54 32V26H86V32ZM50 26L60 20H80L90 26Z" />
          <path d="M58 20V14H82V20ZM55 14L64 8H76L85 14ZM68 8V4H72V8Z" />
        </g>
        <path
          className={styles.skyWindow}
          d="M53 40H57V44H53ZM62 40H66V44H62ZM74 40H78V44H74ZM83 40H87V44H83ZM60 27H64V30H60ZM76 27H80V30H76Z"
        />
        <path className={styles.skySea} d="M0 61Q30 58 60 61T120 60Q130 59 140 60V64H0Z" />
      </>
    ),
    middle: (
      <path
        className={styles.skyBack}
        d="M0 64V46H14V38H26V48H40V34H52V44H66V40H80V50H96V36H108V46H124V42H138V48H152V38H166V46H182V40H200V64Z"
      />
    ),
    right: (
      <>
        <path className={styles.skyBack} d="M0 59V44H14V50H24V59ZM74 59V42H86V48H96V59Z" />
        <g className={styles.skyTorii}>
          <path d="M44 6H52V12H44ZM42 12H54V20H42ZM45 20H51V36H45Z" />
          <path d="M34 36H62V42H34ZM36 42L28 59H34L41 46H55L62 59H68L60 42Z" />
        </g>
        <path className={styles.skyWindow} d="M45 14H51V17H45ZM38 38H58V40H38Z" />
        <path className={styles.skySea} d="M0 59Q24 57 48 59T96 59V64H0Z" />
      </>
    ),
  },
  // Kyoto: pagoda Yasaka di atas bukit di kiri, deret atap rumah kayu di tengah, Menara Kyoto dan torii di kanan.
  kyoto: {
    left: (
      <>
        <path
          className={styles.skyCloud}
          d="M84 18H116A3 3 0 0 0 116 12H110A5 5 0 0 0 101 10A5 5 0 0 0 93 12H84A3 3 0 0 0 84 18Z"
        />
        <path
          className={cx(styles.skyCloud, styles.skyCloudSlow)}
          d="M4 14H30A3 3 0 0 0 30 8H25A5 5 0 0 0 17 6A5 5 0 0 0 10 8H4A3 3 0 0 0 4 14Z"
        />
        <path className={styles.skyBack} d="M0 59Q20 42 40 46Q72 30 104 44Q122 38 140 46V59Z" />
        <path className={styles.skyStone} d="M36 59V55H64V59Z" />
        <path
          className={styles.skyTorii}
          d="M30 51L34 48H66L70 51ZM37 55V51H63V55ZM32 43L36 40H64L68 43ZM39 47V43H61V47ZM34 35L38 32H62L66 35ZM41 39V35H59V39ZM36 27L40 24H60L64 27ZM43 31V27H57V31ZM38 19L42 16H58L62 19ZM45 23V19H55V23ZM49 9V16H51V9Z"
        />
        <path className={styles.skySea} d="M0 61Q30 58 60 61T120 60Q130 59 140 60V64H0Z" />
      </>
    ),
    middle: (
      <path
        className={styles.skyBack}
        d="M0 64V43L6 35H22L28 43V39L34 32H50L56 39V43L62 35H78L84 43V37L90 30H106L112 37V43L118 35H134L140 43V39L146 32H162L168 39V43L174 35H190L196 43V41L200 37V64Z"
      />
    ),
    right: (
      <>
        <path className={styles.skyBack} d="M28 59V46H64V59Z" />
        <g className={styles.skyStone}>
          <path d="M44 22H50V46H44ZM40 16H54V22H40ZM46 6H48V16H46Z" />
        </g>
        <path
          className={styles.skyWindow}
          d="M42 18H52V20H42ZM32 50H36V53H32ZM40 50H44V53H40ZM52 50H56V53H52Z"
        />
        <g className={styles.skyTorii}>
          <path d="M70 41H94V44H70ZM73 47H91V49H73ZM75 44H78V59H75ZM86 44H89V59H86Z" />
        </g>
        <path className={styles.skySea} d="M0 59Q24 57 48 59T96 59V64H0Z" />
      </>
    ),
  },
  // Nagoya: Kastil Nagoya bertingkat dengan shachihoko emas di kiri, deret gedung Meieki di tengah, Menara TV di kanan.
  nagoya: {
    left: (
      <>
        <path
          className={styles.skyCloud}
          d="M92 16H122A3 3 0 0 0 122 10H116A5 5 0 0 0 107 8A5 5 0 0 0 99 10H92A3 3 0 0 0 92 16Z"
        />
        <path
          className={cx(styles.skyCloud, styles.skyCloudSlow)}
          d="M4 20H28A3 3 0 0 0 28 14H23A5 5 0 0 0 15 12A5 5 0 0 0 9 14H4A3 3 0 0 0 4 20Z"
        />
        <path className={styles.skyStone} d="M30 59L34 47H74L78 59Z" />
        <path
          className={styles.skyBack}
          d="M38 47V40H70V47ZM35 40L42 35H66L73 40ZM42 35V30H66V35ZM40 30L46 25H62L68 30ZM46 25V20H62V25ZM44 20L50 15H58L64 20Z"
        />
        <path className={styles.skySun} d="M50 15L48 10L51 13ZM58 15L60 10L57 13Z" />
        <path
          className={styles.skyWindow}
          d="M44 42H48V45H44ZM52 42H56V45H52ZM60 42H64V45H60ZM50 31H54V33H50Z"
        />
        <path className={styles.skySea} d="M0 61Q30 58 60 61T120 60Q130 59 140 60V64H0Z" />
      </>
    ),
    middle: (
      <path
        className={styles.skyBack}
        d="M0 64V48H14V36H24V48H34V30L42 24H50V48H60V40H74V48H86V20H96V16H104V48H116V38H130V48H142V28H154V48H166V42H180V48H192V34H200V64Z"
      />
    ),
    right: (
      <>
        <path className={styles.skyBack} d="M8 59V48H30V59ZM62 59V44H86V59Z" />
        <g className={styles.skyStone}>
          <path d="M42 59L46 30H50L54 59H51L48 36L45 59ZM41 30H55V27H41ZM44 18H52V16H44ZM47 27V6H49V27Z" />
        </g>
        <path className={styles.skyWindow} d="M43 28H53V29H43ZM66 48H70V51H66ZM76 48H80V51H76Z" />
        <path className={styles.skySea} d="M0 59Q24 57 48 59T96 59V64H0Z" />
      </>
    ),
  },
  // Shizuoka: Gunung Fuji bersalju dan kebun teh berteras di kiri, riak Teluk Suruga di tengah, Kastil Sunpu dan mercusuar di kanan.
  shizuoka: {
    left: (
      <>
        <path
          className={styles.skyCloud}
          d="M6 17H34A3 3 0 0 0 34 11H28A5 5 0 0 0 20 9A5 5 0 0 0 12 11H6A3 3 0 0 0 6 17Z"
        />
        <path
          className={cx(styles.skyCloud, styles.skyCloudSlow)}
          d="M90 15H118A2.5 2.5 0 0 0 118 10H113A4 4 0 0 0 106 8.5A4 4 0 0 0 99 10H90A2.5 2.5 0 0 0 90 15Z"
        />
        <path className={styles.skyBack} d="M44 13H62L71 25L65 23L59 27L53 22L47 27L41 23L35 25Z" />
        <path
          className={styles.skyCity}
          d="M35 25L41 23L47 27L53 22L59 27L65 23L71 25Q86 46 106 59H0Q20 46 35 25Z"
        />
        <path className={styles.skyHill} d="M0 59V47Q26 39 54 49Q78 44 102 59Z" />
        <g className={styles.skyBack}>
          <path
            d="M4 52Q26 45 50 53Q68 49 88 57"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </g>
        <path className={styles.skyStone} d="M13 48V39H15V48Z" />
        <path className={styles.skyHill} d="M7 41L14 35L21 41ZM9 36L14 31L19 36Z" />
        <path className={styles.skySea} d="M0 60Q35 58 70 60T140 60V64H0Z" />
      </>
    ),
    middle: <path className={styles.skySea} d="M0 59Q50 57 100 59T200 59V64H0Z" />,
    right: (
      <>
        <circle className={styles.skySun} cx="28" cy="24" r="11" />
        <path
          className={styles.skyStone}
          d="M14 59L19 48H55L60 59ZM71 59L74 28H80L83 59ZM71 28H83V26H71Z"
        />
        <path
          className={styles.skyCity}
          d="M22 48V40H52V48ZM18 40L25 35H49L56 40ZM27 35V28H47V35ZM24 28L31 23H43L50 28Z"
        />
        <path className={styles.skyTorii} d="M72 21L77 16L82 21Z" />
        <path
          className={styles.skyWindow}
          d="M27 42H31V45H27ZM35 42H39V45H35ZM43 42H47V45H43ZM33 30H41V33H33ZM74 21H80V26H74Z"
        />
        <path className={styles.skySea} d="M0 59Q24 57 48 59T96 59V64H0Z" />
      </>
    ),
  },
  // Yokohama: bianglala Cosmo Clock dan Gudang Bata Merah di kiri, Jembatan Bay Bridge di tengah, Landmark Tower dan hotel layar di kanan.
  yokohama: {
    left: (
      <>
        <path
          className={styles.skyCloud}
          d="M8 17H40A3 3 0 0 0 40 11H34A5 5 0 0 0 25 9A5 5 0 0 0 17 11H8A3 3 0 0 0 8 17Z"
        />
        <path
          className={cx(styles.skyCloud, styles.skyCloudSlow)}
          d="M92 14H120A2.5 2.5 0 0 0 120 9H115A4 4 0 0 0 108 7.5A4 4 0 0 0 101 9H92A2.5 2.5 0 0 0 92 14Z"
        />
        <g className={styles.skyStone}>
          <circle cx="44" cy="31" r="15" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="44" cy="31" r="9" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M44 16V46M29 31H59M33.5 20.5L54.5 41.5M54.5 20.5L33.5 41.5M34 59L44 33L54 59"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="44" cy="31" r="2.2" />
        </g>
        <path className={styles.skyTorii} d="M72 59V41L80 37H124L132 41V59Z" />
        <path
          className={styles.skyWindow}
          d="M78 44H83V49H78ZM88 44H93V49H88ZM98 44H103V49H98ZM108 44H113V49H108ZM118 44H123V49H118Z"
        />
        <path className={styles.skySea} d="M0 60Q35 57 70 60T140 60V64H0Z" />
      </>
    ),
    middle: (
      <>
        <path
          className={styles.skyBack}
          d="M0 64V44H16V34H30V44H44V38H58V48H142V38H156V30H172V42H186V36H200V64Z"
        />
        <g className={styles.skyStone}>
          <path d="M52 59V20H56V59ZM144 59V20H148V59ZM30 48H170V51H30Z" />
          <path
            d="M54 22L28 48M54 22L78 48M54 29L38 48M54 29L68 48M146 22L122 48M146 22L172 48M146 29L132 48M146 29L162 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </g>
        <path
          className={styles.skyWindow}
          d="M20 38H24V41H20ZM160 35H164V38H160ZM160 41H164V44H160ZM190 40H194V43H190Z"
        />
        <path className={styles.skySea} d="M0 59Q50 57 100 59T200 59V64H0Z" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="28" cy="24" r="11" />
        <path className={styles.skyBack} d="M14 59C14 40 24 28 36 22C34 36 36 48 40 59Z" />
        <path className={styles.skyCity} d="M48 59L53 12H67L72 59ZM56 12V7H64V12Z" />
        <path
          className={styles.skyWindow}
          d="M56 18H64V20H56ZM55 25H65V27H55ZM55 32H65V34H55ZM54 39H66V41H54ZM54 46H66V48H54Z"
        />
        <path className={styles.skySea} d="M0 59Q24 57 48 59T96 59V64H0Z" />
      </>
    ),
  },
  // Tokyo: pagoda Senso-ji di kiri, Menara Kembar Balai Kota Tokyo (Shinjuku) di tengah, Tokyo Tower dan Skytree di kanan.
  tokyo: {
    left: (
      <>
        <path
          className={styles.skyCloud}
          d="M78 16H114A3 3 0 0 0 114 10H107A5 5 0 0 0 98 8A5 5 0 0 0 90 10H78A3 3 0 0 0 78 16Z"
        />
        <path
          className={cx(styles.skyCloud, styles.skyCloudSlow)}
          d="M6 20H30A2.5 2.5 0 0 0 30 15H25A4 4 0 0 0 18 13.5A4 4 0 0 0 12 15H6A2.5 2.5 0 0 0 6 20Z"
        />
        <path className={styles.skyBack} d="M0 59V46H26V59ZM78 59V44H116V59Z" />
        <path
          className={styles.skyTorii}
          d="M32 52L36 49H66L70 52ZM38 59V52H64V59ZM34 44L38 41H64L68 44ZM40 49V44H62V49ZM36 36L40 33H62L66 36ZM42 41V36H60V41ZM38 28L42 25H60L64 28ZM44 33V28H58V33ZM40 20L44 17H58L62 20ZM46 25V20H56V25ZM50 8V17H52V8Z"
        />
        <path
          className={styles.skyWindow}
          d="M84 48H88V52H84ZM94 48H98V52H94ZM104 48H108V52H104Z"
        />
        <path className={styles.skySea} d="M0 60Q35 58 70 60T140 60V64H0Z" />
      </>
    ),
    middle: (
      <>
        <path
          className={styles.skyBack}
          d="M0 64V44H16V34H30V44H42V30H56V46H74V16H88V28H98V16H112V46H126V32H142V44H156V26H172V42H186V36H200V64Z"
        />
        <path className={styles.skyCity} d="M68 64V34H118V64Z" />
        <path
          className={styles.skyWindow}
          d="M78 21H84V24H78ZM102 21H108V24H102ZM74 40H78V43H74ZM84 40H88V43H84ZM98 40H102V43H98ZM108 40H112V43H108ZM74 48H78V51H74ZM84 48H88V51H84ZM98 48H102V51H98ZM108 48H112V51H108ZM160 32H164V35H160ZM160 39H164V42H160Z"
        />
        <path className={styles.skySea} d="M0 60H200V64H0Z" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="26" cy="24" r="12" />
        <g className={styles.skyTorii}>
          <path d="M22 59L31 24H35L44 59H39L33 34L27 59ZM27 36H39V39H27ZM30 24H36V21H30ZM32 21V9H34V21Z" />
        </g>
        <g className={styles.skyCity}>
          <path d="M64 59L70 16H74L80 59H76L72 28L68 59ZM67 28H77V31H67ZM69 18H75V20H69ZM71 16V4H73V16Z" />
        </g>
        <path className={styles.skyWindow} d="M31 22H35V23.5H31ZM69 29H75V30.5H69Z" />
        <path className={styles.skySea} d="M0 59Q24 57 48 59T96 59V64H0Z" />
      </>
    ),
  },
  // Sendai: patung helm bulan sabit Date Masamune di atas tumpuan batu Kastil Aoba dan bukit cedar/zelkova di kiri, riak Teluk Matsushima di tengah, pulau pinus Matsushima dan jembatan merah melengkung Fukuurabashi di kanan.
  sendai: {
    left: (
      <>
        <path
          className={cx(styles.skyCloud, styles.skyCloudSlow)}
          d="M8 17H34A2.5 2.5 0 0 0 34 12H29A4.5 4.5 0 0 0 21 10A4.5 4.5 0 0 0 13 12H8A2.5 2.5 0 0 0 8 17Z"
        />
        <path
          className={styles.skyCloud}
          d="M72 15H94A2.2 2.2 0 0 0 94 10.6H90A3.8 3.8 0 0 0 83 9A3.8 3.8 0 0 0 76 10.6H72A2.2 2.2 0 0 0 72 15Z"
        />
        <path className={styles.skyBack} d="M0 59V44Q24 31 50 41Q72 35 90 50Q96 55 102 59Z" />
        <path className={styles.skyHill} d="M0 59V47Q20 40 42 48Q66 43 86 52Q94 56 100 59Z" />
        <g className={styles.skyBack}>
          <path
            d="M2 54Q26 46 52 53Q72 50 90 57"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </g>
        <path
          className={styles.skyStone}
          d="M14 48V40H16V48ZM25 49V43H26.5V49ZM74.2 52V45H75.8V52Z"
        />
        <path
          className={styles.skyHill}
          d="M9 42L15 35L21 42ZM11 37L15 31L19 37ZM12.5 33L15 28L17.5 33ZM21.5 44L25.75 39L30 44ZM23 40L25.75 36L28.5 40Z"
        />
        <circle className={styles.skyHill} cx="75" cy="44.2" r="4.4" />
        <circle className={styles.skyHill} cx="83" cy="49.2" r="3" />
        <path
          className={styles.skyStone}
          d="M34 59L38 48H62L66 59ZM41 48L43 40H57L59 48ZM40 40H60V38.5H40Z"
        />
        <path
          className={styles.skyCity}
          d="M42.5 38.5Q43.2 32.5 47 31H53Q56.8 32.5 57.5 38.5ZM41.5 31Q43.5 25.5 46 24.5H54Q56.5 25.5 58.5 31Q54 32 50 32Q46 32 41.5 31ZM44.8 25.5A5.2 5.6 0 0 1 55.2 25.5Z"
        />
        <path className={styles.skySun} d="M35.5 12Q50 32.5 64.5 10.5Q50 26 35.5 12Z" />
        <path className={styles.skySea} d="M0 60Q35 58 70 60T140 60V64H0Z" />
      </>
    ),
    middle: <path className={styles.skySea} d="M0 59Q50 57 100 59T200 59V64H0Z" />,
    right: (
      <>
        <circle className={styles.skySun} cx="32" cy="23" r="10" />
        <path className={styles.skyBack} d="M48 59L51 51Q58 47 65 51L68 59ZM55 49L58.5 44L62 49Z" />
        <path
          className={styles.skyTorii}
          d="M36 52Q56 43 76 52V54.5Q56 45.5 36 54.5ZM36 49.2Q56 40.2 76 49.2V50.6Q56 41.6 36 50.6ZM44 50H45.8V59H44ZM52 48.2H53.8V59H52ZM60 48.2H61.8V59H60ZM68 50H69.8V59H68ZM40 48.2H41.2V51.2H40ZM44.3 46.8H45.5V49.8H44.3ZM48 45.8H49.2V48.8H48ZM52.3 45.3H53.5V48.2H52.3ZM55.4 45.1H56.6V48.1H55.4ZM60.3 45.3H61.5V48.2H60.3ZM63.4 45.8H64.6V48.8H63.4ZM68.3 46.8H69.5V49.8H68.3ZM71.4 48.2H72.6V51.2H71.4Z"
        />
        <path
          className={styles.skyStone}
          d="M16 59L18 47Q26 43 36 46L39 59ZM73 59L75 48Q83 44 92 47L94 59ZM24 46V38H25.5V46ZM31.5 46V40H33V46ZM83 47V37H84.5V47Z"
        />
        <path
          className={styles.skyHill}
          d="M18 40L24.75 34L31.5 40ZM20 35.5L24.75 30L29.5 35.5ZM21.5 31.5L24.75 27L28 31.5ZM27 42L32.25 37L37.5 42ZM28.5 38L32.25 34L36 38ZM76 39L83.75 32.5L91.5 39ZM78 34.5L83.75 28.5L89.5 34.5ZM80 30L83.75 25L87.5 30Z"
        />
        <path className={styles.skySea} d="M0 59Q24 57 48 59T96 59V64H0Z" />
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
  const admin = useAdmin()
  const index = ROUTE_KANA.indexOf(city.kana as (typeof ROUTE_KANA)[number])
  const visible = (at: number) => {
    const id = CITY_IDS[at]
    return id !== undefined && (admin || !HIDDEN_CITIES.includes(id))
  }
  const previous = index > 0 && visible(index - 1) ? ROUTE_KANA[index - 1] : undefined
  const next = index >= 0 && visible(index + 1) ? ROUTE_KANA[index + 1] : undefined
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
    <header className={styles.header} data-arriving={arriving || undefined} data-tour="city">
      <StationSign city={city.meta} />
      <div className={styles.headerRow}>
        <span className={styles.headerSub}>
          {t.city.number(index + 1, total)} · {t.city.paws(city.unitsDone, city.unitsTotal)}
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
