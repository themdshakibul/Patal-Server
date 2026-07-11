import { Router } from 'express';
import { createItem, getItems, getItem, updateItem, deleteItem, getMyItems } from '../controllers/itemController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', getItems);
router.get('/mine', authenticate, getMyItems);
router.get('/:id', getItem);
router.post('/', authenticate, createItem);
router.put('/:id', authenticate, updateItem);
router.delete('/:id', authenticate, deleteItem);

export default router;
