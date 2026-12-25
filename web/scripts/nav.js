const body = document.querySelector('body')
const nav = document.querySelector('.nav-mobile')
const navToggle = document.querySelector('.nav-toggle')
let isNavOpen = false

const setNavOpen = open => {
  isNavOpen = open
  navToggle.classList.toggle('active', open)
  nav.classList.toggle('active', open)
  nav.inert = !open
  nav.setAttribute('aria-hidden', open ? 'false' : 'true')
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false')
  body.classList.toggle('scroll-lock', open)
}

const open = () => {
  setNavOpen(true)
  navToggle.focus()
}

const close = () => {
  const focusWasInNav = nav.contains(document.activeElement)
  setNavOpen(false)
  if (focusWasInNav) {
    navToggle.focus()
  }
}

const toggleNav = () => {
  if (!isNavOpen) {
    open()
  } else {
    close()
  }
}

const escClose = e => {
  if (e.key === 'Escape' && isNavOpen) {
    close()
    navToggle.focus()
  }
}

navToggle.addEventListener('click', toggleNav)
document.addEventListener('keydown', escClose)
