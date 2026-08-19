import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  loadStoredEvents,
  saveStoredEvents,
  newEventId,
  type CalendarTag,
  type StoredCalendarEvent,
} from './calendarStorage'
import {
  buildSystemCalendarEvents,
  storedToCalendarEvent,
  calendarEventToStored,
  type CalendarEvent,
} from './calendarEvents'
import { toLocalDateString } from './dateUtils'

type ClientProfile = { id: string; displayName: string }
type CarProfile = { id: string; make?: string; model: string; plate?: string; arrivalDate?: string }
type WorkshopJobView = { id: string; title: string; description?: string; status: string; createdAt: string; client: ClientProfile; car: CarProfile }
type SalesLeadView = { id: string; status: string; interestModel?: string; notes?: string; createdAt: string; client: ClientProfile; car: CarProfile | null }
type ContractView = { id: string; contractDate: string; notes?: string; client: ClientProfile | null; car: CarProfile | null }
type InvoiceView = { id: string; invoiceNumber: string; status: string; issuedAt?: string; createdAt: string; client: ClientProfile }
type CalendarView = 'day' | 'week' | 'month' | 'year'
type Translate = (key: string, options?: Record<string, string | number>) => string

const TAGS: CalendarTag[] = ['sales', 'service', 'finance', 'general']
const VIEWS: CalendarView[] = ['day', 'week', 'month', 'year']
const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]
const HOUR_PX = 64
const DRAG_MIME = 'application/x-dealerops-calendar-event'

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function startOfWeek(d: Date) {
  const x = startOfDay(d)
  const day = x.getDay()
  x.setDate(x.getDate() + (day === 0 ? -6 : 1 - day))
  return x
}

function addDays(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1)
}

function parseMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return (hours || 0) * 60 + (minutes || 0)
}

