
import 'dotenv/config';

import http from 'http';

import connectDatabase from './config/database';

// import app from the app.ts
import app from './app';


//Import the redis client
import redisClient from './config/redis';

// import the reminder scheduler
import startReminderScheduler from './config/reminderSchedule';


//http server creation
const server = http.createServer(app);


async function startServer(){
try {
  await connectDatabase();

  await redisClient.connect();

  startReminderScheduler();

  server.listen(process.env.PORT || 3000,() => {
    console.log(`Server is running at port ${process.env.PORT || 3000}`)
  });


} catch (error) { 
  console.error({ 
   message: 'Failed to start:', error});
    }
}
   
startServer();

