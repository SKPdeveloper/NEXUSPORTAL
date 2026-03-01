import { Router } from 'express';
import { getDocuments, getDocument, createDocument, shareDocument, revokeAccess, deleteDocument } from '../controllers/documents.controller.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { uploadDocument } from '../middleware/upload.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(getDocuments));
router.get('/:id', asyncHandler(getDocument));
router.post('/', uploadDocument.single('file'), asyncHandler(createDocument));
router.post('/:id/share', asyncHandler(shareDocument));
router.delete('/:id/access/:userId', asyncHandler(revokeAccess));
router.delete('/:id', asyncHandler(deleteDocument));

export default router;