function formatMinutes(minutes: number) {
  const safe = Math.max(0, Math.min(minutes, 23 * 60 + 59))
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`
}

function minutesToTop(minutes: number) {
  return ((minutes - HOURS[0] * 60) / 60) * HOUR_PX
}

function eventHeight(start: string, end: string) {
  const duration = Math.max(parseMinutes(end) - parseMinutes(start), 30)
  return (duration / 60) * HOUR_PX
}

function monthGridDays(date: Date) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1)
  const gridStart = startOfWeek(first)
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index))
}

function beginEventDrag(event: CalendarEvent, dragEvent: ReactDragEvent<HTMLElement>) {
  if (!event.editable) {
    dragEvent.preventDefault()
    return
  }
  dragEvent.dataTransfer.effectAllowed = 'move'
  dragEvent.dataTransfer.setData(DRAG_MIME, event.id)
  dragEvent.dataTransfer.setData('text/plain', event.id)
}

function allowEventDrop(event: ReactDragEvent<HTMLElement>) {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
}

function droppedEventId(event: ReactDragEvent<HTMLElement>) {
  return event.dataTransfer.getData(DRAG_MIME) || event.dataTransfer.getData('text/plain')
}

type PositionedEvent = { event: CalendarEvent; column: number; columns: number }

function layoutTimedEvents(events: CalendarEvent[]): PositionedEvent[] {
  const sorted = [...events].sort((a, b) => parseMinutes(a.startTime) - parseMinutes(b.startTime))
  const positioned: PositionedEvent[] = []
  let cluster: CalendarEvent[] = []
  let clusterEnd = -1

  const flushCluster = () => {
    if (cluster.length === 0) return
    const columnEnds: number[] = []
    const assignments = cluster.map(event => {
      const start = parseMinutes(event.startTime)
      const end = Math.max(parseMinutes(event.endTime), start + 30)
      let column = columnEnds.findIndex(columnEnd => columnEnd <= start)
      if (column < 0) {
        column = columnEnds.length
        columnEnds.push(end)
      } else {
        columnEnds[column] = end
      }
      return { event, column }
    })
    const columns = Math.max(columnEnds.length, 1)
    positioned.push(...assignments.map(item => ({ ...item, columns })))
    cluster = []
    clusterEnd = -1
  }

  for (const event of sorted) {
    const start = parseMinutes(event.startTime)
    const end = Math.max(parseMinutes(event.endTime), start + 30)
    if (cluster.length > 0 && start >= clusterEnd) flushCluster()
    cluster.push(event)
    clusterEnd = Math.max(clusterEnd, end)
  }
  flushCluster()
  return positioned
}

type Props = {
  fullPage?: boolean
  jobs: WorkshopJobView[]
  leads: SalesLeadView[]
  contracts: ContractView[]
  invoices: InvoiceView[]
  inventoryCars: CarProfile[]
}

export default function SalesCalendar({ fullPage = false, jobs, leads, contracts, invoices, inventoryCars }: Props) {
  const { t, i18n } = useTranslation()
  const tk = t as Translate
  const [anchorDate, setAnchorDate] = useState(() => startOfDay(new Date()))
  const [view, setView] = useState<CalendarView>('week')
  const [stored, setStored] = useState<StoredCalendarEvent[]>(() => loadStoredEvents())
  const [tagFilter, setTagFilter] = useState<Set<CalendarTag>>(() => new Set(TAGS))
  const [modal, setModal] = useState<{ mode: 'create' | 'edit'; event: CalendarEvent } | null>(null)
  const [viewEvent, setViewEvent] = useState<CalendarEvent | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CalendarEvent | null>(null)
  const [moveNotice, setMoveNotice] = useState('')

  const locale = i18n.language?.slice(0, 2) || 'en'
  const todayStr = toLocalDateString(new Date())
  const weekStart = useMemo(() => startOfWeek(anchorDate), [anchorDate])

  const systemEvents = useMemo(
    () => buildSystemCalendarEvents({ jobs, leads, contracts, invoices, inventoryCars }),
    [jobs, leads, contracts, invoices, inventoryCars],
  )
  const allEvents = useMemo(() => [...systemEvents, ...stored.map(storedToCalendarEvent)], [stored, systemEvents])
  const filteredEvents = useMemo(() => allEvents.filter(event => tagFilter.has(event.tag)), [allEvents, tagFilter])
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const event of filteredEvents) {
      const list = map.get(event.date) ?? []
      list.push(event)
      map.set(event.date, list)
    }
    for (const list of map.values()) list.sort((a, b) => parseMinutes(a.startTime) - parseMinutes(b.startTime))
    return map
  }, [filteredEvents])

  const visibleTimeDays = useMemo(
    () => view === 'day' ? [anchorDate] : Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [anchorDate, view, weekStart],
  )

  const rangeLabel = useMemo(() => {
    if (view === 'day') return anchorDate.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    if (view === 'week') {
      const end = addDays(weekStart, 6)
      return `${weekStart.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}`
    }
    if (view === 'month') return anchorDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
    return String(anchorDate.getFullYear())
  }, [anchorDate, locale, view, weekStart])

  useEffect(() => { saveStoredEvents(stored) }, [stored])

  const toggleTag = (tag: CalendarTag) => {
    setTagFilter(previous => {
      const next = new Set(previous)
      if (next.has(tag)) {
        if (next.size > 1) next.delete(tag)
      } else {
        next.add(tag)
      }
      return next
    })
  }

  const openCreate = useCallback((date: string, hour?: number) => {
    const startHour = hour ?? 9
    setModal({
      mode: 'create',
      event: {
        id: newEventId(),
        title: '',
        description: '',
        tag: 'sales',
        date,
        startTime: `${String(startHour).padStart(2, '0')}:00`,
        endTime: `${String(Math.min(startHour + 1, 23)).padStart(2, '0')}:00`,
        allDay: false,
        source: 'user',
        editable: true,
      },
    })
    setViewEvent(null)
  }, [])

  const openEdit = (event: CalendarEvent) => {
    if (!event.editable) {
      setViewEvent(event)
      return
    }
    setModal({ mode: 'edit', event: { ...event } })
    setViewEvent(null)
  }

  const saveModal = () => {
    if (!modal?.event.title.trim()) return
    const storedEvent = calendarEventToStored(modal.event)
    setStored(previous => modal.mode === 'create'
      ? [...previous, storedEvent]
      : previous.map(event => event.id === storedEvent.id ? storedEvent : event))
    setModal(null)
  }

  const requestDelete = () => {
    if (!modal) return
    setDeleteTarget(modal.event)
    setModal(null)
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    setStored(previous => previous.filter(event => event.id !== deleteTarget.id))
    setMoveNotice(tk('calendar.deleted', { title: deleteTarget.title }))
    setDeleteTarget(null)
  }

  const moveEvent = useCallback((id: string, date: string, hour?: number) => {
    setStored(previous => previous.map(event => {
      if (event.id !== id) return event
      if (hour == null || event.allDay) return { ...event, date }
      const duration = Math.max(parseMinutes(event.endTime) - parseMinutes(event.startTime), 30)
      const start = hour * 60
      return { ...event, date, startTime: formatMinutes(start), endTime: formatMinutes(start + duration) }
    }))
    const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString(locale)
    setMoveNotice(tk('calendar.moved', { date: formattedDate }))
  }, [locale, tk])

  const shiftPeriod = (direction: -1 | 1) => {
    setAnchorDate(current => {
      if (view === 'day') return addDays(current, direction)
      if (view === 'week') return addDays(current, direction * 7)
      if (view === 'month') return addMonths(current, direction)
      return new Date(current.getFullYear() + direction, current.getMonth(), 1)
    })
  }

  const openDay = (date: string) => {
    setAnchorDate(new Date(`${date}T00:00:00`))
    setView('day')
  }

  return (
    <div className={fullPage ? 'calendar-page' : 'sales-calendar'}>
      <div className="calendar-topbar">
        <div>
          {fullPage ? <h2>{tk('calendar.title')}</h2> : <h3>{tk('calendar.title')}</h3>}
          <p>{tk('calendar.moveHint')}</p>
        </div>
        <button type="button" className="ui-button ui-button-primary cal-new-btn" onClick={() => openCreate(toLocalDateString(anchorDate))}>
          <span aria-hidden="true">＋</span>{tk('calendar.newEvent')}
        </button>
      </div>

      <div className="calendar-controls">
        <div className="cal-nav" aria-label={rangeLabel}>
          <button type="button" className="ui-button ui-button-icon" onClick={() => shiftPeriod(-1)} aria-label={tk('calendar.previous')}>‹</button>
          <button type="button" className="ui-button ui-button-secondary cal-today-btn" onClick={() => setAnchorDate(startOfDay(new Date()))}>{tk('calendar.today')}</button>
          <button type="button" className="ui-button ui-button-icon" onClick={() => shiftPeriod(1)} aria-label={tk('calendar.next')}>›</button>
        </div>
        <strong className="cal-range-label">{rangeLabel}</strong>
        <div className="cal-view-switch" role="tablist" aria-label={tk('calendar.viewLabel')}>
          {VIEWS.map(viewName => (
            <button
              key={viewName}
              type="button"
              role="tab"
              aria-selected={view === viewName}
              className={`ui-button ui-button-secondary${view === viewName ? ' active' : ''}`}
              onClick={() => setView(viewName)}
            >
              {tk(`calendar.view.${viewName}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="cal-tag-filter" aria-label={tk('calendar.categories')}>
        {TAGS.map(tag => (
          <button
            key={tag}
            type="button"
            className={`cal-tag-pill cal-tag-${tag}${tagFilter.has(tag) ? ' active' : ''}`}
            aria-pressed={tagFilter.has(tag)}
            onClick={() => toggleTag(tag)}
          >
            {tk(`calendar.tag.${tag}`)}
          </button>
        ))}
      </div>

      <p className="cal-move-notice" aria-live="polite">{moveNotice}</p>

      {(view === 'day' || view === 'week') && (
        <TimeGrid
          days={visibleTimeDays}
          locale={locale}
          todayStr={todayStr}
          eventsByDate={eventsByDate}
          t={tk}
          onCreate={openCreate}
          onEdit={openEdit}
          onMove={moveEvent}
        />
      )}

      {view === 'month' && (
        <MonthView
          anchorDate={anchorDate}
          locale={locale}
          todayStr={todayStr}
          eventsByDate={eventsByDate}
          t={tk}
          onCreate={openCreate}
          onEdit={openEdit}
          onMove={moveEvent}
        />
      )}

      {view === 'year' && (
        <YearView
          year={anchorDate.getFullYear()}
          locale={locale}
          todayStr={todayStr}
          eventsByDate={eventsByDate}
          t={tk}
          onOpenDay={openDay}
          onMove={moveEvent}
        />
      )}

      {viewEvent && (
        <ModalOverlay onClose={() => setViewEvent(null)}>
          <div className="modal-box cal-modal" onClick={event => event.stopPropagation()}>
            <h3>{viewEvent.title}</h3>
            <p><span className={`cal-event-tag cal-tag-${viewEvent.tag}`}>{tk(`calendar.tag.${viewEvent.tag}`)}</span></p>
            <p className="muted">{viewEvent.date}{viewEvent.allDay ? '' : ` · ${viewEvent.startTime} – ${viewEvent.endTime}`}</p>
            {viewEvent.description && <p>{viewEvent.description}</p>}
            <p className="muted cal-system-hint">{tk('calendar.systemEventHint')}</p>
            <ModalActions onClose={() => setViewEvent(null)} label={tk('common.cancel')} />
          </div>
        </ModalOverlay>
      )}

      {modal && (
        <ModalOverlay onClose={() => setModal(null)}>
          <EditForm
            modal={modal}
            t={tk}
            onChange={event => setModal(current => current ? { ...current, event } : null)}
            onSave={saveModal}
            onDelete={modal.mode === 'edit' ? requestDelete : undefined}
            onCancel={() => setModal(null)}
          />
        </ModalOverlay>
      )}

      {deleteTarget && (
        <ModalOverlay onClose={() => setDeleteTarget(null)}>
          <div className="modal-box cal-modal" role="alertdialog" aria-modal="true" aria-labelledby="calendar-delete-title" onClick={event => event.stopPropagation()}>
            <h3 id="calendar-delete-title">{tk('calendar.deleteTitle')}</h3>
            <p>{tk('calendar.deleteMessage', { title: deleteTarget.title })}</p>
            <div className="modal-actions">
              <button type="button" className="ui-button ui-button-secondary" onClick={() => setDeleteTarget(null)}>{tk('common.cancel')}</button>
              <button type="button" className="ui-button ui-button-danger" onClick={confirmDelete}>{tk('common.delete')}</button>
            </div>
          </div>
        </ModalOverlay>
      )}
    </div>
  )
}

