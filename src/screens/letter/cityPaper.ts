const files = import.meta.glob<string>('../../assets/surat/*.svg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
})

const url = (name: string) => files[`../../assets/surat/${name}.svg`]

/** Gambar perangko dan pemandangan kota pengirim, dibuat oleh tools/letter-art. */
export const stampUrl = (place: string) => url(`${place}-perangko`) ?? url('fukuoka-perangko')
export const sceneUrl = (place: string) => url(place) ?? url('fukuoka')
