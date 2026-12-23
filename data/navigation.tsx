import type { NavItem } from '@/components/layout/FloatingNav'

/**
 * The nav jumps to the home page's sections, from every page (owner,
 * 2026-11-08); the detail pages (/projects, /stack, /about) are reached from
 * their sections.
 */
const SECTIONS = [
  { name: 'About', id: 'about' },
  { name: 'Projects', id: 'projects' },
  { name: 'Experience', id: 'experience' },
]

/** Contact opens the form over the page it is on (components/contact). */
const CONTACT: NavItem = { name: 'Contact', contact: true }

/** On the home page: scroll to the section. */
export const navItems: NavItem[] = [...SECTIONS.map(({ name, id }) => ({ name, link: id })), CONTACT]

/** On the other pages: go home, then scroll to the section. */
export const subpageNavItems: NavItem[] = [
  ...SECTIONS.map(({ name, id }) => ({ name, href: '/', home: id })),
  CONTACT,
]
