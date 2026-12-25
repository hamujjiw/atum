import styles from './NoteField.module.css'

const NOTE_MAX = 500

/** Isian bebas yang boleh dikosongkan, di halaman terakhir popup. */
export function NoteField({
  label,
  value,
  onChange,
  tall,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  /** Kotak yang lebih tinggi, untuk halaman yang isinya hanya isian ini. */
  tall?: boolean
}) {
  return (
    <textarea
      className={styles.field}
      data-tall={tall || undefined}
      rows={3}
      maxLength={NOTE_MAX}
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}
