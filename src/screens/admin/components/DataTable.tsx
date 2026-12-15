import { useMemo, useState, type ReactNode } from 'react'
import { cx } from '@/lib/cx'
import type { SortDir } from '@/services/adminDashboardTypes'
import { fmtNum } from '../format'
import styles from './DataTable.module.css'

const MAX_ROWS_PER_PAGE = 20

export interface DataColumn<T> {
  key: string
  label: string
  align?: 'left' | 'right'
  sortable?: boolean
  sortValue?: (row: T) => string | number
  searchText?: (row: T) => string
  render: (row: T) => ReactNode
}

interface DataTableProps<T> {
  title: string
  headerExtra?: ReactNode
  columns: DataColumn<T>[]
  rows: T[]
  rowKey: (row: T, index: number) => string
  searchPlaceholder?: string
  emptyText?: string
  defaultSortKey?: string
  defaultSortDir?: SortDir
  /** Mode server-side: paginasi, urut, dan cari dikendalikan pemanggil (RPC). */
  server?: {
    totalRows: number
    page: number
    search: string
    sortKey: string
    sortDir: SortDir
    loading?: boolean
    onSearch: (next: string) => void
    onSort: (key: string, dir: SortDir) => void
    onPage: (next: number) => void
  }
}

export function DataTable<T>({
  title,
  headerExtra,
  columns,
  rows,
  rowKey,
  searchPlaceholder = 'Cari di tabel...',
  emptyText = 'Belum ada data.',
  defaultSortKey,
  defaultSortDir = 'desc',
  server,
}: DataTableProps<T>) {
  const [localSearch, setLocalSearch] = useState('')
  const [localSortKey, setLocalSortKey] = useState(defaultSortKey ?? '')
  const [localSortDir, setLocalSortDir] = useState<SortDir>(defaultSortDir)
  const [localPage, setLocalPage] = useState(1)

  const search = server ? server.search : localSearch
  const sortKey = server ? server.sortKey : localSortKey
  const sortDir = server ? server.sortDir : localSortDir

  const clientPrepared = useMemo(() => {
    if (server) return null
    const q = localSearch.trim().toLowerCase()
    const filtered = q
      ? rows.filter((row) =>
          columns.some((col) => {
            const raw = col.searchText
              ? col.searchText(row)
              : col.sortValue
                ? String(col.sortValue(row))
                : ''
            return raw.toLowerCase().includes(q)
          }),
        )
      : rows
    const activeCol = columns.find((col) => col.key === localSortKey)
    const sorted =
      activeCol && activeCol.sortValue
        ? [...filtered].sort((a, b) => {
            const va = activeCol.sortValue!(a)
            const vb = activeCol.sortValue!(b)
            const cmp =
              typeof va === 'number' && typeof vb === 'number'
                ? va - vb
                : String(va).localeCompare(String(vb), 'id')
            return localSortDir === 'asc' ? cmp : -cmp
          })
        : filtered
    return sorted
  }, [server, localSearch, rows, columns, localSortKey, localSortDir])

  const totalRows = server ? server.totalRows : (clientPrepared?.length ?? 0)
  const totalPages = Math.max(1, Math.ceil(totalRows / MAX_ROWS_PER_PAGE))
  const currentPage = Math.min(server ? server.page : localPage, totalPages)

  const visibleRows = server
    ? rows.slice(0, MAX_ROWS_PER_PAGE)
    : (clientPrepared ?? []).slice(
        (currentPage - 1) * MAX_ROWS_PER_PAGE,
        currentPage * MAX_ROWS_PER_PAGE,
      )

  function handleSearchChange(next: string) {
    if (server) {
      server.onSearch(next)
    } else {
      setLocalSearch(next)
      setLocalPage(1)
    }
  }

  function handleSort(key: string) {
    const nextDir: SortDir = sortKey === key && sortDir === 'desc' ? 'asc' : 'desc'
    if (server) {
      server.onSort(key, nextDir)
    } else {
      setLocalSortKey(key)
      setLocalSortDir(nextDir)
      setLocalPage(1)
    }
  }

  function handlePage(next: number) {
    const clamped = Math.max(1, Math.min(totalPages, next))
    if (server) server.onPage(clamped)
    else setLocalPage(clamped)
  }

  const from = totalRows === 0 ? 0 : (currentPage - 1) * MAX_ROWS_PER_PAGE + 1
  const to = Math.min(totalRows, currentPage * MAX_ROWS_PER_PAGE)

  return (
    <section className={styles.panel} aria-label={title}>
      <div className={styles.head}>
        <div className={styles.titleGroup}>
          <h2 className={styles.title}>{title}</h2>
          {headerExtra}
        </div>
        <input
          type="search"
          className={styles.search}
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={`Cari ${title}`}
        />
      </div>

      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => {
                const isSorted = sortKey === col.key
                const ariaSort = !col.sortable
                  ? undefined
                  : isSorted
                    ? sortDir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={cx(col.align === 'right' && styles.num)}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        className={styles.sortBtn}
                        onClick={() => handleSort(col.key)}
                      >
                        <span>{col.label}</span>
                        {isSorted && (
                          <span className={styles.sortMark} aria-hidden="true">
                            {sortDir === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {server?.loading ? (
              <tr>
                <td colSpan={columns.length} className={styles.empty}>
                  Memuat...
                </td>
              </tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className={styles.empty}>
                  {emptyText}
                </td>
              </tr>
            ) : (
              visibleRows.map((row, idx) => (
                <tr key={rowKey(row, idx)}>
                  {columns.map((col) => (
                    <td key={col.key} className={cx(col.align === 'right' && styles.num)}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.mobileList}>
        {columns.some((col) => col.sortable) && (
          <div className={styles.mobileSortBar} role="group" aria-label={`Urutkan ${title}`}>
            {columns
              .filter((col) => col.sortable)
              .map((col) => {
                const isSorted = sortKey === col.key
                return (
                  <button
                    key={col.key}
                    type="button"
                    className={cx(styles.mobileSortBtn, isSorted && styles.mobileSortBtnActive)}
                    aria-pressed={isSorted}
                    onClick={() => handleSort(col.key)}
                  >
                    <span>{col.label}</span>
                    {isSorted && (
                      <span className={styles.sortMark} aria-hidden="true">
                        {sortDir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                )
              })}
          </div>
        )}
        {server?.loading ? (
          <p className={styles.empty}>Memuat...</p>
        ) : visibleRows.length === 0 ? (
          <p className={styles.empty}>{emptyText}</p>
        ) : (
          visibleRows.map((row, idx) => {
            const lead = columns[0]
            const second = columns[1]
            const rest = columns.slice(2)
            return (
              <article key={rowKey(row, idx)} className={styles.mobileCard}>
                <div className={styles.mobileTop}>
                  {lead && <div className={styles.mobileLead}>{lead.render(row)}</div>}
                  {second && <div className={styles.mobileSecond}>{second.render(row)}</div>}
                </div>
                {rest.length > 0 && (
                  <dl className={styles.mobileMeta}>
                    {rest.map((col) => (
                      <div key={col.key} className={styles.mobileMetaItem}>
                        <dt>{col.label}</dt>
                        <dd>{col.render(row)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </article>
            )
          })
        )}
      </div>

      <div className={styles.pager}>
        <span className={styles.pagerInfo}>
          {totalRows === 0
            ? '0 baris'
            : `${fmtNum(from)} sampai ${fmtNum(to)} dari ${fmtNum(totalRows)} baris`}
        </span>
        {totalPages > 1 && (
          <div className={styles.pagerActions}>
            <button
              type="button"
              className={styles.pagerBtn}
              disabled={currentPage <= 1}
              onClick={() => handlePage(currentPage - 1)}
            >
              Sebelumnya
            </button>
            <button
              type="button"
              className={styles.pagerBtn}
              disabled={currentPage >= totalPages}
              onClick={() => handlePage(currentPage + 1)}
            >
              Berikutnya
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