function TimeGrid({ days, locale, todayStr, eventsByDate, t, onCreate, onEdit, onMove }: {
  days: Date[]
  locale: string
  todayStr: string
  eventsByDate: Map<string, CalendarEvent[]>
  t: Translate
  onCreate: (date: string, hour?: number) => void
  onEdit: (event: CalendarEvent) => void
  onMove: (id: string, date: string, hour?: number) => void
}) {
  const gridStyle = { '--cal-days': days.length } as CSSProperties
  return (
    <div className={`cal-grid-wrap${days.length === 1 ? ' cal-day-view' : ''}`}>
      <div className="cal-week-header" style={gridStyle}>
        <div className="cal-corner" />
        {days.map(day => {
          const date = toLocalDateString(day)
          return (
            <div key={date} className={`cal-day-head${date === todayStr ? ' cal-day-today' : ''}`}>
              <span className="cal-dow">{day.toLocaleDateString(locale, { weekday: days.length === 1 ? 'long' : 'short' })}</span>
              <span className="cal-dom">{day.getDate()}</span>
            </div>
          )
        })}
      </div>
      <div className="cal-grid" style={gridStyle}>
        <div className="cal-time-gutter">
          <div className="cal-allday-label">{t('calendar.allDay')}</div>
          {HOURS.map(hour => <div key={hour} className="cal-hour-label">{`${String(hour).padStart(2, '0')}:00`}</div>)}
        </div>
        {days.map(day => {
          const date = toLocalDateString(day)
          return (
            <DayColumn
              key={date}
              date={date}
              isToday={date === todayStr}
              events={eventsByDate.get(date) ?? []}
              t={t}
              onCreate={onCreate}
              onEdit={onEdit}
              onMove={onMove}
            />
          )
        })}
      </div>
    </div>
  )
}

