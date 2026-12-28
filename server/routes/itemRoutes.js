import { Router } from 'express';
import { createClaim } from '../controllers/claimController.js';
import {
  createItem,
  deleteItem,
  getItem,
  listItems,
  listMyItems,
  markReturned,
} from '../controllers/itemController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', listItems);
router.get('/mine', requireAuth, listMyItems);
router.get('/:id', getItem);
router.post('/', requireAuth, createItem);
router.patch('/:id', requireAuth, markReturned);
router.delete('/:id', requireAuth, deleteItem);
router.post('/:id/claims', requireAuth, createClaim);

export default router;
