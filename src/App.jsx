import { useEffect, useState } from 'react'
import portrait from './assets/milos-grebec.webp'
import angelus from './assets/angelus.webp'
import { useCvAnalytics } from './cvAnalytics'

const email = 'grebecmilos0@gmail.com'
const github = 'https://github.com/MilosGrebec'
const linkedIn = 'https://www.linkedin.com/in/milo%C5%A1-grebec-0117862a6/'
const cv = '/Milos_Grebec_CV.pdf'

const earlierProjects = [
  { name: 'Bible Quotes', description: 'Mobile app with a different Bible verse each day.', stack: 'React Native', repo: 'Bible-Quotes' },
]

function Arrow({ direction = 'external' }) {
  const paths = {
    external: 'M5 13 13 5M6 5h7v7',
    down: 'M9 3v11m-4-4 4 4 4-4',
    right: 'M3 9h11m-4-4 4 4-4 4',
  }

  return (
    <svg className="arrow" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d={paths[direction]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Stack({ technologies }) {
  return (
    <ul className="stack mono" aria-label="Technologies">
      {technologies.map((technology) => <li key={technology}>{technology}</li>)}
    </ul>
  )
}

function PlatformDiagram() {
  return (
    <figure className="project-art platform-art">
      <figcaption className="art-caption mono"><span>FIG. 01</span><span>Areas of contribution</span></figcaption>
      <div className="capability-grid" role="list" aria-label="Work areas on the IQOSYS project">
        <div className="capability-card" role="listitem">
          <span className="capability-number mono">01 / PRODUCT</span>
          <strong>Full-stack development</strong>
          <span>Web applications & APIs</span>
        </div>
        <div className="capability-card" role="listitem">
          <span className="capability-number mono">02 / WEB3</span>
          <strong>Smart contracts</strong>
          <span>Solidity & EVM integration</span>
        </div>
        <div className="capability-card" role="listitem">
          <span className="capability-number mono">03 / DELIVERY</span>
          <strong>Security & deployment</strong>
          <span>Testing, releases & DevOps</span>
        </div>
      </div>
    </figure>
  )
}

function AngelusDiagram() {
  return (
    <figure className="project-art angelus-art">
      <figcaption className="art-caption mono"><span>FIG. 02</span><span>Object detection workflow</span></figcaption>
      <div className="angelus-visual">
        <img src={angelus} alt="Original Angelus logo" width="440" height="351" loading="lazy" />
      </div>
      <ol className="workflow mono">
        <li><span>01</span> Label</li>
        <li><span>02</span> Train</li>
        <li><span>03</span> Test</li>
      </ol>
    </figure>
  )
}

function Work() {
  return (
    <section id="work" className="section shell" aria-labelledby="work-title">
      <div className="section-heading">
        <p className="section-index mono"><span>01</span> / Work</p>
        <h2 id="work-title">Selected work</h2>
      </div>

      <article className="project">
        <div className="project-copy">
          <p className="project-label mono">IQOSYS SAS <span>·</span> France <span>·</span> 2025–2026</p>
          <h3>Full-stack &amp; blockchain development</h3>
          <p className="project-intro">For IQOSYS, a French B2B software company, I developed application features and Solidity smart contracts, integrated Web3 functionality, and contributed to security, testing and releases.</p>
          <Stack technologies={['React', 'TypeScript', 'Laravel', 'Solidity', 'Docker']} />
          <a className="text-link" href="https://iqosys.com" target="_blank" rel="noopener noreferrer">Visit iqosys.com <Arrow /></a>
          <details className="project-details">
            <summary>What I worked on <Arrow direction="down" /></summary>
            <ul>
              <li>Built and improved React/TypeScript and Laravel features, REST APIs, administrative workflows and permission-based access.</li>
              <li>Developed Solidity smart contracts for token-related business operations, including escrow, access control and multisignature approvals.</li>
              <li>Integrated EVM-based functionality into backend services and frontend user workflows.</li>
              <li>Worked on authentication, security checks, automated testing and bug fixes.</li>
              <li>Supported releases and deployments with Docker, Linux and Nginx, working directly with the client.</li>
            </ul>
            <p className="client-note">Client reference available upon request. Source code and internal system details remain private.</p>
          </details>
        </div>
        <PlatformDiagram />
      </article>

      <article className="project">
        <div className="project-copy">
          <p className="project-label mono">Independent project</p>
          <h3>Angelus 2.0</h3>
          <p className="project-intro">A Python desktop app for training and testing custom object detectors. I built a KivyMD interface for preparing datasets, choosing models and testing trained detectors on a live camera feed.</p>
          <Stack technologies={['Python', 'TensorFlow', 'KivyMD', 'LabelImg']} />
          <a className="text-link" href={github + '/Angelus2.0'}>View Angelus on GitHub <Arrow /></a>
        </div>
        <AngelusDiagram />
      </article>

      <div className="earlier">
        <h3>Earlier projects</h3>
        <ul>
          {earlierProjects.map(({ name, description, stack, repo }) => (
            <li key={repo}>
              <a href={github + '/' + repo}>
                <strong>{name}</strong>
                <span className="earlier-description">{description}</span>
                <span className="earlier-stack mono">{stack}</span>
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function About({ onCvClick }) {
  return (
    <section id="about" className="section shell about" aria-labelledby="about-title">
      <div className="section-heading">
        <p className="section-index mono"><span>02</span> / About</p>
        <h2 id="about-title">A bit about me</h2>
      </div>
      <div className="about-grid">
        <div className="about-copy">
          <p>I’m a freelance developer from Serbia working across React/Laravel applications and Solidity-based integrations. My commercial work with IQOSYS included product features, smart contracts, security improvements, testing and deployment support.</p>
          <p>I study Applied Software Engineering at the Faculty of Technical Sciences, University of Novi Sad.</p>
          <a className="text-link" href={cv} download onClick={event => onCvClick(event, 'about')}>Download CV <Arrow direction="down" /></a>
        </div>
        <dl className="skills">
          <div><dt className="mono">Frontend</dt><dd>React, TypeScript, JavaScript</dd></div>
          <div><dt className="mono">Backend</dt><dd>Laravel, PHP, Node.js, MySQL, Redis</dd></div>
          <div><dt className="mono">Deployment</dt><dd>Docker, Linux, Nginx, Git</dd></div>
          <div><dt className="mono">Blockchain</dt><dd>Solidity, EVM, smart-contract testing</dd></div>
          <div><dt className="mono">Also used</dt><dd>Python, TensorFlow, C, C#</dd></div>
        </dl>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="shell contact-inner">
        <p className="section-index mono">03 / Contact</p>
        <h2 id="contact-title">Get in touch.</h2>
        <p>Available for remote, project-based freelance work.</p>
        <a className="contact-email" href={'mailto:' + email}>{email} <Arrow /></a>
        <div className="contact-socials">
          <a href={linkedIn}>LinkedIn <Arrow /></a>
          <a href={github}>GitHub <Arrow /></a>
        </div>
      </div>
    </section>
  )
}

function ThemeToggle() {
  const root = document.documentElement
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = root.dataset.theme
    return savedTheme ? savedTheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')

    function followSystem() {
      if (!root.dataset.theme) setIsDark(systemTheme.matches)
    }

    followSystem()
    systemTheme.addEventListener('change', followSystem)
    return () => systemTheme.removeEventListener('change', followSystem)
  }, [root])

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(root).backgroundColor)
  }, [isDark, root])

  function toggleTheme() {
    const nextTheme = isDark ? 'light' : 'dark'
    root.dataset.theme = nextTheme
    setIsDark(nextTheme === 'dark')

    try {
      localStorage.setItem('portfolio-theme', nextTheme)
    } catch {
      // The current page still uses the selected theme.
    }
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleTheme}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
          </>
        ) : (
          <path d="M20.7 14.1A9 9 0 0 1 9.9 3.3a9 9 0 1 0 10.8 10.8Z" />
        )}
      </svg>
    </button>
  )
}

