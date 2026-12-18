import NewsPage from './pages/news/NewsPage'
import CategoriesPage from './pages/categories/CategoriesPage'
import MatchesPage from './pages/matches/MatchesPage'
import TeamsPage from './pages/teams/TeamsPage'
import WritersPage from './pages/writers/WritersPage'
import AlbumsPage from './pages/albums/AlbumsPage'
import UsersPage from './pages/UsersPage'
import StaffPage from './pages/staff/StaffPage'
import GroupsPage from './pages/groups/GroupsPage'

// Screens of the panel. `key` is also the translation key under "sections", `group` is the
// heading in the sidebar and `Page` handles everything under `path`.
const sections = [
  { key: 'news', path: '/news', permission: 'NEWS_READ', group: 'content', Page: NewsPage },
  { key: 'writers', path: '/writers', permission: 'WRITERS_READ', group: 'content', Page: WritersPage },
  { key: 'albums', path: '/albums', permission: 'ALBUMS_READ', group: 'content', Page: AlbumsPage },
  { key: 'categories', path: '/categories', permission: 'CATEGORIES_READ', group: 'content', Page: CategoriesPage },
  { key: 'matches', path: '/matches', permission: 'MATCHES_READ', group: 'content', Page: MatchesPage },
  { key: 'teams', path: '/teams', permission: 'TEAMS_READ', group: 'content', Page: TeamsPage },
  { key: 'users', path: '/users', permission: 'USERS_READ', group: 'administration', Page: UsersPage },
  { key: 'staff', path: '/staff', permission: 'STAFF_READ', group: 'administration', Page: StaffPage },
  { key: 'groups', path: '/groups', permission: 'GROUPS_READ', group: 'administration', Page: GroupsPage },
]

const GROUPS = ['content', 'administration']

export function sectionsOf(user) {
  return sections.filter((s) => user.permissions.includes(s.permission))
}

// the sections a user may open, split under the sidebar headings (empty headings are left out)
export function sectionGroups(allowed) {
  return GROUPS.map((key) => ({ key, items: allowed.filter((s) => s.group === key) })).filter((g) => g.items.length > 0)
}
