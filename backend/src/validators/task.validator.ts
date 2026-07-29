import { body, param } from 'express-validator';
import { ALL_TASK_STATUSES } from '../constants/taskStatus';
import { ALL_TASK_PRIORITIES } from '../constants/taskPriority';

export const createTaskValidator = [
  body('title').trim().notEmpty().withMessage('Task title is required').isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('project').isMongoId().withMessage('Valid project id is required'),
  body('assignee').optional({ nullable: true }).isMongoId().withMessage('Invalid assignee id'),
  body('status').optional().isIn(ALL_TASK_STATUSES).withMessage('Invalid status'),
  body('priority').optional().isIn(ALL_TASK_PRIORITIES).withMessage('Invalid priority'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid due date'),
];

export const updateTaskValidator = [
  param('id').isMongoId().withMessage('Invalid task id'),
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('assignee').optional({ nullable: true }).isMongoId().withMessage('Invalid assignee id'),
  body('status').optional().isIn(ALL_TASK_STATUSES).withMessage('Invalid status'),
  body('priority').optional().isIn(ALL_TASK_PRIORITIES).withMessage('Invalid priority'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid due date'),
];

export const taskIdValidator = [param('id').isMongoId().withMessage('Invalid task id')];
