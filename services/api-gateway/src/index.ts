import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import 'reflect-metadata';
import { initializeDatabase } from './utils/database';

import authRoutes from './routes/auth';
import companyRoutes from './routes/companies';
import subscriptionRoutes from './routes/subscriptions';
import adminRoutes from './routes/admin';

import path from 'path';

const app = express();
const port = process.env.PORT || 3000;

// Database
initializeDatabase();

// Initialize Workers
import './services/ProbeQueue';

// Middleware
app.use(helmet({ crossOriginResourcePolicy: false })); // Disable for local static serving
app.use(cors({ 
    origin: (origin, callback) => {
        const allowedOrigins = [process.env.FRONTEND_URL || 'http://localhost:3001', 'http://127.0.0.1:3001'];
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    }, 
    credentials: true 
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
app.use('/auth', authRoutes);
app.use('/companies', companyRoutes);
app.use('/subscriptions', subscriptionRoutes);
app.use('/admin', adminRoutes);


// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'api-gateway', timestamp: new Date() });
});

app.listen(port, () => {
    console.log(`🚀 API Gateway running at http://localhost:${port}`);
});

export default app;
