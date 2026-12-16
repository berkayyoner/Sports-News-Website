import { BadgeIcon, NewsIcon, ShieldIcon, TagIcon, UsersIcon } from './components/Icons'

// Screens of the panel in sidebar order. `key` is also the translation key under "sections".
const sections = [
  { key: 'news', path: '/news', permission: 'NEWS_READ', Icon: NewsIcon },
  { key: 'categories', path: '/categories', permission: 'CATEGORIES_READ', Icon: TagIcon },
  { key: 'users', path: '/users', permission: 'USERS_READ', Icon: UsersIcon },
  { key: 'staff', path: '/staff', permission: 'STAFF_READ', Icon: BadgeIcon },
  { key: 'groups', path: '/groups', permission: 'GROUPS_READ', Icon: ShieldIcon },
]

export function sectionsOf(user) {
  return sections.filter((s) => user.permissions.includes(s.permission))
}
