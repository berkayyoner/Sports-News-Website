# Sports News Website

A Beşiktaş fan news site built as a lecture project for the Information Technologies track within the Computer Engineering department at Yıldız Technical University, 2026.

<img width="2542" height="1268" alt="image" src="https://github.com/user-attachments/assets/e7970adb-220a-4982-b663-bf2cb0cdd91e" />

The site has two web applications backed by a single API:

* **user-web:** public site where visitors read news and signed-in users comment and manage a profile.
* **personnel-web:** admin panel for staff, with per-action permissions (read, add, edit, delete).
* **api:** Spring Boot REST API with JWT authentication.

The interface is available in Turkish (default) and English, with a light and a dark theme.

## Technologies

* **Front-end:** React, React Router, Redux Toolkit, Axios
* **Back-end:** Java 21, Spring Boot, Spring Data JPA, Maven
* **Database:** H2 for local development, Oracle for production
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

Run the API with the `local` profile (in-memory H2, no setup needed):

```
cd api
./mvnw spring-boot:run
```

The API listens on `http://localhost:8080`. A quick check:

```
curl http://localhost:8080/api/health
curl "http://localhost:8080/api/news?lang=en"
```

On every local start the in-memory database is filled with a few sample news, four categories, a handful of matches around today and two staff accounts:

| Account | Password | Can do |
|---------|----------|--------|
| `admin@sadecebesiktas.local` | `admin1903` | everything (super user) |
| `editor@sadecebesiktas.local` | `editor1903` | manage news, read categories |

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

The public site opens on `http://localhost:3000`, the staff panel on `http://localhost:3001` and the API on `http://localhost:8080`. The first Oracle start takes a minute; the API waits until the database is healthy. The super user is `admin@sadecebesiktas.local` / `admin1903` unless `SUPER_USER_EMAIL` and `SUPER_USER_PASSWORD` are set.

The compose file has defaults for the database password, `JWT_SECRET` and the super user so it runs as is on one machine. Put your own values in a `.env` file next to it before running it anywhere else. Hibernate creates the tables on the first start (`DDL_AUTO=update`); set `DDL_AUTO=validate` once the schema is in place.

## Postman

Import `postman/sports-news.postman_collection.json`. Run "Auth / Login as staff" first (and "Register" + "Login" for the user requests); tokens and the ids of created records are kept in collection variables, so the folders can be run from top to bottom. `baseUrl` defaults to `http://localhost:8080`.

## Environments

The API reads its settings from `application-local.yml` and `application-production.yml`. Pick one with `SPRING_PROFILES_ACTIVE`. Secrets such as the JWT key and the database password come from environment variables in production.

Redis and Elasticsearch are off in the `local` profile, so nothing else has to run on your machine. In production the API expects `REDIS_HOST` (and `REDIS_PORT`) for the pinned and latest news cache and `ELASTICSEARCH_URL` for search. If Elasticsearch is unreachable, search falls back to the database.

The staff panel has no sign-up. In production the first account is created on startup from `SUPER_USER_EMAIL` and `SUPER_USER_PASSWORD`, as long as there is no super user yet.

Profile photos are stored as files: in `api/uploads` when running locally (ignored by git) and in `UPLOAD_DIR` in production. Photos can be JPEG, PNG or WebP, up to 2 MB.

## Status

All planned phases are done:

* API skeleton, user registration, login and JWT authentication.
* Profiles: description, profile photo upload and social links (one per platform).
* News API: categories and news with Turkish and English texts, drafts and publishing, soft delete, paging, up to three pinned news, latest news, sorting, and search that ignores case and Turkish accents ("besiktas" finds "BEŞİKTAŞ"). Staff endpoints live under `/api/manage`.
* Comments API: anyone can read the comments of a news item (`/api/news/{id}/comments`), signed-in users write comments and delete their own.
* Match calendar API: teams (name and logo address) and matches (home and away team, kickoff in Turkey time, league or cup, stadium). `/api/matches?month=2026-12` lists a month, `/api/matches/next` gives the match being played or the closest one ahead.
* `user-web`: navigation bar (search box, login, theme and language), light/dark theme, Turkish and English texts, login and sign-up pages, profile page and an edit profile page. The user menu shows the profile photo with "Profile" and "Log out".
* `user-web` news pages: homepage with a pinned news slider, the next match and a month calendar (match days in red, hover a day to see its matches), category filter and the latest 20 news, news detail page with comments, and a paged search page that also lists all news. News without a photo show the logo instead.
* `user-web` footer with About, Privacy Policy and Terms of Use pages. Their texts are in `user-web/src/content/*.json`.
* Staff API: permission groups with separate read, add, edit and delete permissions, staff accounts, and user accounts (search, VIP role, delete). Permissions are read from the database on every request, so changes apply right away. Staff can only hand out permissions they have themselves.
* `personnel-web`: staff login, navigation bar, a sidebar that opens and closes and lists only the sections the account may read, light/dark theme, Turkish and English texts.
* `personnel-web` management screens: news (status filter, Turkish and English texts, pinning and ordering up to three news), categories, match calendar (upcoming and played matches), teams, user accounts (search, VIP role, delete), staff accounts and permission groups. Buttons follow the permissions of the account, and deleting always asks for confirmation first.
* Docker Compose for the whole site and a Postman collection of every endpoint.
