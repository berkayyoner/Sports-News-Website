# Sports News

A sports team news site built as a lecture project for the Information Technologies track within the Computer Engineering department at Yıldız Technical University, 2026.

<img width="2542" height="1268" alt="image" src="https://github.com/user-attachments/assets/e7970adb-220a-4982-b663-bf2cb0cdd91e" />

The site has two web applications backed by a single API:

* **user-web:** public site where visitors read news and signed-in users comment and manage a profile.
* **personnel-web:** admin panel for staff, with per-action permissions (read, add, edit, delete).
* **api:** Spring Boot REST API with JWT authentication.

Besides news the public site has pages for events (the match calendar), a photo gallery with albums, columnists and their columns, an about page and a contact page.

The interface is available in Turkish (default) and English, with a light and a dark theme.

## Technologies

* **Front-end:** React, React Router, Redux Toolkit, Axios
* **Back-end:** Java 21, Spring Boot, Spring Data JPA, Maven
* **Database:** H2 (file) for local development, Oracle for production, schema managed with Flyway
* **Authentication:** JWT bearer tokens (Spring Security)
* **Caching:** Redis (production only)
* **News search:** Elasticsearch (production only), a database query everywhere else
* **Containers:** Docker Compose
* **API testing:** Postman

## Project layout

```
api/              Spring Boot API
user-web/         Public React app
personnel-web/    Staff React app
postman/          Postman collection of every endpoint
docker-compose.yml
```

## Getting started

Requirements: JDK 21, Node.js 20+, Docker (optional).

Run the API with the `local` profile (H2 database in `api/data`, no setup needed):

```
cd api
./mvnw spring-boot:run
```

The API listens on `http://localhost:8080`. A quick check:

```
curl http://localhost:8080/api/health
curl "http://localhost:8080/api/news?lang=en"
```

The first start creates the tables and the default categories (see "Database migrations") and two staff accounts. The database is a file, so whatever is entered in the staff panel is still there after a restart. Delete `api/data` to start from scratch.

| Account | Password | Can do |
|---------|----------|--------|
| `admin@sportsnews.local` | `admin1234` | everything (super user) |
| `editor@sportsnews.local` | `editor1234` | manage news, read categories |

These accounts exist only in the `local` profile.

Run the public site (keep the API running):

```
cd user-web
npm install
npm run dev
```

It opens on `http://localhost:3000`. The API address comes from `VITE_API_URL` (see `user-web/.env.example`) and defaults to `http://localhost:8080`. `npm run build` writes a production build to `user-web/dist`.

The staff panel starts the same way inside `personnel-web` and opens on `http://localhost:3001`. Log in with one of the staff accounts above.

## Docker Compose

`docker-compose.yml` starts everything with the `production` profile: Oracle (`gvenzl/oracle-free`), Redis, Elasticsearch, the API and both web apps.

```
docker compose up --build
```

The public site opens on `http://localhost:3000`, the staff panel on `http://localhost:3001` and the API on `http://localhost:8080`. The first Oracle start takes a minute; the API waits until the database is healthy. The super user is `admin@sportsnews.local` / `admin1234` unless `SUPER_USER_EMAIL` and `SUPER_USER_PASSWORD` are set.

The compose file has defaults for the database password, `JWT_SECRET` and the super user so it runs as is on one machine. Put your own values in a `.env` file next to it before running it anywhere else. The tables are created by the Flyway migrations on the first start. The compose project is called `sports-news`, so its volumes (`sports-news_oracle-data`, `sports-news_uploads`, ...) are separate from any earlier compose project in the same folder. `docker compose down -v` removes them together with all entered data.

## Postman

Import `postman/sports-news.postman_collection.json`. Run "Auth / Login as staff" first (and "Register" + "Login" for the user requests); tokens and the ids of created records are kept in collection variables, so the folders can be run from top to bottom. `baseUrl` defaults to `http://localhost:8080`.

## Environments

The API reads its settings from `application-local.yml` and `application-production.yml`. Pick one with `SPRING_PROFILES_ACTIVE`. Secrets such as the JWT key and the database password come from environment variables in production.

Redis and Elasticsearch are off in the `local` profile, so nothing else has to run on your machine. In production the API expects `REDIS_HOST` (and `REDIS_PORT`) for the pinned and latest news cache and `ELASTICSEARCH_URL` for search. If Elasticsearch is unreachable, search falls back to the database.

The staff panel has no sign-up. In production the first account is created on startup from `SUPER_USER_EMAIL` and `SUPER_USER_PASSWORD`, as long as there is no super user yet.

Profile photos are stored as files: in `api/uploads` when running locally (ignored by git) and in `UPLOAD_DIR` in production. Photos can be JPEG, PNG or WebP, up to 2 MB. Pictures uploaded from the staff panel (news, writers, teams, albums) go to `images` in the same folder and can be up to 6 MB.

## Database migrations

The schema belongs to Flyway, Hibernate only validates it (`ddl-auto: validate`). The scripts are in `api/src/main/resources/db/migration`:

* `h2/V1__create_tables.sql` and `oracle/V1__create_tables.sql`: the tables, one script per database. Flyway picks the folder from the database it connects to (`db/migration/{vendor}`).
* `common/V2__default_categories.sql`: the categories every installation starts with, with Turkish and English names: Oluşum / Association, Etkinlikler / Events, Futbol / Football, Basketbol / Basketball, Voleybol / Volleyball and Diğer Branşlar / Other Sports.

A change to an entity needs a new script in both vendor folders. The next version number is `V3`. Never edit a script that has been applied. In production the Hibernate dialect is pinned to Oracle 19 (`number(1)` booleans) so the same scripts work on 19c, 21c and 23ai.

## Status

All planned phases are done, and the project has since been extended with:

* API skeleton, user registration, login and JWT authentication.
* Profiles: description, profile photo upload and social links (one per platform).
* News API: categories and news with Turkish and English texts, drafts and publishing, soft delete, paging, up to three pinned news, latest news, sorting, and search that ignores case and Turkish accents ("sampiyon" finds "ŞAMPİYON"). Staff endpoints live under `/api/manage`.
* Comments API: anyone can read the comments of a news item (`/api/news/{id}/comments`), signed-in users write comments and delete their own.
* Match calendar API: teams (name and logo address) and matches (home and away team, kickoff in Turkey time, league or cup, stadium). `/api/matches?month=2026-12` lists a month, `/api/matches/next` gives the match being played or the closest one ahead.
* `user-web`: navigation bar (search box, login, theme and language), light/dark theme, Turkish and English texts, login and sign-up pages, profile page and an edit profile page. The user menu shows the profile photo with "Profile" and "Log out".
* `user-web` news pages: homepage with a pinned news slider, the next match and a month calendar (match days in red, hover a day to see its matches), category filter and the latest 20 news, news detail page with comments, and a paged search page that also lists all news. News without a photo show the logo instead.
* `user-web` footer with About, Privacy Policy and Terms of Use pages. Their texts are in `user-web/src/content/*.json`.
* Staff API: permission groups with separate read, add, edit and delete permissions, staff accounts, and user accounts (search, VIP role, delete). Permissions are read from the database on every request, so changes apply right away. Staff can only hand out permissions they have themselves.
* `personnel-web`: staff login, navigation bar, a sidebar that opens and closes and lists only the sections the account may read, light/dark theme, Turkish and English texts.
* `personnel-web` management screens: news (status filter, Turkish and English texts, pinning and ordering up to three news), categories, match calendar (upcoming and played matches), teams, user accounts (search, VIP role, delete), staff accounts and permission groups. Buttons follow the permissions of the account, and deleting always asks for confirmation first.
* Docker Compose for the whole site and a Postman collection of every endpoint.
* Page links under the top bar: News, Events, Gallery, Writers, About and Contact.
* Events page: every match of a month, day by day, with team logos, league and stadium.
* Gallery: albums with a category and ordered pictures, a category filter and a picture viewer. Staff manage albums from the panel.
* Writers: columnists with a photo and a short bio. A news item can belong to a writer and shows up on the writer's page.
* Picture upload in the staff panel for news, writers, teams and albums. News can also be given an earlier publish date.
* Flyway migrations with the default categories (see above).

## Authorization

This section describes how the API decides who may do what. The code is in `api/src/main/java/com/sportsnews/api/auth` and `.../staff`.

### Accounts and roles

Everyone is a row in the `users` table with one of three roles:

| Role | Who | Where they sign in |
|------|-----|--------------------|
| `USER` | Visitors who signed up on the public site | `user-web` |
| `VIP` | A user promoted by staff (the role is only a marker for now, it grants no extra endpoints) | `user-web` |
| `PERSONNEL` | Staff, accounts are created only by other staff | `personnel-web` |

Visitors who are not signed in have no account. They can read the public endpoints below and nothing else. There is no staff sign-up: `POST /api/auth/register` always creates a `USER`. The first staff account, a super user, is created on startup from `SUPER_USER_EMAIL` and `SUPER_USER_PASSWORD` as long as no super user exists. Every other staff account is created from the "Staff accounts" screen. The panel refuses to sign in an account whose role is not `PERSONNEL`.

Deleting an account is a soft delete: the row stays, `deleted` is set, the e-mail address gets a `~id` suffix so it can be registered again, and the account loses its groups.

### Authentication

1. `POST /api/auth/login` checks the e-mail and the BCrypt hash of the password and answers with a JWT.
2. The token is signed with HS256 using `app.jwt.secret` (`JWT_SECRET` in production). It carries only the user id (`sub`), `iat`, `exp` and the role; the lifetime is `app.jwt.hours` (24 hours locally, 12 in production).
3. The front-ends keep the token in `localStorage` and send it as `Authorization: Bearer <token>`.
4. Spring Security's resource server validates the signature and expiry. There are no sessions and no cookies, so CSRF protection is switched off.
5. A wrong e-mail and a wrong password give the same `401 INVALID_CREDENTIALS`, so the API does not reveal which e-mail addresses exist. An expired or invalid token gives `401`. The public site then drops the token and repeats the request as a visitor.

### Authorities are read from the database