function DayColumn({ date, isToday, events, t, onCreate, onEdit, onMove }: {
  date: string
  isToday: boolean
  events: CalendarEvent[]
  t: Translate
  onCreate: (date: string, hour?: number) => void
  onEdit: (event: CalendarEvent) => void
  onMove: (id: string, date: string, hour?: number) => void
}) {
  const allDay = events.filter(event => event.allDay)
  const timed = events.filter(event => !event.allDay)
  return (
    <div className={`cal-day-col${isToday ? ' cal-day-today' : ''}`}>
      <div
        className="cal-allday-slot"
        onDragOver={allowEventDrop}
        onDrop={event => {
          event.preventDefault()
          const id = droppedEventId(event)
          if (id) onMove(id, date)
        }}
      >
        <div className="cal-allday-events">
          {allDay.map(event => (
            <button
              key={event.id}
              type="button"
              className={`cal-event-chip cal-tag-${event.tag}${event.editable ? ' cal-event-editable' : ' cal-event-system'}`}
              draggable={event.editable}
              onDragStart={dragEvent => beginEventDrag(event, dragEvent)}
              onClick={() => onEdit(event)}
              title={event.description || event.title}
              aria-label={event.editable ? `${event.title}. ${t('calendar.dragEditHint')}` : event.title}
            >
              {event.editable && <span className="cal-event-affordances" aria-hidden="true"><span className="cal-drag-handle">⠿</span><span className="cal-edit-hint">✎</span></span>}
              <span className="cal-event-chip-title">{event.title}</span>
            </button>
          ))}
        </div>
        <button type="button" className="cal-slot-add" onClick={() => onCreate(date)} aria-label={t('calendar.addEvent')}>＋</button>
      </div>
      <DayBody date={date} timed={timed} t={t} onCreate={onCreate} onEdit={onEdit} onMove={onMove} />
    </div>
  )
}

