const ICONS_PATH = `${import.meta.env.BASE_URL}icons/`;

export const SITE = {
  name: 'Mini-shop',
  copyright: '©',
  year: 2026,
  github: {
    label: 'VasilyeuUV',
    url: 'https://github.com/VasilyeuUV/rs-react-2027',
    icon: `${ICONS_PATH}github.svg`,
  },
  task: {
    label: 'Tech Spec',
    url: 'https://github.com/rolling-scopes-school/tasks/blob/master/react/modules/tasks/task-3-state-management.md',
    icon: `${ICONS_PATH}rs-school.svg`,
  },
} as const;
