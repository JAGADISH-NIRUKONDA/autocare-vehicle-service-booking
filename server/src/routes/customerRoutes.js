import express from 'express';
import { requireCustomerAuth } from '../middleware/customerAuth.js';
import { getProfile, updateProfile } from '../controllers/customerProfileController.js';
import {
  listVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '../controllers/customerVehicleController.js';

const router = express.Router();

router.use(requireCustomerAuth);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);

router.get('/vehicles', listVehicles);
router.post('/vehicles', createVehicle);
router.patch('/vehicles/:id', updateVehicle);
router.delete('/vehicles/:id', deleteVehicle);

export default router;