function DayBody({ date, timed, t, onCreate, onEdit, onMove }: {
  date: string
  timed: CalendarEvent[]
  t: Translate
  onCreate: (date: string, hour?: number) => void
  onEdit: (event: CalendarEvent) => void
  onMove: (id: string, date: string, hour?: number) => void
}) {
  const positioned = useMemo(() => layoutTimedEvents(timed), [timed])
  const hourFromPointer = (event: ReactDragEvent<HTMLElement> | ReactMouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const index = Math.floor((event.clientY - rect.top) / HOUR_PX)
    return HOURS[Math.min(Math.max(index, 0), HOURS.length - 1)]
  }
  return (
    <div
      className="cal-day-body"
      style={{ height: HOURS.length * HOUR_PX }}
      onDoubleClick={event => onCreate(date, hourFromPointer(event))}
      onDragOver={allowEventDrop}
      onDrop={event => {
        event.preventDefault()
        const id = droppedEventId(event)
        if (id) onMove(id, date, hourFromPointer(event))
      }}
    >
      {HOURS.map(hour => <div key={hour} className="cal-hour-line" style={{ top: (hour - HOURS[0]) * HOUR_PX }} />)}
      {positioned.map(({ event, column, columns }) => (
        <button
          key={event.id}
          type="button"
          className={`cal-event-block cal-tag-${event.tag}${event.editable ? ' cal-event-editable' : ' cal-event-system'}`}
          draggable={event.editable}
          onDragStart={dragEvent => beginEventDrag(event, dragEvent)}
          onDoubleClick={clickEvent => clickEvent.stopPropagation()}
          style={{
            top: minutesToTop(parseMinutes(event.startTime)),
            height: Math.max(eventHeight(event.startTime, event.endTime), 38),
            left: `calc(${(column / columns) * 100}% + 3px)`,
            width: `calc(${100 / columns}% - 6px)`,
          }}
          onClick={() => onEdit(event)}
          title={event.description || event.title}
          aria-label={event.editable ? `${event.title}. ${t('calendar.dragEditHint')}` : event.title}
        >
          {event.editable && <span className="cal-event-affordances" aria-hidden="true"><span className="cal-drag-handle">⠿</span><span className="cal-edit-hint">✎</span></span>}
          <span className="cal-event-time">{event.startTime}–{event.endTime}</span>
          <span className="cal-event-title">{event.title}</span>
        </button>
      ))}
    </div>
  )
}

