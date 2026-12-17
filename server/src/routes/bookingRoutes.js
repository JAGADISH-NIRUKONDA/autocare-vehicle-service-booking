import express from 'express';
import { requireCustomerAuth } from '../middleware/customerAuth.js';
import { createBooking } from '../controllers/bookingController.js';

const router = express.Router();

router.post('/', requireCustomerAuth, createBooking);

export default router;
