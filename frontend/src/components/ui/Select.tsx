import type { SelectHTMLAttributes } from 'react'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>

export function Select({ className = '', children, ...props }: SelectProps) {
  return (
    <select
      {...props}
      className={`h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition-colors focus:border-blue-700 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 ${className}`}
    >
      {children}
    </select>
  )
}
