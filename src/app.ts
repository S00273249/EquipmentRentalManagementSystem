import express from "express";
import customerRoutes from "./routes/customers";
import equipmentRoutes from "./routes/equipment";
import bookingRoutes from "./routes/bookings";
import maintenanceRoutes from "./routes/maintenance";
import authRoutes from "./routes/auth";
import { swaggerSpec } from './config/swagger';
import swaggerUi from 'swagger-ui-express';
import cors from 'cors';

const app = express();

// Allow requests from the Angular frontend
app.use(cors({
    origin: 'http://localhost:4200'
}));

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Define a simple ping endpoint for health checks
app.get("/ping", (_req, res) => {
    res.status(200).json({
        message: "hello from Dan"
    });
});

// Authentication routes
app.use("/api/v1/auth", authRoutes);

// Define routes for different resources
app.use("/api/v1/customers", customerRoutes);
app.use("/api/v1/equipment", equipmentRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/maintenance", maintenanceRoutes);

export { app };