import { ArchitectureStepper } from '../components/landing/ArchitectureStepper'
import { BottomCta } from '../components/landing/BottomCta'
import { FeaturesBento } from '../components/landing/FeaturesBento'
import { Footer } from '../components/landing/Footer'
import { HeroSection } from '../components/landing/HeroSection'
import { Navbar } from '../components/landing/Navbar'
import { ProblemContrast } from '../components/landing/ProblemContrast'
import { SecurityStrip } from '../components/landing/SecurityStrip'
import { TechTrustStrip } from '../components/landing/TechTrustStrip'
import type { LaunchSandboxHandler } from '../components/landing/types'

type LandingPageProps = {
  onLaunchSandbox: LaunchSandboxHandler
}

export function LandingPage({ onLaunchSandbox }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar onLaunchSandbox={onLaunchSandbox} />
      <main>
        <HeroSection onLaunchSandbox={onLaunchSandbox} />
        <TechTrustStrip />
        <ProblemContrast />
        <ArchitectureStepper />
        <FeaturesBento />
        <SecurityStrip />
        <BottomCta onLaunchSandbox={onLaunchSandbox} />
      </main>
      <Footer onLaunchSandbox={onLaunchSandbox} />
    </div>
  )
}
