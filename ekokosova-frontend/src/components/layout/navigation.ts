export const REPORT_NEW_PATH = '/raportimet/raporto'
export const MY_REPORTS_PATH = '/raportet-e-mia'
export const REVIEW_LINK = { to: '/shqyrtimi', label: 'Shqyrtimi' }

export const NAV_LINKS = [
  { to: '/', label: 'Ballina' },
  { to: '/rreth-nesh', label: 'Rreth nesh' },
  { to: '/si-funksionon', label: 'Si funksionon' },
  { to: '/raportimet', label: 'Raportimet' },
  { to: MY_REPORTS_PATH, label: 'Raportet e mia' },
  { to: '/kontakto', label: 'Kontakto' },
] as const
