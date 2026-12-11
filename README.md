# Sports News Website

A Beşiktaş fan news site built as a lecture project for the Information Technologies track within the Computer Engineering department at Yıldız Technical University, 2026.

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
* **Containers:** Docker Compose
* **API testing:** Postman

## Project layout

```
api/              Spring Boot API
user-web/         Public React app
personnel-web/    Staff React app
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
```

The front-end apps are added in the next steps of the project and will be started with `npm install` and `npm run dev` inside their folders.

## Environments

The API reads its settings from `application-local.yml` and `application-production.yml`. Pick one with `SPRING_PROFILES_ACTIVE`. Secrets such as the JWT key and the database password come from environment variables in production.

## Status

Work is done in small phases. The API skeleton is in place; authentication, news, the profile pages and the staff panel follow.
