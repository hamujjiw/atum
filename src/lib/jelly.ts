import { reducedMotion } from '@/lib/motion'

/** Bergoyang kenyal setiap diketuk; atributnya dipasang ulang supaya animasinya mulai lagi. */
export function jelly(el: HTMLElement) {
  if (reducedMotion()) return
  el.removeAttribute('data-jelly')
  void el.offsetWidth
  el.setAttribute('data-jelly', '')
}
