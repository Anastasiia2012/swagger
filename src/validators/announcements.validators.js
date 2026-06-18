import { celebrate, Joi, Segments } from 'celebrate'

const CATEGORIES = ['sale', 'service', 'job', 'other']

// Reusable field rules
const fields = {
  title:       Joi.string().min(5).max(100),
  description: Joi.string().min(10),
  price:       Joi.number().positive(),
  category:    Joi.string().valid(...CATEGORIES),
  contactInfo: Joi.string().min(5),
}

// Shared id param schema
const idParam = Joi.object({
  id: Joi.number().integer().positive().required(),
})

// GET /announcements — query params
export const getAnnouncementsValidator = celebrate({
  [Segments.QUERY]: Joi.object({
    search: Joi.string().allow('').optional(),
    sort:   Joi.string().valid('newest', 'oldest').optional(),
    page:   Joi.number().integer().positive().optional(),
  }),
})

// GET|DELETE /announcements/:id — only id param
export const idParamValidator = celebrate({
  [Segments.PARAMS]: idParam,
})

// POST /announcements — all fields required
export const createAnnouncementValidator = celebrate({
  [Segments.BODY]: Joi.object({
    title:       fields.title.required(),
    description: fields.description.required(),
    price:       fields.price.required(),
    category:    fields.category.required(),
    contactInfo: fields.contactInfo.required(),
  }),
})

// PATCH /announcements/:id — all optional, min 1 field
export const updateAnnouncementValidator = celebrate({
  [Segments.PARAMS]: idParam,
  [Segments.BODY]: Joi.object({
    title:       fields.title.optional(),
    description: fields.description.optional(),
    price:       fields.price.optional(),
    category:    fields.category.optional(),
    contactInfo: fields.contactInfo.optional(),
  }).min(1).message('Request body must contain at least one field to update'),
})
