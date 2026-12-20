import { Layers3 } from 'lucide-react'

type BrandMarkProps = {
  className?: string
  showVersion?: boolean
}

export function BrandMark({ className = '', showVersion = false }: BrandMarkProps) {
  return (
    <a
      href="#top"
      className={`inline-flex items-center gap-2.5 rounded-lg text-slate-900 no-underline ${className}`}
      aria-label="FinSight home"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-blue-900 text-white">
        <Layers3 size={19} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="text-[17px] font-semibold tracking-[-0.04em]">FinSight</span>
      {showVersion && (
        <span className="hidden rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] leading-none text-slate-500 sm:inline">
          v1.0
        </span>
      )}
    </a>
  )
}
