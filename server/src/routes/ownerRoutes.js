import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import {
  getOwnerCenter,
  onboardOwnerCenter,
} from '../controllers/ownerController.js';

const router = Router();

router.use(requireAuth, requireRole('owner'));

router.post('/onboarding', onboardOwnerCenter);
router.get('/center', getOwnerCenter);

export default router;
