import Router from 'express';
import authMiddleware from '../middlewares/authMiddleware';
import { getEventTicketAnalytics, getAllTimeTicketAnalytics,  purchaseTicket, validateTicket, getEventScanAnalytics, getAllTimeScanAnalytics, getEventAttendeeAnalytics, getEventPurchaserAnalytics, } from '../controllers/ticketControllers';

const ticketRoutes = Router();

ticketRoutes.post('/:id/purchase', authMiddleware, purchaseTicket);
ticketRoutes.post('/validate', authMiddleware, validateTicket);
ticketRoutes.get('/analytics/all-time', authMiddleware, getAllTimeTicketAnalytics);
ticketRoutes.get('/analytics/:eventId', authMiddleware, getEventTicketAnalytics);
ticketRoutes.get('/analytics/scan/all-time', authMiddleware, getAllTimeScanAnalytics);
ticketRoutes.get('/analytics/scan/:eventId', authMiddleware, getEventScanAnalytics);
ticketRoutes.get('/analytics/attendees/:eventId', authMiddleware, getEventAttendeeAnalytics);
ticketRoutes.get('/analytics/purchasers/:eventId', authMiddleware, getEventPurchaserAnalytics);


export default ticketRoutes;