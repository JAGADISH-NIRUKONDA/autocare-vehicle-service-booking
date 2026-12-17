import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/healthRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import ownerRoutes from './routes/ownerRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import adminCustomerRoutes from './modules/admin/customer-experience/routes/adminCustomerRoutes.js';
import adminSupportTicketRoutes from './modules/admin/customer-experience/routes/adminSupportTicketRoutes.js';
import adminComplaintRoutes from './modules/admin/customer-experience/routes/adminComplaintRoutes.js';
import adminReviewRoutes from './modules/admin/customer-experience/routes/adminReviewRoutes.js';
import adminNotificationRoutes from './modules/admin/customer-experience/routes/adminNotificationRoutes.js';
import adminCampaignRoutes from './modules/admin/customer-experience/routes/adminCampaignRoutes.js';
import adminOverviewRoutes from './modules/admin/governance/overview/routes/adminOverviewRoutes.js';
import adminAuditLogRoutes from './modules/admin/governance/audit-logs/routes/adminAuditLogRoutes.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin/customers', adminCustomerRoutes);
app.use('/api/admin/support-tickets', adminSupportTicketRoutes);
app.use('/api/admin/complaints', adminComplaintRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use('/api/admin/notifications', adminNotificationRoutes);
app.use('/api/admin/campaigns', adminCampaignRoutes);
app.use('/api/admin/overview', adminOverviewRoutes);
app.use('/api/admin/audit-logs', adminAuditLogRoutes);

export default app;
