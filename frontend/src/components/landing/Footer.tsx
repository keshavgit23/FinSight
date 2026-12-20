import { ArrowUpRight, GitBranch } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandMark } from './BrandMark'
import type { LaunchSandboxHandler } from './types'

type FooterProps = {
  onLaunchSandbox: LaunchSandboxHandler
}

const quickLinks = [
  { label: 'Why Async', href: '#why-async' },
  { label: 'System Architecture', href: '#architecture' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Security Model', href: '#security' },
]

type FooterLinkProps = {
  children: ReactNode
  href: string
  onClick?: () => void
  external?: boolean
}

function FooterLink({ children, href, onClick, external = false }: FooterLinkProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      className="inline-flex items-center gap-1 text-xs text-slate-600 transition-colors hover:text-blue-900"
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
      {external && <ArrowUpRight size={12} aria-hidden="true" />}
    </a>
  )
}

export function Footer({ onLaunchSandbox }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white py-10 sm:py-12">
      <div className="mx-auto grid max-w-6xl gap-9 px-6 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr] lg:px-12">
        <div>
          <BrandMark />
          <p className="mt-3 max-w-xs text-xs leading-5 text-slate-500">
            Asynchronous multi-tenant financial reporting engine.
          </p>
          <p className="mt-5 font-mono text-[9px] text-slate-400">
            BUILT FOR AUDIT-READY DATA DELIVERY
          </p>
        </div>

        <div>
          <h2 className="font-mono text-[10px] font-semibold tracking-wide text-slate-500">
            PRODUCT
          </h2>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.map(({ label, href }) => (
              <li key={href}>
                <FooterLink href={href}>{label}</FooterLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-mono text-[10px] font-semibold tracking-wide text-slate-500">
            ENGINEERING & DEMO
          </h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <button
                type="button"
                onClick={onLaunchSandbox}
                className="text-left text-xs text-slate-600 transition-colors hover:text-blue-900"
              >
                Live Sandbox
              </button>
            </li>
            <li>
              <FooterLink href="#api-reference">API Reference</FooterLink>
            </li>
            <li>
              <FooterLink href="#architecture">System HLD</FooterLink>
            </li>
            <li>
              <FooterLink href="https://github.com" external>
                <GitBranch size={12} aria-hidden="true" /> GitHub Repository
              </FooterLink>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-9 flex max-w-6xl flex-col gap-2 border-t border-slate-100 px-6 pt-5 text-[10px] text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-12">
        <span>© {new Date().getFullYear()} FinSight. Financial reporting infrastructure.</span>
        <span className="font-mono">POSTGRESQL · REDIS · RUSTFS</span>
      </div>
    </footer>
  )
}
