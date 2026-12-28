import { Router } from 'express';
import { listClaims, updateClaim } from '../controllers/claimController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, listClaims);
router.patch('/:id', requireAuth, updateClaim);

export default router;
