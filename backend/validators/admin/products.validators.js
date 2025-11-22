import { body, param, query } from 'express-validator';

export const listSchema = [
    query('q').optional().isString().trim().isLength({ max: 200 }),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const idParam = [param('id').isInt({ min: 1 }).toInt()];

export const createSchema = [
    body('name').isString().trim().isLength({ min: 1, max: 255 }),
    body('slug').isString().trim().isLength({ min: 1, max: 255 }).toLowerCase(),
    body('description').optional().isString().trim(),
    body('descriptionShort').optional().isString().trim(),
    body('price').optional().isDecimal().toFloat(),
    body('discount').optional().isDecimal().toFloat(),
    body('quantity').optional().isInt({ min: 0 }).toInt(),
    body('status').optional().isIn(['ACTIVE', 'INACTIVE', 'DRAFT', 'ARCHIVED']),
    body('featured').optional().isBoolean().toBoolean(),
    body('position').optional().isInt({ min: 0 }).toInt(),
];

export const updateSchema = [
    ...idParam,
    ...createSchema.map(r => (r.builder.fields[0] === 'slug' ? r.optional({ nullable: true }) : r)),
];
