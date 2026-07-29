import { body, param } from 'express-validator';

export const createProjectValidator = [
  body('name').trim().notEmpty().withMessage('Project name is required').isLength({ max: 150 }),
  body('description').optional().trim().isLength({ max: 1000 }),
];

export const updateProjectValidator = [
  param('id').isMongoId().withMessage('Invalid project id'),
  body('name').optional().trim().notEmpty().isLength({ max: 150 }),
  body('description').optional().trim().isLength({ max: 1000 }),
];

export const projectIdValidator = [param('id').isMongoId().withMessage('Invalid project id')];

export const manageMemberValidator = [
  param('id').isMongoId().withMessage('Invalid project id'),
  body('userId').isMongoId().withMessage('Invalid user id'),
];
