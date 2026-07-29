import { Router } from 'express';
import { body, param } from 'express-validator';
import * as taskController from '../controllers/task.controller';
import {
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator,
} from '../validators/task.validator';
import { validate } from '../middlewares/validate';
import { protect } from '../middlewares/auth';

const router = Router();

router.use(protect);

router.get('/dashboard/stats', taskController.getDashboardStats);

router.post('/', createTaskValidator, validate, taskController.createTask);
router.get('/', taskController.listTasks);
router.get('/:id', taskIdValidator, validate, taskController.getTask);
router.patch('/:id', updateTaskValidator, validate, taskController.updateTask);
router.delete('/:id', taskIdValidator, validate, taskController.deleteTask);

router.patch(
  '/:id/assign',
  [param('id').isMongoId(), body('assigneeId').isMongoId()],
  validate,
  taskController.assignTask
);

export default router;
