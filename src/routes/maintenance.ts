import { Router } from 'express';
import { MaintenanceController } from '../controllers/maintenance';
import { authenticateJWT } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createMaintenanceZSchema, updateMaintenanceZSchema } from '../models/maintenance';

// Create a new router instance
const router = Router();
// Create an instance of the MaintenanceController
const maintenanceController = new MaintenanceController();

// Define the routes for maintenance operations
router.get('/', authenticateJWT, maintenanceController.getMaintenanceRecords);
router.get('/:id', authenticateJWT, maintenanceController.getMaintenanceRecordById);
router.post('/', authenticateJWT, validate(createMaintenanceZSchema), maintenanceController.createMaintenanceRecord);
router.put('/:id', authenticateJWT, validate(updateMaintenanceZSchema), maintenanceController.updateMaintenanceRecord);
router.delete('/:id', authenticateJWT, maintenanceController.deleteMaintenanceRecord);

export default router;