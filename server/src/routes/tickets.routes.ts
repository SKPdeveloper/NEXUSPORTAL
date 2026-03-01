import { Router } from 'express';
import { getTickets, getTicket, createTicket, updateTicket, addComment, updateComment, deleteComment, uploadAttachment, getAttachment, deleteAttachment } from '../controllers/tickets.controller.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { uploadTicketAttachment } from '../middleware/upload.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(getTickets));
router.get('/:id', asyncHandler(getTicket));
router.post('/', asyncHandler(createTicket));
router.patch('/:id', asyncHandler(updateTicket));

// Comments
router.post('/:id/comments', asyncHandler(addComment));
router.put('/:id/comments/:commentId', asyncHandler(updateComment));
router.delete('/:id/comments/:commentId', asyncHandler(deleteComment));

// Attachments
router.post('/:id/attachments', uploadTicketAttachment.array('files', 5), asyncHandler(uploadAttachment));
router.get('/:id/attachments/:attachmentId', asyncHandler(getAttachment));
router.delete('/:id/attachments/:attachmentId', asyncHandler(deleteAttachment));

export default router;
