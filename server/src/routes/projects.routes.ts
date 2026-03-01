import { Router } from 'express';
import { getProjects, getProject, createProject, updateProject, updateMilestone, addMilestone, deleteMilestone, addProjectComment, deleteProject, attachDocument, detachDocument } from '../controllers/projects.controller.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(getProjects));
router.get('/:id', asyncHandler(getProject));
router.post('/', asyncHandler(createProject));
router.put('/:id', asyncHandler(updateProject));
router.delete('/:id', asyncHandler(deleteProject));
router.post('/:id/milestones', asyncHandler(addMilestone));
router.put('/:id/milestones/:milestoneId', asyncHandler(updateMilestone));
router.delete('/:id/milestones/:milestoneId', asyncHandler(deleteMilestone));
router.post('/:id/comments', asyncHandler(addProjectComment));
router.post('/:id/documents', asyncHandler(attachDocument));
router.delete('/:id/documents/:documentId', asyncHandler(detachDocument));

export default router;
