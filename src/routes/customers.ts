import { Router } from 'express';
import { CustomerController } from '../controllers/customers';
import { authenticateJWT } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createCustomerZSchema, updateCustomerZSchema } from '../models/customers';

// Create a new router instance
const router = Router();
// Create an instance of the CustomerController
const customerController = new CustomerController();

// Define the routes for customer operations
router.get('/', authenticateJWT, customerController.getCustomers);
router.get('/:id', authenticateJWT, customerController.getCustomerById);
router.post('/', authenticateJWT, validate(createCustomerZSchema), customerController.createCustomer);
router.put('/:id', authenticateJWT, validate(updateCustomerZSchema), customerController.updateCustomer);
router.delete('/:id', authenticateJWT, customerController.deleteCustomer);

export default router;