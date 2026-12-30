# BookNest backend

Needs Java 21, Maven, and MySQL (or use H2, which needs no database install).

## Run
1. Back up your React project, then copy the files in `frontend/` over the same paths.
2. Start the API from `backend/`:
   - MySQL: set DB_USER and DB_PASSWORD, then `mvn spring-boot:run`
   - No MySQL: `mvn spring-boot:run -Dspring-boot.run.profiles=h2`
3. In the React project: `npm run dev`

Demo accounts (password demo123): student@, librarian@, admin@booknest.test

## API (all under /api; send `Authorization: Bearer <token>`)
| Request | Who |
|---|---|
| POST /auth/login, POST /auth/register | anyone |
| GET /state (data filtered by role) | anyone |
| PUT /me, PUT and DELETE /wishlist/{id}, PUT /cart/{id}, DELETE /cart | signed in |
| POST /loans | student |
| PUT /loans/{id}, POST /books, PUT and DELETE /books/{id}, PUT /books/rename | librarian, admin |
| POST /users, PUT /users/{id}/active, PUT /settings | admin |

## Before real use
Set JWT_SECRET and SEED_DEMO=false, create your first admin (register, then change the role in the database),
serve over HTTPS, add login rate limiting, and replace ddl-auto=update with database migrations.
The proxy in vite.config.js only works with `npm run dev`; in production, route /api to the backend.
