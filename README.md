# Announcements Board — RESTful API

RESTful API for an announcements board. Built on the boilerplate from HW2, extended with a clean 3-layer architecture, celebrate validation, and Swagger documentation.

## Stack

| Tool | Purpose |
|---|---|
| **Express 5** | HTTP framework (async errors propagated automatically) |
| **Prisma 6 + SQLite** | ORM + embedded database |
| **celebrate / Joi** | Declarative request validation middleware |
| **swagger-jsdoc + swagger-ui-express** | Auto-generated interactive API docs |

## Project Structure

```
hw3/
├── prisma/
│   ├── schema.prisma        # Announcement model (with updatedAt)
│   └── client.js            # Prisma singleton — import from here
├── src/
│   ├── controllers/
│   │   └── announcements.controller.js   # Business logic, Prisma calls
│   ├── routes/
│   │   └── announcements.routes.js       # Route definitions + Swagger JSDoc
│   └── validators/
│       └── announcements.validators.js   # celebrate/Joi schemas
├── app.js                   # Entry point: middleware, routes, error handler
├── requests.http            # REST Client test requests (12 cases)
└── .env                     # DATABASE_URL, PORT
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create database and generate Prisma client
npm run prisma:migrate

# 3. Start dev server (auto-restart on changes)
npm run dev
```

Server: `http://localhost:3000`  
Swagger UI: `http://localhost:3000/api-docs`

## API Reference

| Method | Path | Description | Status |
|--------|------|-------------|--------|
| `GET` | `/announcements` | Paginated list with search & sort | 200 |
| `GET` | `/announcements/:id` | Single announcement | 200 / 404 |
| `POST` | `/announcements` | Create announcement | 201 / 400 |
| `PATCH` | `/announcements/:id` | Partial update | 200 / 400 / 404 |
| `DELETE` | `/announcements/:id` | Delete announcement | 204 / 404 |

### GET /announcements — Query Parameters

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `search` | string | — | Case-insensitive substring search in `title` |
| `sort` | `newest`\|`oldest` | `newest` | Sort by `createdAt` |
| `page` | integer ≥ 1 | `1` | Page number (10 records per page) |

### Validation Rules (POST body — all required)

| Field | Rule |
|-------|------|
| `title` | string, 5–100 chars |
| `description` | string, min 10 chars |
| `price` | positive number |
| `category` | one of: `sale`, `service`, `job`, `other` |
| `contactInfo` | string, min 5 chars |

PATCH accepts the same fields but all are optional — at least one must be present.

## Error Responses

| Code | Cause |
|------|-------|
| `400` | celebrate/Joi validation failed |
| `404` | Prisma P2025 — record not found |
| `500` | Unexpected server error |
