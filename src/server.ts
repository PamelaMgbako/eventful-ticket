
import http from 'http';

import connectDatabase from './config/database';

// import app from the app.ts
import app from './app';

// import the dotenv package
import dotenv from 'dotenv';


//Import the redis client
import redisClient from './config/redis';

// import the reminder scheduler
import startReminderScheduler from './config/reminderSchedule';


// reads the .env file and loads the variables inside it into Node.js's environment
dotenv.config();

//http server creation
const server = http.createServer(app);


async function startServer(){
try {
  await connectDatabase();

  await redisClient.connect();

  startReminderScheduler();

  server.listen(3000,() => {
    console.log('Server is running at port 3000')
  });


} catch (error) { 
  console.error({ 
            message: 'Failed to start:', error});
    }
}
   
startServer();

