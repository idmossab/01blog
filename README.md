# 01Blog

Full-stack blogging platform built with **Spring Boot** (backend) and **Angular** (frontend).

## Tech Stack
- Backend: Java 17, Spring Boot 4, Spring Security (JWT), Spring Data JPA, PostgreSQL
- Frontend: Angular 21, TypeScript, Bootstrap 5, Bootstrap Icons
- Build tools: Maven Wrapper, npm

## Features
- JWT authentication (register/login)
- Create, edit, delete blog posts
- Upload post media (up to 5 images/videos per post)
- Profile pictures
- Like/unlike posts and comments
- Follow/unfollow users
- Report posts/users
- Notifications with read/unread support
- Admin dashboard for moderation

## Project Structure
- `src/main/java/...` Spring Boot backend (controllers, services, entities, security)
- `src/main/resources/application.properties` backend config
- `frontend/` Angular app
- `uploads/` uploaded media files, created at runtime and served at `/uploads/**`
- `Makefile` convenience commands for DB + backend

## Prerequisites
- Java 17+
- Node.js + npm (project uses `npm@10.8.2`)
- PostgreSQL 15+ (or Docker for the provided DB command)

## Configuration
The backend config is in `src/main/resources/application.properties`. Set these values before running:

| Setting | Example |
|---------|---------|
| Database URL | `jdbc:postgresql://localhost:5432/blogdb` |
| Database user | `your_db_user` |
| Database password | `your_db_password` |
| JWT secret | a random string of at least 32 characters |

Use your own values and never commit real passwords or secrets.

## Run Locally

### 1. Start the database
Option A: Docker via Makefile
```bash
make db
```

Option B: use your own PostgreSQL instance and match `application.properties`.

### 2. Start the backend
```bash
./mvnw spring-boot:run
```
Backend runs on `http://localhost:8080`.

### 3. Start the frontend
```bash
cd frontend
npm install
npm start
```
Frontend runs on `http://localhost:4200`.

## Build Commands

Backend:
```bash
./mvnw clean package
```

Frontend:
```bash
cd frontend
npm run build
```

## API Overview
Base URL: `http://localhost:8080`

### Public endpoints
- `POST /users/register`
- `POST /users/login`
- `GET /media/by-blog/{blogId}`
- `GET /media/first/{blogId}`
- `GET /uploads/**`

### Authenticated endpoints
- Users: `/users`, `/api/users/me`
- Blogs: `/blogs`, `/blogs/with-media`, `/api/blogs/feed`, `/api/blogs/me`
- Comments: `/comments/**`
- Likes: `/likes/**`
- Follows: `/api/follows/**`
- Reports: `/api/reports`
- Notifications: `/api/notifications/**`

### Admin only
- `/api/admin/dashboard/**`

## Auth Notes
- The frontend sends the JWT in the `Authorization: Bearer <token>` header.
- Most endpoints require authentication unless explicitly allowed in `SecurityConfig`.
- CORS allows `http://localhost:4200`.

## Useful Makefile Commands
- `make db`: start the Postgres container (`01blogdb`)
- `make start_db`: start the existing DB container
- `make run`: run the backend
- `make clean`: clean the backend build