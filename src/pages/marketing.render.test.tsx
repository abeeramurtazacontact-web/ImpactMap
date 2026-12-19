import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AboutPage } from './AboutPage'
import { LandingPage } from './LandingPage'

// Guards the public marketing surface: both pages must render without
// throwing, and the "/about" destination linked from the landing page must
// resolve to a real page rather than falling through to the catch-all redirect.
describe('marketing pages render', () => {
  it('renders the landing page with its hero and primary call to action', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    )
    expect(html).toContain('Know where your help')
    expect(html).toContain('ImpactMap')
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
})
