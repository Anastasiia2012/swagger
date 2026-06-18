import prisma from '../../prisma/client.js'

const PER_PAGE = 10

/**
 * GET /announcements
 * Returns paginated list with optional search and sort
 */
export async function getAnnouncements(req, res) {
  const { search, sort, page } = req.query

  const currentPage = Math.max(Number(page) || 1, 1)

  const where = {}
  if (search && search.trim()) {
    where.title = { contains: search.trim() }
  }

  const orderBy = { createdAt: sort === 'oldest' ? 'asc' : 'desc' }
  const skip = (currentPage - 1) * PER_PAGE

  const [announcements, total] = await Promise.all([
    prisma.announcement.findMany({ where, orderBy, skip, take: PER_PAGE }),
    prisma.announcement.count({ where }),
  ])

  res.json({
    data: announcements,
    pagination: {
      total,
      page: currentPage,
      totalPages: Math.ceil(total / PER_PAGE),
      perPage: PER_PAGE,
    },
  })
}

/**
 * GET /announcements/:id
 * Returns one announcement or lets P2025 bubble to error handler → 404
 */
export async function getAnnouncementById(req, res) {
  const id = Number(req.params.id)

  const announcement = await prisma.announcement.findUniqueOrThrow({
    where: { id },
  })

  res.json(announcement)
}

/**
 * POST /announcements
 * Creates announcement, returns 201 with created object
 */
export async function createAnnouncement(req, res) {
  const { title, description, price, category, contactInfo } = req.body

  const announcement = await prisma.announcement.create({
    data: { title, description, price, category, contactInfo },
  })

  res.status(201).json(announcement)
}

/**
 * PATCH /announcements/:id
 * Partial update — only provided fields are changed, updatedAt auto-refreshed
 */
export async function updateAnnouncement(req, res) {
  const id = Number(req.params.id)

  const announcement = await prisma.announcement.update({
    where: { id },
    data: req.body,
  })

  res.json(announcement)
}

/**
 * DELETE /announcements/:id
 * Deletes announcement, returns 204 No Content
 */
export async function deleteAnnouncement(req, res) {
  const id = Number(req.params.id)

  await prisma.announcement.delete({ where: { id } })

  res.status(204).end()
}