function MonthView({ anchorDate, locale, todayStr, eventsByDate, t, onCreate, onEdit, onMove }: {
  anchorDate: Date
  locale: string
  todayStr: string
  eventsByDate: Map<string, CalendarEvent[]>
  t: Translate
  onCreate: (date: string) => void
  onEdit: (event: CalendarEvent) => void
  onMove: (id: string, date: string) => void
}) {
  const days = useMemo(() => monthGridDays(anchorDate), [anchorDate])
  const weekdayStart = useMemo(() => startOfWeek(new Date(2026, 0, 5)), [])
  return (
    <div className="cal-month-wrap">
      <div className="cal-month-weekdays">
        {Array.from({ length: 7 }, (_, index) => <span key={index}>{addDays(weekdayStart, index).toLocaleDateString(locale, { weekday: 'short' })}</span>)}
      </div>
      <div className="cal-month-grid">
        {days.map(day => {
          const date = toLocalDateString(day)
          const events = eventsByDate.get(date) ?? []
          const outside = day.getMonth() !== anchorDate.getMonth()
          return (
            <div
              key={date}
              className={`cal-month-cell${outside ? ' outside' : ''}${date === todayStr ? ' today' : ''}`}
              onDragOver={allowEventDrop}
              onDrop={event => {
                event.preventDefault()
                const id = droppedEventId(event)
                if (id) onMove(id, date)
              }}
            >
              <button type="button" className="cal-month-date" onClick={() => onCreate(date)} aria-label={`${t('calendar.addEvent')} ${date}`}>{day.getDate()}</button>
              <div className="cal-month-events">
                {events.map(event => (
                  <button
                    key={event.id}
                    type="button"
                    className={`cal-event-chip cal-tag-${event.tag}${event.editable ? ' cal-event-editable' : ' cal-event-system'}`}
                    draggable={event.editable}
                    onDragStart={dragEvent => beginEventDrag(event, dragEvent)}
                    onClick={() => onEdit(event)}
                    title={event.description || event.title}
                    aria-label={event.editable ? `${event.title}. ${t('calendar.dragEditHint')}` : event.title}
                  >
                    {event.editable && <span className="cal-event-affordances" aria-hidden="true"><span className="cal-drag-handle">⠿</span><span className="cal-edit-hint">✎</span></span>}
                    <span className="cal-event-chip-title">{!event.allDay && <span>{event.startTime} </span>}{event.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function YearView({ year, locale, todayStr, eventsByDate, t, onOpenDay, onMove }: {
  year: number
  locale: string
  todayStr: string
  eventsByDate: Map<string, CalendarEvent[]>
  t: Translate
  onOpenDay: (date: string) => void
  onMove: (id: string, date: string) => void
}) {
  const weekdayStart = useMemo(() => startOfWeek(new Date(2026, 0, 5)), [])
  return (
    <div className="cal-year-grid">
      {Array.from({ length: 12 }, (_, month) => {
        const first = new Date(year, month, 1)
        const offset = (first.getDay() + 6) % 7
        const dayCount = new Date(year, month + 1, 0).getDate()
        return (
          <article key={month} className="cal-year-month">
            <h3>{first.toLocaleDateString(locale, { month: 'long' })}</h3>
            <div className="cal-year-weekdays">
              {Array.from({ length: 7 }, (_, index) => <span key={index}>{addDays(weekdayStart, index).toLocaleDateString(locale, { weekday: 'narrow' })}</span>)}
            </div>
            <div className="cal-year-days">
              {Array.from({ length: offset }, (_, index) => <span key={`blank-${index}`} className="cal-year-blank" />)}
              {Array.from({ length: dayCount }, (_, index) => {
                const day = new Date(year, month, index + 1)
                const date = toLocalDateString(day)
                const events = eventsByDate.get(date) ?? []
                const eventTitles = events.map(event => event.title).join(', ')
                return (
                  <button
                    key={date}
                    type="button"
                    className={`cal-year-day${events.length > 0 ? ' has-events' : ''}${date === todayStr ? ' today' : ''}`}
                    aria-label={events.length > 0 ? `${date}: ${eventTitles}` : date}
                    title={eventTitles || date}
                    onClick={() => onOpenDay(date)}
                    onDragOver={allowEventDrop}
                    onDrop={event => {
                      event.preventDefault()
                      event.stopPropagation()
                      const id = droppedEventId(event)
                      if (id) onMove(id, date)
                    }}
                  >
                    <span>{index + 1}</span>
                    {events.length > 0 && (
                      <span className="cal-year-event-summary" aria-hidden="true">
                        <span className="cal-year-count">{events.length}</span>
                        <span className="cal-year-dots">{[...new Set(events.map(event => event.tag))].map(tag => <i key={tag} className={`cal-dot cal-tag-${tag}`} />)}</span>
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </article>
        )
      })}
      <p className="sr-only">{t('calendar.yearHint')}</p>
    </div>
  )
}

function EditForm({ modal, t, onChange, onSave, onDelete, onCancel }: {
  modal: { mode: 'create' | 'edit'; event: CalendarEvent }
  t: Translate
  onChange: (event: CalendarEvent) => void
  onSave: () => void
  onDelete?: () => void
  onCancel: () => void
}) {
  const event = modal.event
  return (
    <div className="modal-box cal-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-editor-title" onClick={clickEvent => clickEvent.stopPropagation()}>
      <h3 id="calendar-editor-title">{modal.mode === 'create' ? t('calendar.newEvent') : t('calendar.editEvent')}</h3>
      <div className="form cal-form">
        <label className="field-group"><span className="field-label">{t('calendar.eventTitle')}</span><input value={event.title} onChange={changeEvent => onChange({ ...event, title: changeEvent.target.value })} placeholder={t('calendar.titlePh')} autoFocus /></label>
        <label className="field-group"><span className="field-label">{t('common.description')}</span><textarea value={event.description} onChange={changeEvent => onChange({ ...event, description: changeEvent.target.value })} placeholder={t('common.description')} rows={3} /></label>
        <label className="field-label">{t('calendar.tagLabel')}</label>
        <select value={event.tag} onChange={changeEvent => onChange({ ...event, tag: changeEvent.target.value as CalendarTag })}>
          {TAGS.map(tag => <option key={tag} value={tag}>{t(`calendar.tag.${tag}`)}</option>)}
        </select>
        <label className="field-label">{t('calendar.date')}</label>
        <input type="date" value={event.date} onChange={changeEvent => onChange({ ...event, date: changeEvent.target.value })} />
        <label className="cal-check">
          <input type="checkbox" checked={event.allDay} onChange={changeEvent => onChange({ ...event, allDay: changeEvent.target.checked })} />
          {t('calendar.allDay')}
        </label>
        {!event.allDay && (
          <div className="cal-time-fields">
            <label className="field-group"><span className="field-label">{t('calendar.start')}</span><input type="time" value={event.startTime} onChange={changeEvent => onChange({ ...event, startTime: changeEvent.target.value })} /></label>
            <label className="field-group"><span className="field-label">{t('calendar.end')}</span><input type="time" value={event.endTime} onChange={changeEvent => onChange({ ...event, endTime: changeEvent.target.value })} /></label>
          </div>
        )}
      </div>
      <div className="modal-actions">
        {onDelete && <button type="button" className="ui-button ui-button-danger" onClick={onDelete}>{t('common.delete')}</button>}
        <button type="button" className="ui-button ui-button-secondary" onClick={onCancel}>{t('common.cancel')}</button>
        <button type="button" className="ui-button ui-button-primary" onClick={onSave} disabled={!event.title.trim()}>{t('common.save')}</button>
      </div>
    </div>
  )
}

function ModalActions({ onClose, label }: { onClose: () => void; label: string }) {
  return <div className="modal-actions"><button type="button" className="ui-button ui-button-secondary" onClick={onClose}>{label}</button></div>
}

function ModalOverlay({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return <div className="modal-overlay" onClick={onClose}>{children}</div>
}
