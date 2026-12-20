import { ArrowRight, Play } from 'lucide-react'
import type { LaunchSandboxHandler } from './types'

type BottomCtaProps = {
  onLaunchSandbox: LaunchSandboxHandler
}

export function BottomCta({ onLaunchSandbox }: BottomCtaProps) {
  return (
    <section className="bg-slate-50 pb-20 sm:pb-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-12">
        <div className="overflow-hidden rounded-2xl bg-blue-950 px-6 py-12 text-center text-white sm:px-12 sm:py-14">
          <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-blue-200">
            YOUR REPORTING PIPELINE, IN MOTION
          </p>
          <h2 className="mx-auto mt-3 max-w-3xl text-3xl leading-tight font-bold tracking-[-0.035em] text-white sm:text-4xl">
            Test the reporting pipeline with real-time job tracking.
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-sm leading-6 text-blue-100/80 sm:text-base">
            Trigger an asynchronous transaction export, watch worker lease transitions live, and
            download the streamed CSV—no signup or credentials required.
          </p>
          <button
            type="button"
            onClick={onLaunchSandbox}
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-600"
          >
            <Play size={15} fill="currentColor" aria-hidden="true" />
            Open Interactive Reporting Demo
            <ArrowRight size={15} aria-hidden="true" />
          </button>
          <p className="mt-4 font-mono text-[9px] text-blue-200/70">
            PUBLIC SANDBOX · PRE-AUTHENTICATED ANALYST SESSION
          </p>
        </div>
      </div>
    </section>
  )
}
