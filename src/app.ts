
// import express from express;
import express from 'express';
import authRoutes from './routes/authRoutes';
import eventRoutes from './routes/eventRoutes';
import ticketRoutes from './routes/ticketRoutes';
import rateLimiter from './middlewares/rateLimiter';
import { swaggerUi, swaggerDocument } from './config/swagger';



//created an instance of express application
const app = express();

// register the JSON middleware to parse incoming JSON requests
app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(rateLimiter);

app.use('/api/auth', authRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/tickets', ticketRoutes)


app.get('/health', (req, res) => {
    res.status(200).send('Server is running');
});
export default app;