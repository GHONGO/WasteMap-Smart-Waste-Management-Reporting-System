// Run against a SEPARATE demo database: DEMO_SEED=true node scripts/seed-demo.js
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Team from '../models/Team.js';
import Report from '../models/Report.js';

if (process.env.DEMO_SEED !== 'true') throw new Error('Set DEMO_SEED=true to confirm this is a demo database');
await mongoose.connect(process.env.MONGODB_URI);

const account = async (email, name, role) => {
  const user = (await User.findOne({ email })) || new User({ email });
  Object.assign(user, { name, role, password: 'demo1234', isDemo: true });
  return user.save();
};
const resident = await account('resident@demo.wastemap', 'Demo Resident', 'citizen');
await account('coordinator@demo.wastemap', 'Demo Coordinator', 'admin');

for (const name of ['Demo Team A', 'Demo Team B']) {
  await Team.updateOne({ name }, { name }, { upsert: true });
}

const samples = [
  ['Ngara', 36.8262, -1.2741, 'high', 'pending'],
  ['Kangemi', 36.7485, -1.2643, 'medium', 'pending'],
  ['South B', 36.8344, -1.3107, 'low', 'pending'],
  ['Eastleigh', 36.8508, -1.2745, 'high', 'in-progress'],
  ['Kilimani', 36.7856, -1.2903, 'medium', 'completed'],
];
await Report.deleteMany({ reporter: resident._id });
await Report.insertMany(samples.map(([area, lng, lat, priority, status]) => ({
  reporter: resident._id,
  description: `Demo data: waste piling up by the roadside in ${area}`,
  address: `${area}, Nairobi (demo)`,
  location: { type: 'Point', coordinates: [lng, lat] },
  priority,
  status,
  completedAt: status === 'completed' ? new Date() : null,
})));

console.log('Demo data ready');
await mongoose.disconnect();
