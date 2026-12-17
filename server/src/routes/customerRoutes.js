import express from 'express';
import { requireCustomerAuth } from '../middleware/customerAuth.js';
import { getProfile, updateProfile } from '../controllers/customerProfileController.js';
import {
  listVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getVehicleReminders,
  getVehicleServiceHistory,
} from '../controllers/customerVehicleController.js';
import {
  searchServiceCenters,
  getCenterSlotAvailability,
} from '../controllers/customerDiscoveryController.js';
import { getServiceDetail } from '../controllers/customerServiceDetailController.js';
import {
  listOwnBookings,
  getBookingById,
  cancelBooking,
  rescheduleBooking,
} from '../controllers/customerBookingController.js';
import {
  listPayments,
  getReceipt,
  getSpendingAnalytics,
  payBooking,
} from '../controllers/customerPaymentController.js';
import {
  createReview,
  listOwnReviews,
  listNotifications,
} from '../controllers/customerReviewController.js';
import { listActiveOffers, validatePromoCode } from '../controllers/customerOfferController.js';
import {
  listMyTickets,
  createMyTicket,
  replyToMyTicket,
  listMyComplaints,
  createMyComplaint,
} from '../controllers/customerSupportController.js';
import {
  listFavorites,
  addFavorite,
  removeFavorite,
} from '../controllers/customerFavoriteController.js';

const router = express.Router();

router.use(requireCustomerAuth);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);

router.get('/vehicles', listVehicles);
router.get('/vehicles/reminders', getVehicleReminders);
router.get('/vehicles/:id/history', getVehicleServiceHistory);
router.post('/vehicles', createVehicle);
router.patch('/vehicles/:id', updateVehicle);
router.delete('/vehicles/:id', deleteVehicle);

router.get('/service-centers', searchServiceCenters);
router.get('/service-centers/:id/slots', getCenterSlotAvailability);
router.get('/services/:id', getServiceDetail);

router.get('/bookings', listOwnBookings);
router.get('/bookings/:id', getBookingById);
router.patch('/bookings/:id/cancel', cancelBooking);
router.patch('/bookings/:id/reschedule', rescheduleBooking);

router.get('/payments', listPayments);
router.get('/payments/:bookingId/receipt', getReceipt);
router.post('/payments/:bookingId/pay', payBooking);
router.get('/analytics', getSpendingAnalytics);

router.get('/reviews', listOwnReviews);
router.post('/reviews', createReview);
router.get('/notifications', listNotifications);

router.get('/offers', listActiveOffers);
router.post('/offers/validate', validatePromoCode);

router.get('/support-tickets', listMyTickets);
router.post('/support-tickets', createMyTicket);
router.post('/support-tickets/:id/messages', replyToMyTicket);
router.get('/complaints', listMyComplaints);
router.post('/complaints', createMyComplaint);

router.get('/favorites', listFavorites);
router.post('/favorites/:centerId', addFavorite);
router.delete('/favorites/:centerId', removeFavorite);

export default router;
