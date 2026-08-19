import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import ListToolbar from './ListToolbar'
import { clampPage, pageItems } from './listUtils'

type CarProfile = {
  id: string
  make?: string
  model: string
  plate?: string
  vin?: string
  stammnummer?: string
  modelYear?: number
  color?: string
  mileageKm?: number
  purchasePriceCents?: number
  sellingPriceCents?: number
  prepFeeCents?: number
  arrivalDate?: string
  fuelType?: string
  firstRegistrationDate?: string
}

type Props = {
  cars: CarProfile[]
  reservedCarIds: Set<string>
  addFormOpen: boolean
  onToggleAddForm: () => void
  onEdit: (carId: string) => void
  fuelTypeLabel: (fuelType: string) => string
  formatChf: (cents: number) => string
  addForm: ReactNode
}

function text(value: string | number | undefined) {
  return String(value ?? '').toLocaleLowerCase()
}

function dateValue(value?: string) {
  return value ? Date.parse(`${value}T00:00:00`) || 0 : 0
}

export default function InventoryPage({ cars, reservedCarIds, addFormOpen, onToggleAddForm, onEdit, fuelTypeLabel, formatChf, addForm }: Props) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [make, setMake] = useState('ALL')
  const [fuel, setFuel] = useState('ALL')
  const [availability, setAvailability] = useState('ALL')
  const [yearFrom, setYearFrom] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [sort, setSort] = useState('arrival-desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)

  const makes = useMemo(() => Array.from(new Set(cars.map(car => car.make).filter((value): value is string => Boolean(value)))).sort(), [cars])
  const fuels = useMemo(() => Array.from(new Set(cars.map(car => car.fuelType).filter((value): value is string => Boolean(value)))).sort(), [cars])

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const minYear = Number(yearFrom) || 0
    const maxPriceCents = priceMax.trim() ? Number(priceMax) * 100 : Number.POSITIVE_INFINITY

    return cars.filter(car => {
      if (q && ![
        car.make,
        car.model,
        car.plate,
        car.vin,
        car.stammnummer,
        car.color,
        car.arrivalDate,
        car.firstRegistrationDate,
      ].some(value => text(value).includes(q))) return false
      if (make !== 'ALL' && car.make !== make) return false
      if (fuel !== 'ALL' && car.fuelType !== fuel) return false
      if (availability === 'AVAILABLE' && reservedCarIds.has(car.id)) return false
      if (availability === 'RESERVED' && !reservedCarIds.has(car.id)) return false
      if (minYear && (car.modelYear ?? 0) < minYear) return false
      if ((car.sellingPriceCents ?? Number.POSITIVE_INFINITY) > maxPriceCents) return false
      return true
    }).sort((a, b) => {
      if (sort === 'arrival-asc') return dateValue(a.arrivalDate) - dateValue(b.arrivalDate)
      if (sort === 'price-desc') return (b.sellingPriceCents ?? -1) - (a.sellingPriceCents ?? -1)
      if (sort === 'price-asc') return (a.sellingPriceCents ?? Number.POSITIVE_INFINITY) - (b.sellingPriceCents ?? Number.POSITIVE_INFINITY)
      if (sort === 'mileage-asc') return (a.mileageKm ?? Number.POSITIVE_INFINITY) - (b.mileageKm ?? Number.POSITIVE_INFINITY)
      if (sort === 'make-asc') return `${a.make ?? ''} ${a.model}`.localeCompare(`${b.make ?? ''} ${b.model}`)
      return dateValue(b.arrivalDate) - dateValue(a.arrivalDate) || `${a.make ?? ''} ${a.model}`.localeCompare(`${b.make ?? ''} ${b.model}`)
    })
  }, [availability, cars, fuel, make, priceMax, query, reservedCarIds, sort, yearFrom])

  const safePage = clampPage(page, filtered.length, pageSize)
  const visible = pageItems(filtered, safePage, pageSize)
  const { sellingValue, invested } = useMemo(() => cars.reduce((totals, car) => ({
    sellingValue: totals.sellingValue + (car.sellingPriceCents ?? 0),
    invested: totals.invested + (car.purchasePriceCents ?? 0) + (car.prepFeeCents ?? 0),
  }), { sellingValue: 0, invested: 0 }), [cars])

  const resetPage = (fn: () => void) => { fn(); setPage(1) }

  return (
    <section className="inventory-page">
      <div className="page-heading-row">
        <div>
          <h2>{t('inventory.title')}</h2>
          <p className="muted">{t('inventory.subtitle')}</p>
        </div>
        <button type="button" onClick={onToggleAddForm}>{addFormOpen ? t('common.cancel') : t('inventory.addVehicle')}</button>
      </div>

      <div className="stat-row inventory-stats">
        <div className="stat-card"><span className="stat-value">{cars.length}</span><span className="stat-label">{t('sales.carsInStock')}</span></div>
        <div className="stat-card"><span className="stat-value">{cars.length - reservedCarIds.size}</span><span className="stat-label">{t('inventory.available')}</span></div>
        <div className="stat-card"><span className="stat-value">{reservedCarIds.size}</span><span className="stat-label">{t('inventory.reserved')}</span></div>
        <div className="stat-card"><span className="stat-value">CHF {(sellingValue / 100).toLocaleString('de-CH', { maximumFractionDigits: 0 })}</span><span className="stat-label">{t('sales.inventoryValue')}</span></div>
        <div className="stat-card"><span className="stat-value">CHF {(invested / 100).toLocaleString('de-CH', { maximumFractionDigits: 0 })}</span><span className="stat-label">{t('sales.totalInvested')}</span></div>
      </div>

      {addFormOpen && addForm}

      <article className="card">
        <ListToolbar
          query={query}
          onQueryChange={value => resetPage(() => setQuery(value))}
          searchPlaceholder={t('inventory.searchPlaceholder')}
          sortValue={sort}
          onSortChange={value => resetPage(() => setSort(value))}
          sortOptions={[
            { value: 'arrival-desc', label: t('inventory.sortArrivalNewest') },
            { value: 'arrival-asc', label: t('inventory.sortArrivalOldest') },
            { value: 'make-asc', label: t('list.az') },
            { value: 'price-desc', label: t('list.amountHigh') },
            { value: 'price-asc', label: t('list.amountLow') },
            { value: 'mileage-asc', label: t('inventory.sortMileage') },
          ]}
          total={cars.length}
          filteredTotal={filtered.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={size => { setPageSize(size); setPage(1) }}
        >
          <select aria-label={t('inventory.filterMake')} value={make} onChange={e => resetPage(() => setMake(e.target.value))}>
            <option value="ALL">{t('inventory.allMakes')}</option>
            {makes.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
          <select aria-label={t('inventory.filterFuel')} value={fuel} onChange={e => resetPage(() => setFuel(e.target.value))}>
            <option value="ALL">{t('inventory.allFuelTypes')}</option>
            {fuels.map(value => <option key={value} value={value}>{fuelTypeLabel(value)}</option>)}
          </select>
          <select aria-label={t('inventory.filterAvailability')} value={availability} onChange={e => resetPage(() => setAvailability(e.target.value))}>
            <option value="ALL">{t('list.all')}</option>
            <option value="AVAILABLE">{t('inventory.available')}</option>
            <option value="RESERVED">{t('inventory.reserved')}</option>
          </select>
          <input className="filter-number" aria-label={t('inventory.yearFrom')} value={yearFrom} onChange={e => resetPage(() => setYearFrom(e.target.value))} placeholder={t('inventory.yearFrom')} type="number" min="1900" max="2100" />
          <input className="filter-number" aria-label={t('inventory.priceMax')} value={priceMax} onChange={e => resetPage(() => setPriceMax(e.target.value))} placeholder={t('inventory.priceMax')} type="number" min="0" />
        </ListToolbar>

        {visible.length > 0 ? (
          <div className="table-scroll">
            <table className="inv-table">
              <thead><tr><th>{t('sales.tableVehicle')}</th><th>{t('inventory.status')}</th><th>{t('sales.tableFuel')}</th><th>{t('sales.tableYear')}</th><th>{t('inventory.arrival')}</th><th>{t('sales.tableMileage')}</th><th>{t('sales.tablePurchase')}</th><th>{t('sales.tableSelling')}</th><th>{t('sales.tableMargin')}</th><th>{t('common.actions')}</th></tr></thead>
              <tbody>{visible.map(car => {
                const margin = (car.sellingPriceCents ?? 0) - (car.purchasePriceCents ?? 0) - (car.prepFeeCents ?? 0)
                const reserved = reservedCarIds.has(car.id)
                return (
                  <tr key={car.id}>
                    <td><strong>{car.make ? `${car.make} ` : ''}{car.model}</strong>{car.plate ? <><br /><span className="muted">{car.plate}</span></> : null}{car.vin ? <><br /><span className="muted">VIN {car.vin}</span></> : null}</td>
                    <td><span className={`availability-badge ${reserved ? 'reserved' : 'available'}`}>{reserved ? t('inventory.reserved') : t('inventory.available')}</span></td>
                    <td>{car.fuelType ? fuelTypeLabel(car.fuelType) : t('common.none')}</td>
                    <td>{car.modelYear || t('common.none')}</td>
                    <td>{car.arrivalDate || t('common.none')}</td>
                    <td>{car.mileageKm != null ? `${car.mileageKm.toLocaleString()} ${t('sales.km')}` : t('common.none')}</td>
                    <td className="num">{car.purchasePriceCents != null ? formatChf(car.purchasePriceCents) : t('common.none')}</td>
                    <td className="num"><strong>{car.sellingPriceCents != null ? formatChf(car.sellingPriceCents) : t('common.none')}</strong></td>
                    <td className={`num margin-value ${margin < 0 ? 'negative' : ''}`}>{car.sellingPriceCents != null ? formatChf(margin) : t('common.none')}</td>
                    <td><button type="button" className="mini" onClick={() => onEdit(car.id)}>{t('common.editLabel')}</button></td>
                  </tr>
                )
              })}</tbody>
            </table>
          </div>
        ) : <p className="empty-state">{t('inventory.noResults')}</p>}
      </article>
    </section>
  )
}
