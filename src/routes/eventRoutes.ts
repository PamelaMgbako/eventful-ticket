import { Router } from 'express';
import { createEvent, getPublishedEvents, getEventById, publishEvent, getMyCreatedEvents, updateEvent, deleteEvent, shareEvent, setCreatorReminder } from '../controllers/eventControllers';
import authMiddleware from '../middlewares/authMiddleware';
import {applyToEvent} from '../controllers/applicationControllers';
import { getEventApplicants } from '../controllers/applicationControllers';
import { getMyApplications } from '../controllers/applicationControllers';
import{setApplicationReminder} from '../controllers/applicationControllers';
import {initializePayment, savePaymentDetails, verifyPayment, getCreatorPayments} from '../controllers/paymentControllers';

const eventRoutes = Router();

eventRoutes.post('/', authMiddleware, createEvent);
eventRoutes.get('/', getPublishedEvents);
eventRoutes.get('/my/created', authMiddleware, getMyCreatedEvents)
eventRoutes.get('/:id', getEventById);
eventRoutes.patch('/:id/publish', authMiddleware, publishEvent);
eventRoutes.patch('/:id', authMiddleware, updateEvent)
eventRoutes.delete('/:id', authMiddleware, deleteEvent)
eventRoutes.post('/:id/apply', authMiddleware, applyToEvent)
eventRoutes.get('/:id/applicants', authMiddleware, getEventApplicants)
eventRoutes.get('/:id/applications', authMiddleware, getMyApplications)
eventRoutes.get('/:id/share', shareEvent)
eventRoutes.patch('/:id/reminder', authMiddleware, setApplicationReminder)
eventRoutes.patch('/:id/creator-reminder', authMiddleware, setCreatorReminder)
eventRoutes.post('/payment/:eventId', authMiddleware, initializePayment);
eventRoutes.get('/payment/verify/:reference', authMiddleware, verifyPayment);
eventRoutes.post('/creator/payment/details', authMiddleware, savePaymentDetails);
eventRoutes.get('/creator/payment/records', authMiddleware, getCreatorPayments);

export default eventRoutes;
