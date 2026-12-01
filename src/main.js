import './style.css'

/* ---------------------------------------------------------------------------
   Sticky Header
--------------------------------------------------------------------------- */
const header = document.getElementById('header')
const onScroll = () => {
  if (window.scrollY > 40) header.classList.add('is-stuck')
  else header.classList.remove('is-stuck')
}
onScroll()
window.addEventListener('scroll', onScroll, { passive: true })

/* ---------------------------------------------------------------------------
   Mobile Navigation
--------------------------------------------------------------------------- */
const nav = document.getElementById('nav')
const navToggle = document.getElementById('navToggle')

if (navToggle && nav) {
  const closeNav = () => {
    nav.classList.remove('is-open')
    navToggle.setAttribute('aria-expanded', 'false')
    navToggle.setAttribute('aria-label', 'Menü öffnen')
    document.body.style.overflow = ''
  }

  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open')
    navToggle.setAttribute('aria-expanded', String(open))
    navToggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen')
    document.body.style.overflow = open ? 'hidden' : ''
  })

  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav))

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav()
  })
}

/* ---------------------------------------------------------------------------
   Öffnungszeiten (Europe/Vienna)
   0 = Sonntag … 6 = Samstag
--------------------------------------------------------------------------- */
const HOURS = {
  1: [9 * 60, 19 * 60],
  2: [9 * 60, 19 * 60],
  3: [9 * 60, 19 * 60],
  4: [9 * 60, 19 * 60],
  5: [9 * 60, 19 * 60],
  6: [8 * 60 + 30, 18 * 60],
}

const DAY_NAMES = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
const DAY_LABELS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

const viennaNow = () => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Vienna',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())

  const get = (type) => parts.find((p) => p.type === type)?.value
  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

  const weekday = weekdayMap[get('weekday')] ?? new Date().getDay()
  const hour = Number(get('hour')) % 24
  const minute = Number(get('minute'))

  return { weekday, minutes: hour * 60 + minute }
}

const formatTime = (mins) => {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const initHours = () => {
  const { weekday, minutes } = viennaNow()
  const today = HOURS[weekday]

  const isOpen = Boolean(today) && minutes >= today[0] && minutes < today[1]

  // Statuszeile im Öffnungszeiten-Block
  const status = document.getElementById('hoursStatus')
  if (status) {
    const dot = status.querySelector('.status-dot')
    const text = status.querySelector('.status-text')
    status.classList.add(isOpen ? 'is-open' : 'is-closed')

    if (today) {
      if (isOpen) {
        text.textContent = `Jetzt geöffnet – bis ${formatTime(today[1])} Uhr`
      } else if (minutes < today[0]) {
        text.textContent = `Heute geschlossen – wir öffnen um ${formatTime(today[0])} Uhr`
      } else {
        text.textContent = `Heute geschlossen – ${DAY_NAMES[weekday]} ab ${formatTime(today[0])} Uhr`
      }
    } else {
      text.textContent = 'Heute Ruhetag – wir sind Montag ab 09:00 Uhr wieder da'
    }
    if (dot) dot.setAttribute('aria-hidden', 'true')
  }

  // Kurzinfo im Hero
  const heroStatus = document.getElementById('heroStatus')
  if (heroStatus) {
    if (today) {
      heroStatus.textContent = isOpen
        ? `Geöffnet bis ${formatTime(today[1])}`
        : `${DAY_LABELS[weekday]} ${formatTime(today[0])} – ${formatTime(today[1])}`
    } else {
      heroStatus.textContent = 'Ruhetag'
    }
  }

  // Heutigen Tag in der Tabelle markieren
  const rows = document.querySelectorAll('.hours-row')
  if (rows.length === 7) {
    // Reihenfolge der Tabelle: Montag (1) … Sonntag (0)
    const index = weekday === 0 ? 6 : weekday - 1
    rows[index]?.classList.add('is-today')
  }
}

initHours()

/* ---------------------------------------------------------------------------
   Scroll-Reveal
--------------------------------------------------------------------------- */
const revealItems = document.querySelectorAll('.reveal')

if ('IntersectionObserver' in window && revealItems.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        // leichte Staffelung innerhalb eines Blocks
        const siblings = Array.from(entry.target.parentElement?.children || [])
        const position = siblings.indexOf(entry.target)
        entry.target.style.transitionDelay = `${Math.min(position, 5) * 70}ms`
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
  )

  revealItems.forEach((item) => observer.observe(item))
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'))
}

/* ---------------------------------------------------------------------------
   Jahr im Footer
--------------------------------------------------------------------------- */
const year = document.getElementById('year')
if (year) year.textContent = String(new Date().getFullYear())