The token is only proof of identity. After the signature check, `AccountAuthentication` loads the user by the id in the token and builds the authorities for that request:

* `ROLE_USER`, `ROLE_VIP` or `ROLE_PERSONNEL` from the current role, and
* one authority per permission, for example `NEWS_EDIT`.

Because of this, taking a permission away, moving someone to another group or closing an account is effective on the very next request, without waiting for the token to expire. A token of a deleted account is rejected with `401`. The price is one small query per authenticated request.

### Permissions and groups

A permission is `AREA_ACTION`. The actions are `READ`, `ADD`, `EDIT` and `DELETE`. The areas are:

| Area | Controls |
|------|----------|
| `NEWS` | news, pinning, pending drafts |
| `WRITERS` | columnists |
| `ALBUMS` | gallery albums |
| `CATEGORIES` | news categories |
| `MATCHES` | match calendar |
| `TEAMS` | teams and their logos |
| `USERS` | user accounts: `READ`, `EDIT` (role) and `DELETE`, there is no `ADD` because people sign up themselves |
| `STAFF` | staff accounts |
| `GROUPS` | permission groups |

Permissions are never given to an account directly. They live in permission groups (`permission_groups` and `permission_group_items`), and a staff account has any number of groups. Its permissions are the union of the groups. Group names are unique and a group that still has members cannot be deleted (`GROUP_IN_USE`).

A super user (`super_user = true`) has every permission without belonging to any group. New permissions are therefore available to the super user as soon as they exist. The flag can only be set by the startup seed, not through the API.

### Where the checks happen

1. **Request filter** (`SecurityConfig`). Public `GET` requests for news, categories, matches, albums, writers, single profiles and uploaded files, plus `health`, `register`, `login` and `/error`, are open. Everything else needs a valid token.
2. **Method security** (`@PreAuthorize`). Every staff endpoint under `/api/manage` has `hasAuthority('AREA_ACTION')`, for example `PUT /api/manage/news/{id}` needs `NEWS_EDIT`. A signed-in `USER` has no permission authorities, so every `/api/manage` endpoint answers `403` for them. Two endpoints accept more than one permission because several screens use them: the picture upload (`NEWS_ADD`, `NEWS_EDIT`, `WRITERS_ADD`, `WRITERS_EDIT`, `TEAMS_ADD`, `TEAMS_EDIT`, `ALBUMS_ADD`, `ALBUMS_EDIT`) and the writer list for the news form (`WRITERS_READ`, `NEWS_ADD`, `NEWS_EDIT`).
3. **Rules inside services** for what an annotation cannot express:
   * *Only hand out what you have.* Creating or editing a group, and putting a group on a staff account, is allowed only if the acting staff member owns every permission involved (`StaffService.requireOwn`, `403 NOT_YOUR_PERMISSION`). Without this rule anyone who may edit groups could give themselves everything. The same check applies to editing or deleting a group or an account: you cannot change something that holds permissions you lack.
   * *Super users are protected.* Only a super user can edit or delete a super user account (`403 SUPER_USER`).
   * *No self-delete.* A staff member cannot delete their own account (`CANNOT_DELETE_SELF`).
   * *Own data only.* A user edits only their own profile (`PUT /api/profiles/me`, the id comes from the token, never from the request) and deletes only their own comments (`403 NOT_YOUR_COMMENT`). Comments need a signed-in user of any role.
   * *User accounts.* Staff can only set the roles `USER` and `VIP` (`INVALID_ROLE`), so a user can never be promoted to staff through the user screen.

### What the front-ends do

`personnel-web` asks `GET /api/manage/me` after login and receives the permission list. The sidebar shows only the sections whose `READ` permission the account has, and buttons for adding, editing and deleting are hidden or disabled when the matching permission is missing. This is for convenience only. The API repeats every check, so a hidden button cannot be replaced by a hand-made request.

### Errors

| Status | Meaning |
|--------|---------|
| `401` | No token, an invalid or expired token, a deleted account or a failed login |
| `403` | Signed in but the permission or ownership rule failed |
| `404` | The record does not exist or was soft-deleted |
| `409` | The change would break a rule, for example `GROUP_IN_USE` or `CATEGORY_IN_USE` |

Error bodies contain a short code in `message` (`{"status":403,"message":"NOT_YOUR_PERMISSION", ...}`). A plain permission failure from `@PreAuthorize` has the code `FORBIDDEN`; a request with a missing or invalid token is answered by Spring Security itself, with a `WWW-Authenticate` header and an empty body. The front-ends translate the code, so the API never returns user-facing text.

### Adding a new permission area

1. Add the four values to the `Permission` enum, for example `VENUES_READ`, `VENUES_ADD`, `VENUES_EDIT`, `VENUES_DELETE`.
2. Put `@PreAuthorize("hasAuthority('VENUES_...')")` on the controller methods.
3. Write a Flyway script in both vendor folders. The `permission` column has a check constraint listing the allowed values, so it has to be recreated with the new ones.
4. Add the area to `AREAS` in `personnel-web/src/permissions.js`, its name to the `permissions.areas` texts, and a section to `personnel-web/src/sections.js`.
