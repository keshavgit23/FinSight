import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { BrandMark } from './BrandMark'
import type { LaunchSandboxHandler } from './types'

const links = [
  { label: 'Why async', href: '#why-async' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Security', href: '#security' },
]

type NavbarProps = {
  onLaunchSandbox: LaunchSandboxHandler
}

export function Navbar({ onLaunchSandbox }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-slate-200 bg-slate-50/90 backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-full max-w-6xl items-center justify-between px-6 lg:px-12"
      >
        <BrandMark showVersion />

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-slate-600 transition-colors hover:text-blue-900"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href="#api-reference"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-slate-600 transition-colors hover:text-blue-900"
          >
            API Spec <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={onLaunchSandbox}
            className="rounded-lg bg-blue-900 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Launch Live Sandbox
          </button>
        </div>

        <button
          type="button"
          className="inline-grid size-10 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-slate-200 bg-slate-50 px-6 py-4 shadow-sm md:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#api-reference"
              onClick={closeMenu}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              API Spec
            </a>
            <button
              type="button"
              onClick={() => {
                closeMenu()
                onLaunchSandbox()
              }}
              className="mt-2 rounded-lg bg-blue-900 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Launch Live Sandbox
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
