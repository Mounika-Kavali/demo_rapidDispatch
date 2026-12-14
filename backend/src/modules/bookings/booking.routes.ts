import { Router } from 'express';
import {
  createBooking,
  listBookings,
  getBooking,
  assignAmbulanceToBooking,
  updateStatus,
} from './booking.controller';

const router = Router();

router.post('/', createBooking);
router.get('/', listBookings);
router.get('/:id', getBooking);
router.post('/:id/assign', assignAmbulanceToBooking);
router.patch('/:id/status', updateStatus);

export default router;
