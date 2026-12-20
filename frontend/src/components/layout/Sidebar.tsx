import { FileText, FlaskConical, LogOut } from 'lucide-react'
import { BrandMark } from '../landing/BrandMark'
import { useAuth } from '../../context/useAuth'
import { useTenant } from '../../context/useTenant'

type SidebarProps = {
  open: boolean
  onClose: () => void
  onLogout: () => void
  onSandbox: () => void
}

export function Sidebar({ open, onClose, onLogout, onSandbox }: SidebarProps) {
  const { user } = useAuth()
  const { activeTenant, tenantRole } = useTenant()

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close dashboard navigation"
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] -translate-x-full flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:w-[230px] lg:translate-x-0 xl:w-[260px] ${open ? 'translate-x-0' : ''}`}
      >
        <div className="h-16 border-b border-slate-100 px-5 flex items-center">
          <BrandMark showVersion />
        </div>
        <div className="flex-1 p-4">
          <p className="px-3 font-mono text-[9px] font-semibold tracking-wide text-slate-400">
            WORKSPACE
          </p>
          <nav className="mt-2 space-y-1" aria-label="Dashboard navigation">
            <button type="button" className="flex w-full items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 text-left text-sm font-semibold text-blue-900">
              <FileText size={16} /> Reports
            </button>
            <button type="button" onClick={onSandbox} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-50">
              <FlaskConical size={16} /> Live Sandbox
            </button>
          </nav>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="font-mono text-[9px] text-slate-400">ACTIVE TENANT</p>
            <p className="mt-1 truncate text-xs font-semibold text-slate-800">
              {activeTenant?.tenant_name ?? 'No tenant'}
            </p>
            <span className="mt-2 inline-flex rounded border border-slate-200 bg-white px-2 py-1 font-mono text-[9px] text-slate-600">
              {tenantRole ?? 'NO ROLE'}
            </span>
          </div>
        </div>
        <div className="border-t border-slate-100 p-4">
          <p className="truncate px-2 text-xs text-slate-600">{user?.email}</p>
          <button type="button" onClick={onLogout} className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-red-700">
            <LogOut size={15} /> Log out
          </button>
        </div>
      </aside>
    </>
  )
}
