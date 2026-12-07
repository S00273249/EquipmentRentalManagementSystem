import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment';
import { authenticateJWT } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createEquipmentZSchema, updateEquipmentZSchema } from '../models/equipment';

// Create a new router instance
const router = Router();

// Create an instance of the EquipmentController
const equipmentController = new EquipmentController();

// Define the routes for equipment operations
router.get('/', authenticateJWT, equipmentController.getEquipment);
router.get('/:id', authenticateJWT, equipmentController.getEquipmentById);
router.post('/', authenticateJWT, validate(createEquipmentZSchema), equipmentController.createEquipment);
router.put('/:id', authenticateJWT, validate(updateEquipmentZSchema), equipmentController.updateEquipment);
router.delete('/:id', authenticateJWT, equipmentController.deleteEquipment);

export default router;