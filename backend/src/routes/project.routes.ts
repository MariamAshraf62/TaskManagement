import { Router } from 'express';
import * as projectController from '../controllers/project.controller';
import {
  createProjectValidator,
  updateProjectValidator,
  projectIdValidator,
  manageMemberValidator,
} from '../validators/project.validator';
import { validate } from '../middlewares/validate';
import { protect } from '../middlewares/auth';
import { authorize } from '../middlewares/role';
import { ROLES } from '../constants/roles';

const router = Router();

router.use(protect);

router.post('/', createProjectValidator, validate, projectController.createProject);
router.get('/', projectController.listProjects);
router.get('/:id', projectIdValidator, validate, projectController.getProject);
router.patch('/:id', updateProjectValidator, validate, projectController.updateProject);
router.delete('/:id', projectIdValidator, validate, projectController.deleteProject);

// Only Admins can manage project members.
router.post(
  '/:id/members',
  authorize(ROLES.ADMIN),
  manageMemberValidator,
  validate,
  projectController.addMember
);
router.delete(
  '/:id/members',
  authorize(ROLES.ADMIN),
  manageMemberValidator,
  validate,
  projectController.removeMember
);

export default router;
