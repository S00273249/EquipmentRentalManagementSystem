import { Router } from 'express';
import { BookingController } from '../controllers/bookings';
import { authenticateJWT } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createBookingZSchema, updateBookingZSchema } from '../models/bookings';

// Create a new router instance for booking routes
const router = Router();
// Create an instance of the BookingController
const bookingController = new BookingController();

// Define the routes for booking operations
router.get('/', authenticateJWT, bookingController.getBookings);
router.get('/:id', authenticateJWT, bookingController.getBookingById);
router.post('/', authenticateJWT, validate(createBookingZSchema), bookingController.createBooking);
router.put('/:id', authenticateJWT, validate(updateBookingZSchema), bookingController.updateBooking);
router.delete('/:id', authenticateJWT, bookingController.deleteBooking);

export default router;