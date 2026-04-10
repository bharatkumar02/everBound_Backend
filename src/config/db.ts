import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const mongoURL = process.env.MONGO_URL;
    if (!mongoURL) {
      throw new Error('MONGO_URL is not defined in .env file.');
    }

    await mongoose.connect(mongoURL);
    console.log('MongoDB Connected Successfully');
  } catch (err) {
    const error = err as Error;
    console.error('Connection Failed', error.message);
    process.exit(1);
  }
};

export default connectDB;
