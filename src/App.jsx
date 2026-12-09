import { useEffect, useState } from 'react'
import portrait from './assets/milos-grebec.webp'
import angelusApplication from './assets/angelus-application.webp'
import angelusModel from './assets/angelus-model.webp'
import crimsonDesktop from './assets/crimson-desktop.webp'
import { useCvAnalytics } from './cvAnalytics'
import { useVisitNotification } from './visitNotifications'
import { notifyInteraction } from './interactionNotifications'

const email = 'grebecmilos0@gmail.com'
const github = 'https://github.com/MilosGrebec'
const linkedIn = 'https://www.linkedin.com/in/milo%C5%A1-grebec-0117862a6/'
const cv = '/Milos_Grebec_CV.pdf'

const projects = [
  {
    id: 'iqosys',
    name: 'IQOSYS',
    type: 'Client work · 2025–2026',
    title: 'A business platform, from interface to integration.',
    summary: 'For IQOSYS SAS in France, I developed React and Laravel features, Solidity contracts and the services connecting them. I also worked with the client on security, testing and releases.',
    technologies: ['React', 'TypeScript', 'Laravel', 'Solidity', 'Docker'],
    links: [{ href: 'https://iqosys.com', label: 'Visit IQOSYS' }],
    details: [
      'Built administrative workflows and REST APIs with permission-based access.',
      'Developed Solidity contracts for token operations, escrow, access control and multisignature approvals.',
      'Integrated EVM functionality into backend services and frontend workflows.',
      'Worked on authentication, automated tests and security checks.',
      'Supported Docker, Linux and Nginx deployments and release preparation.',
    ],
  },
  {
    id: 'bible-quotes',
    name: 'Bible Quotes',
    type: 'Independent project · Mobile',
    title: 'A daily verse, in English or Serbian.',
    summary: 'A small React Native app built with Expo. It keeps verses on the device and displays a daily reading in English or Serbian.',
    technologies: ['React Native', 'Expo', 'TypeScript'],
    links: [{ href: github + '/Bible-Quotes', label: 'View source' }],
  },
  {
    id: 'g-stake',
    name: 'G Stake',
    type: 'Web3 · DeFi staking',
    title: 'An ERC-20 staking pool, from contracts to dashboard.',
    summary: 'A staking demo on Ethereum Sepolia. I built the Solidity contracts and a React dashboard where users can get test tokens, stake them, withdraw deposits and claim rewards through a browser wallet.',
    technologies: ['Solidity', 'Foundry', 'React', 'TypeScript', 'wagmi', 'viem'],
    links: [
      { href: github + '/defi-staking', label: 'Contracts & tests' },
      { href: github + '/defi-staking-web', label: 'Frontend source' },
    ],
  },
  {
    id: 'crimson',
    name: 'CRIMSON',
    type: 'Linux desktop',
    title: 'A custom shell for the desktop I use every day.',
    summary: 'CRIMSON is my Arch Linux desktop shell, built with Quickshell and QML around Hyprland. It brings workspace navigation, system telemetry, media controls and desktop panels into a sidebar and compact HUD.',
    technologies: ['Arch Linux', 'Hyprland', 'Quickshell', 'QML', 'Lua', 'Python'],
    links: [{ href: github + '/CRIMSON', label: 'Configuration & source' }],
  },
  {
    id: 'angelus',
    name: 'Angelus 2.0',
    type: 'Independent project · Desktop',
    title: 'Custom object detection, with a desktop interface.',
    summary: 'I built Angelus to prepare datasets, train TensorFlow object detectors and test them with a camera. The Python app brings model selection, image labeling and training into a CustomTkinter interface.',
    technologies: ['Python', 'TensorFlow', 'CustomTkinter', 'LabelImg'],
    links: [{ href: github + '/Angelus2.0', label: 'View source' }],
  },
]

const screens = [
  { name: 'Detection window', image: angelusApplication, width: 899, height: 722, caption: 'The detection window before starting the camera.' },
  { name: 'Model setup', image: angelusModel, width: 697, height: 925, caption: 'Dataset preparation and model training in the desktop app.' },
]

