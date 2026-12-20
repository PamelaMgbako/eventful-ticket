import mongoose from 'mongoose'


async function connectDatabase() {
    
const URI = process.env.MONGODB_URI;

if (!URI) {
    throw new Error('MONGODB_URI is not defined in the environment variables');
} await mongoose.connect(URI);
    }

export default connectDatabase;
