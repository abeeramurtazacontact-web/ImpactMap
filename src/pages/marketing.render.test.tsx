import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { computeDemoViewModel } from '../lib/demoDataset'
import { AboutPage } from './AboutPage'
import { DemoPage } from './DemoPage'
import { LandingPage } from './LandingPage'

// Guards the public marketing surface: every public page must render without
// throwing, and the destinations linked from the landing page must resolve to
// real pages rather than falling through to the catch-all redirect.
describe('marketing pages render', () => {
  it('renders the landing page with its hero, demo figures and primary call to action', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    )
    expect(html).toContain('Know where your help')
    expect(html).toContain('ImpactMap')
    // The hero card must be driven by computed demo values, not hardcoded text.
    const demo = computeDemoViewModel()
    expect(html).toContain(demo.totalBeneficiaries.toLocaleString())
    expect(html).toContain(`Trust Score ${demo.trustScore.score} of 100`)
  })

  it('renders the about page that the landing page links to', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>
    )
    expect(html).toContain('About ImpactMap')
    expect(html).toContain('Why we built it')
  })

  it('renders the public live-demo page end to end without auth', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <DemoPage />
      </MemoryRouter>
    )
    expect(html).toContain('Live demo')
    expect(html).toContain('Most underserved regions')
    expect(html).toContain('rows rejected')
    // The gap-honest feature must actually be demonstrated in the demo.
    expect(html).toContain('left blank')
    // Rejected rows must surface their named reasons, not a bare count.
    const demo = computeDemoViewModel()
    expect(demo.rejected.length).toBeGreaterThan(0)
    expect(html).toContain('is not a valid date')
  })
})

// The no-auth demo numbers are computed from the illustrative CSVs by the same
// pipeline the authenticated app uses — never hardcoded. These assertions fail
// loudly if that pipeline ever starts fabricating or dropping figures.
describe('demo view model is honestly derived', () => {
  it('derives every headline figure from the sample pipeline', () => {
    const demo = computeDemoViewModel()
    expect(demo.totalBeneficiaries).toBeGreaterThan(0)
    expect(demo.validRows).toBeGreaterThan(0)
    expect(demo.rejectedRows).toBeGreaterThan(0)
    expect(demo.totalRegions).toBeGreaterThan(0)
    expect(demo.completenessPct).toBeGreaterThan(0)
    expect(demo.completenessPct).toBeLessThan(100)
    // The demo is deliberately not a perfect score.
    expect(demo.trustScore.score).toBeGreaterThan(0)
    expect(demo.trustScore.score).toBeLessThan(100)
  })

  it('keeps gaps as gaps and never invents zero-filled months', () => {
    const demo = computeDemoViewModel()
    expect(demo.gapMonths.length).toBeGreaterThan(0)
    for (const gap of demo.gapMonths) {
      expect(gap.isGap).toBe(true)
      expect(gap.total_beneficiaries).toBeNull()
    }
  })

  it('leaves regions without population unranked rather than guessing a value', () => {
    const demo = computeDemoViewModel()
    expect(demo.noDataRegions.length).toBeGreaterThan(0)
    for (const region of demo.noDataRegions) {
      expect(region.served_per_1000).toBeNull()
    }
  })
})
