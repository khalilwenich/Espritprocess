import mongoose from 'mongoose';

beforeAll(async () => {
  const mongoUri = process.env.MONGO_URI ?? 'mongodb://localhost:27017/esprit_test';
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