export default function App() {
  const onCvClick = useCvAnalytics()

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header id="top" className="shell site-header">
        <a className="wordmark" href="#top" aria-label="Miloš Grebec, back to top">MG<span>.</span></a>
        <nav aria-label="Main navigation">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="header-actions">
          <a className="header-cv mono" href={cv} download onClick={event => onCvClick(event, 'header')}>CV <Arrow direction="down" /></a>
          <ThemeToggle />
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section id="intro" className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-kicker mono"><span className="status-dot" /> Available for freelance projects</p>
            <h1 id="hero-title">Miloš<br />Grebec<span>.</span></h1>
            <p className="hero-role">Freelance full-stack developer</p>
            <p className="hero-intro">I build web applications with React and Laravel, with experience developing Solidity smart contracts and Web3 integrations.</p>
            <div className="hero-actions">
              <a className="button" href="#work">See my work <Arrow direction="down" /></a>
              <a className="text-link" href={'mailto:' + email}>Email me <Arrow /></a>
            </div>
          </div>
          <figure className="portrait">
            <div className="portrait-frame">
              <img src={portrait} alt="Miloš Grebec" width="621" height="960" />
            </div>
            <figcaption className="mono"><span>Based in Serbia</span><span>Remote</span></figcaption>
          </figure>
        </section>

        <div className="shell">
          <div className="primary-stack">
            <span className="mono">Core stack</span>
            <Stack technologies={['React', 'TypeScript', 'Laravel', 'Solidity', 'Docker']} />
          </div>
        </div>
        <Work />
        <About onCvClick={onCvClick} />
        <Contact />
      </main>

      <footer className="site-footer">
        <div className="shell footer-inner">
          <span>© 2026 Miloš Grebec</span>
          <a className="mono" href="#top">Back to top <span aria-hidden="true">↑</span></a>
          <small className="cv-privacy">CV link clicks may send me approximate location, visit source, visible time, sections in view, and browser and device categories via Cloudflare and Resend. Global Privacy Control and Do Not Track are respected.</small>
        </div>
      </footer>
    </>
  )
}
