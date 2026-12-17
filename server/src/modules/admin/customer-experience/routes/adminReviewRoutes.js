import express from 'express';
import { requireAuth, requireRole } from '../../../../middleware/authMiddleware.js';
import {
  listReviews,
  moderateReview,
  flagReview,
  respondToReview,
} from '../controllers/adminReviewController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listReviews);
router.patch('/:id/moderate', moderateReview);
router.post('/:id/flag', flagReview);
router.post('/:id/response', respondToReview);

export default router;
