import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { clampPage } from './listUtils'

export type SortOption = { value: string; label: string }

type Props = {
  query: string
  onQueryChange: (value: string) => void
  searchPlaceholder: string
  sortValue: string
  onSortChange: (value: string) => void
  sortOptions: SortOption[]
  total: number
  filteredTotal: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  children?: ReactNode
}

export default function ListToolbar({
  query,
  onQueryChange,
  searchPlaceholder,
  sortValue,
  onSortChange,
  sortOptions,
  total,
  filteredTotal,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  children,
}: Props) {
  const { t } = useTranslation()
  const safePage = clampPage(page, filteredTotal, pageSize)
  const pageCount = Math.max(1, Math.ceil(filteredTotal / pageSize))

  return (
    <div className="record-tools">
      <div className="record-filters">
        <label className="record-search">
          <span className="record-control-label">{t('list.search')}</span>
          <span className="record-search-field">
            <input
              type="search"
              value={query}
              onChange={e => onQueryChange(e.target.value)}
              placeholder={searchPlaceholder}
            />
            {query && <button type="button" className="record-search-clear" aria-label={t('list.clearSearch')} onClick={() => onQueryChange('')}>×</button>}
          </span>
        </label>
        {children}
        <label className="record-sort">
          <span>{t('list.sort')}</span>
          <select value={sortValue} onChange={e => onSortChange(e.target.value)}>
            {sortOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </div>
      <div className="record-pagination" aria-live="polite">
        <span>{t('list.results', { filtered: filteredTotal, total })}</span>
        <label>
          <span>{t('list.rows')}</span>
          <select value={pageSize} onChange={e => onPageSizeChange(Number(e.target.value))}>
            {[25, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
        <button type="button" className="mini" onClick={() => onPageChange(safePage - 1)} disabled={safePage <= 1}>{t('list.previous')}</button>
        <strong>{t('list.page', { page: safePage, pages: pageCount })}</strong>
        <button type="button" className="mini" onClick={() => onPageChange(safePage + 1)} disabled={safePage >= pageCount}>{t('list.next')}</button>
      </div>
    </div>
  )
}
