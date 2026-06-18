import 'dotenv/config'
import express from 'express'
import morgan from 'morgan'
import { isCelebrateError } from 'celebrate'
import swaggerJsdoc from 'swagger-jsdoc'
import swaggerUi from 'swagger-ui-express'
import announcementsRouter from './src/routes/announcements.routes.js'

const app = express()
const PORT = process.env.PORT || 3000

// ─── Core Middleware ──────────────────────────────────────────────────────────
app.use(express.json())
app.use(morgan('dev'))

// ─── Swagger ──────────────────────────────────────────────────────────────────
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Announcements Board API',
      version: '1.0.0',
      description:
        'RESTful API for managing announcements. Supports search, sorting, pagination, and full CRUD.',
    },
    servers: [{ url: `http://localhost:${PORT}`, description: 'Development server' }],
    tags: [{ name: 'Announcements', description: 'Announcement management endpoints' }],
  },
  apis: ['./src/routes/*.js'],
})

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/announcements', announcementsRouter)

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    statusCode: 404,
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
  })
})

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Express 5 propagates async errors automatically — no try/catch in routes needed
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // celebrate/Joi validation errors → 400
  if (isCelebrateError(err)) {
    const [, joiError] = [...err.details.entries()][0]
    return res.status(400).json({
      statusCode: 400,
      error: 'Bad Request',
      message: joiError.message,
    })
  }

  // Prisma "record not found" → 404
  if (err.code === 'P2025') {
    return res.status(404).json({
      statusCode: 404,
      error: 'Not Found',
      message: 'Announcement not found',
    })
  }

  // Unexpected errors → 500
  console.error(err)
  res.status(500).json({
    statusCode: 500,
    error: 'Internal Server Error',
    message: 'Something went wrong',
  })
})

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  Server   → http://localhost:${PORT}`)
  console.log(`📖  Swagger  → http://localhost:${PORT}/api-docs`)
})

export default app
