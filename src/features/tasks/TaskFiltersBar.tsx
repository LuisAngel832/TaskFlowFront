import { FilterBar, FilterSearch, FilterSelect, FilterTabs } from '@/components/ui'
import { TASK_PRIORITIES, TASK_STATUSES } from '@/services/types/task'
import { TASK_SORTS, type TaskFilters, type TaskView } from './filters'
import { PRIORITY_LABELS } from './labels'

const STATUS_TAB_LABELS = {
  TO_DO: 'Pendientes',
  IN_PROGRESS: 'En progreso',
  DONE: 'Hechas',
} as const

const PRIORITY_OPTIONS = ['ALL', ...TASK_PRIORITIES] as const
const PRIORITY_OPTION_LABELS = { ALL: 'Todas', ...PRIORITY_LABELS }

const SORT_LABELS = { due: 'Vencimiento', priority: 'Prioridad', recent: 'Más recientes' }

interface TaskFiltersBarProps {
  filters: TaskFilters
  counts?: TaskView['counts']
  onChange: (key: keyof TaskFilters, value: string) => void
  /** Solo cuando hay filtros que quitar. */
  onClear?: () => void
}

export function TaskFiltersBar({
  filters,
  counts,
  onChange,
  onClear,
}: Readonly<TaskFiltersBarProps>) {
  return (
    <FilterBar
      boardTabs
      activeCount={filters.priority === 'ALL' ? 0 : 1}
      onClear={onClear}
      tabs={
        <FilterTabs
          label="Columna visible"
          options={TASK_STATUSES}
          labels={STATUS_TAB_LABELS}
          counts={counts}
          value={filters.status}
          onChange={(status) => onChange('status', status)}
        />
      }
      search={
        <FilterSearch
          label="Buscar por título"
          value={filters.q}
          onChange={(q) => onChange('q', q)}
        />
      }
    >
      <FilterSelect
        label="Prioridad"
        className="@md:w-32"
        options={PRIORITY_OPTIONS}
        labels={PRIORITY_OPTION_LABELS}
        value={filters.priority}
        onChange={(event) => onChange('priority', event.target.value)}
      />
      <FilterSelect
        label="Orden"
        className="@md:w-40"
        options={TASK_SORTS}
        labels={SORT_LABELS}
        value={filters.sort}
        onChange={(event) => onChange('sort', event.target.value)}
      />
    </FilterBar>
  )
}
