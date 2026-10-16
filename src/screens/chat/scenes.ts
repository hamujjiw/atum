import type { SceneId } from '@/domain/scene'

const files = import.meta.glob<string>('../../assets/scene/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** Alamat gambar latar obrolan dan barang bawaan (koper), dibuat oleh tools/scene-generator. */
export function sceneUrl(scene: SceneId | 'koper'): string {
  return files[`../../assets/scene/${scene}.svg`] ?? ''
}
