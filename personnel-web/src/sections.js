import { BadgeIcon, CalendarIcon, ImageIcon, NewsIcon, PenIcon, ShieldIcon, ShirtIcon, TagIcon, UsersIcon } from './components/Icons'
import NewsPage from './pages/news/NewsPage'
import CategoriesPage from './pages/categories/CategoriesPage'
import MatchesPage from './pages/matches/MatchesPage'
import TeamsPage from './pages/teams/TeamsPage'
import WritersPage from './pages/writers/WritersPage'
import AlbumsPage from './pages/albums/AlbumsPage'
import UsersPage from './pages/UsersPage'
import StaffPage from './pages/staff/StaffPage'
import GroupsPage from './pages/groups/GroupsPage'

// Screens of the panel in sidebar order. `key` is also the translation key under "sections",
// `Page` handles everything under `path`.
const sections = [
  { key: 'news', path: '/news', permission: 'NEWS_READ', Icon: NewsIcon, Page: NewsPage },
  { key: 'writers', path: '/writers', permission: 'WRITERS_READ', Icon: PenIcon, Page: WritersPage },
  { key: 'albums', path: '/albums', permission: 'ALBUMS_READ', Icon: ImageIcon, Page: AlbumsPage },
  { key: 'categories', path: '/categories', permission: 'CATEGORIES_READ', Icon: TagIcon, Page: CategoriesPage },
  { key: 'matches', path: '/matches', permission: 'MATCHES_READ', Icon: CalendarIcon, Page: MatchesPage },
  { key: 'teams', path: '/teams', permission: 'TEAMS_READ', Icon: ShirtIcon, Page: TeamsPage },
  { key: 'users', path: '/users', permission: 'USERS_READ', Icon: UsersIcon, Page: UsersPage },
  { key: 'staff', path: '/staff', permission: 'STAFF_READ', Icon: BadgeIcon, Page: StaffPage },
  { key: 'groups', path: '/groups', permission: 'GROUPS_READ', Icon: ShieldIcon, Page: GroupsPage },
]

export function sectionsOf(user) {
  return sections.filter((s) => user.permissions.includes(s.permission))
}
