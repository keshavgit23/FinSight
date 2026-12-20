import { Menu } from 'lucide-react'
import { Select } from '../ui/Select'
import { useAuth } from '../../context/useAuth'
import { useTenant } from '../../context/useTenant'

type TopbarProps = {
  onMenu: () => void
}

export function Topbar({ onMenu }: TopbarProps) {
  const { user, memberships } = useAuth()
  const { activeTenant, setActiveTenant } = useTenant()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-slate-50/95 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Open dashboard navigation" onClick={onMenu} className="grid size-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden">
          <Menu size={18} />
        </button>
        <div>
          <p className="text-sm font-semibold text-slate-900">Reports</p>
          <p className="hidden font-mono text-[9px] text-slate-400 sm:block">
            {activeTenant?.tenant_name ?? 'No active tenant'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <label className="flex items-center gap-2">
          <span className="hidden text-[10px] font-semibold text-slate-500 sm:inline">TENANT</span>
          <Select
            aria-label="Active tenant"
            value={activeTenant ? String(activeTenant.tenant_id) : ''}
            onChange={(event) => setActiveTenant(event.target.value)}
            className="h-9 w-[130px] font-mono text-[9px] sm:w-[190px] sm:text-[10px]"
          >
            {memberships.map((membership) => (
              <option key={membership.tenant_id} value={String(membership.tenant_id)}>
                {membership.tenant_name}
              </option>
            ))}
          </Select>
        </label>
        <span className="hidden max-w-[180px] truncate text-xs text-slate-600 xl:inline">
          {user?.email}
        </span>
      </div>
    </header>
  )
}
