import { Router } from 'express';
import { createParcel, getMyParcels, cancelParcel, updateParcelStatus } from '../controllers/parcelController.js';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { validateParcel } from '../middleware/validateParcel.js';

const router = Router();
router.post('/', authGuard, authorize('customer'), validateParcel, createParcel);
router.get('/my', authGuard, authorize('customer'), getMyParcels);
router.patch('/:id/cancel', authGuard, authorize('customer'), cancelParcel);
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), updateParcelStatus);

export default router;