function AngelusScreens() {
  const [screenIndex, setScreenIndex] = useState(0)
  const screen = screens[screenIndex]

  return (
    <figure className="screenshots">
      <div className="screen-picker" aria-label="Angelus screenshots">
        {screens.map((item, index) => (
          <button type="button" key={item.name} aria-pressed={screenIndex === index} onClick={() => setScreenIndex(index)}>{item.name}</button>
        ))}
      </div>
      <a className="screen-image" href={screen.image} target="_blank" rel="noopener noreferrer" aria-label={'Open full screenshot of ' + screen.name.toLowerCase()}>
        <img key={screen.image} src={screen.image} width={screen.width} height={screen.height} alt={'Angelus 2.0 ' + screen.name.toLowerCase()} loading="lazy" />
      </a>
      <figcaption>{screen.caption}</figcaption>
    </figure>
  )
}

function Work() {
  const [selectedProject, setSelectedProject] = useState('iqosys')
  const project = projects.find(item => item.id === selectedProject)

  return (
    <section id="work" className="work section shell" aria-labelledby="work-title">
      <div className="section-heading">
        <h2 id="work-title">Selected work<span>.</span></h2>
        <p>Commercial work &amp; things I’ve built.</p>
      </div>
      <div className="work-layout">
        <nav className="project-index" aria-label="Choose a project">
          {projects.map(item => (
            <button type="button" key={item.id} aria-pressed={item.id === selectedProject} aria-controls="project-content" onClick={event => { setSelectedProject(item.id); notifyInteraction(event, 'project-select', item.id) }}>
              <span className="project-name">{item.name}</span>
              <span className="project-type">{item.type}</span>
            </button>
          ))}
        </nav>
        <article id="project-content" className="project-content" aria-labelledby={'title-' + project.id}>
          <div className="project-body" key={project.id}>
            <p className="eyebrow">{project.type}</p>
            <h3 id={'title-' + project.id}>{project.title}</h3>
            <p className="project-summary">{project.summary}</p>
            <ul className="technologies" aria-label="Technologies used">
              {project.technologies.map(item => <li key={item}>{item}</li>)}
            </ul>
            {project.id === 'angelus' && <AngelusScreens />}
            {project.id === 'crimson' && (
              <figure className="screenshots desktop-screenshot">
                <a className="screen-image" href={crimsonDesktop} target="_blank" rel="noopener noreferrer" aria-label="Open full CRIMSON desktop screenshot">
                  <img src={crimsonDesktop} width="1915" height="1081" alt="CRIMSON desktop with a vertical workspace sidebar, clock, system telemetry and music controls" loading="lazy" />
                </a>
                <figcaption>Running on my Arch Linux workstation. Wallpaper and third-party artwork are separate from the shell configuration; credits are in the repository.</figcaption>
              </figure>
            )}
            {project.id === 'g-stake' && (
              <dl className="work-scope">
                <div><dt>Pool</dt><dd>ERC-20 deposits, withdrawals &amp; reward claims</dd></div>
                <div><dt>Dashboard</dt><dd>Wallet connection, balances &amp; transaction flows</dd></div>
                <div><dt>Network</dt><dd>Ethereum Sepolia · test tokens</dd></div>
              </dl>
            )}
            {project.id === 'iqosys' && (
              <dl className="work-scope">
                <div><dt>Application</dt><dd>Business workflows &amp; REST APIs</dd></div>
                <div><dt>Contracts</dt><dd>Solidity development &amp; EVM integration</dd></div>
                <div><dt>Delivery</dt><dd>Security, testing &amp; deployment</dd></div>
              </dl>
            )}
            <div className="project-actions">
              <div className="project-source-links">
                {project.links.map(link => <a className="text-link" key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" onClick={event => notifyInteraction(event, 'project-link', project.id, link.href)} onAuxClick={event => notifyInteraction(event, 'project-link', project.id, link.href)}>{link.label}</a>)}
              </div>
              {project.id === 'iqosys' && (
                <details className="project-details">
                  <summary>My contribution <span className="disclosure-mark" aria-hidden="true" /></summary>
                  <ul>{project.details.map(item => <li key={item}>{item}</li>)}</ul>
                  <p className="client-note">Client reference available upon request.</p>
                </details>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

function About({ onCvClick }) {
  return (
    <section id="about" className="about section shell" aria-labelledby="about-title">
      <div className="section-heading"><h2 id="about-title">Behind the work<span>.</span></h2></div>
      <figure className="introduction-video">
        <video controls playsInline preload="none" poster="/media/milos-introduction-poster.webp" width="1280" height="720" aria-label="Miloš Grebec: introduction and how I work" onPlaying={event => notifyInteraction(event, 'video-play')}>
          <source src="/media/milos-introduction.mp4" type="video/mp4" />
          <track kind="captions" src="/media/milos-introduction.en.vtt" srcLang="en" label="English" default />
          Your browser does not support embedded video. <a href="/media/milos-introduction.mp4">Download the introduction video.</a>
        </video>
        <figcaption>A short introduction to how I work, from our first conversation to delivery.</figcaption>
      </figure>
      <div className="about-layout">
        <p className="about-role">Miloš Grebec<br /><span>Freelance developer, Serbia</span></p>
        <div className="about-copy">
          <p>I’ve had a passion for computers since I was a kid — playing games, tinkering with settings and figuring out how things work.</p>          <p>I fell in love with programming in fifth grade, when we started learning Python at school. From there, I kept learning and building things on my own.</p>
          <p>I’ve made plenty of mistakes along the way and learned from them. You can find some of them on github.</p>
          <p>I’m currently pursuing a bachelor’s degree in Applied Software Engineering at the Faculty of Technical Sciences, University of Novi Sad.</p>
          <a className="text-link" href={cv} download onClick={event => onCvClick(event, 'about')}>Download my CV</a>
        </div>
      </div>
      <dl className="skills">
        <div><dt>Frontend</dt><dd>React, TypeScript, JavaScript</dd></div>
        <div><dt>Backend</dt><dd>Laravel, PHP, Node.js, MySQL, Redis</dd></div>
        <div><dt>Blockchain</dt><dd>Solidity, EVM, smart-contract testing</dd></div>
        <div><dt>Tools</dt><dd>Docker, Linux, Nginx, Git</dd></div>
        <div><dt>Also used</dt><dd>Python, TensorFlow, C, C#</dd></div>
      </dl>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="contact section shell" aria-labelledby="contact-title">
      <p className="eyebrow">Have a project in mind?</p>
      <h2 id="contact-title">Let’s talk<span>.</span></h2>
      <a className="contact-email" href={'mailto:' + email}>{email}</a>
      <div className="contact-bottom">
        <p>Available for remote, project-based work.</p>
        <div className="social-links"><a href={linkedIn}>LinkedIn</a><a href={github}>GitHub</a></div>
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
  useVisitNotification()

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header id="top" className="site-header shell">
        <a className="wordmark" href="#top">Miloš Grebec<span>.</span></a>
        <nav aria-label="Main navigation"><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
        <div className="header-actions">
          <a className="header-cv" href={cv} download onClick={event => onCvClick(event, 'header')}>CV</a>
          <ThemeToggle />
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section id="intro" className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Independent software developer</p>
            <h1 id="hero-title">Web applications<br />&amp; <span>smart contracts.</span></h1>
            <div className="hero-description">
              <p>I’m Miloš. I build with React, Laravel and Solidity, from the interface to the services.</p>
              <a className="primary-link" href="#work">Explore my work</a>
            </div>
          </div>
          <figure className="portrait">
            <img src={portrait} alt="Miloš Grebec" width="621" height="960" />
            <figcaption>Based in Serbia. Working remotely.</figcaption>
          </figure>
        </section>
        <Work />
        <About onCvClick={onCvClick} />
        <Contact />
      </main>
      <footer className="site-footer shell">
        <div className="footer-line"><span>© {new Date().getFullYear()} Miloš Grebec</span><a href="#top">Back to top</a></div>
        <details className="privacy-note">
          <summary>Visit and CV download privacy</summary>
          <p>When this page is opened, a project is selected, a project link is opened, or the introduction video starts playing, I may receive an email with the action, time, approximate city and country, referral source and referring website hostname, and browser and device categories. CV link clicks may also include visible time and sections in view. I use these notifications to understand interest in my work and how visitors find this portfolio.</p>
          <p>Cloudflare processes the connection and estimates location; Resend delivers notifications to my private inbox. The notifications do not include raw IP addresses, full referrer URLs or raw user-agent strings. This feature adds no cookies, browser storage or persistent visitor identifiers. Global Privacy Control and Do Not Track disable notifications. For privacy questions, contact <a href={'mailto:' + email}>{email}</a>.</p>
        </details>
      </footer>
    </>
  )
}
