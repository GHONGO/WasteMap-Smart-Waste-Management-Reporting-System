// Run against a database whose name contains "demo": DEMO_SEED=true node scripts/seed-demo.js
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Team from '../models/Team.js';
import Report from '../models/Report.js';

if (process.env.DEMO_SEED !== 'true') throw new Error('Set DEMO_SEED=true to confirm this is a demo database');
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error('MONGODB_URI must point to a dedicated demo database');
const databaseName = new URL(mongoUri).pathname.replace(/^\/+/, '').split('/')[0];
if (!databaseName.toLowerCase().includes('demo')) {
  throw new Error('Refusing to seed a database whose name does not contain "demo"');
}

const account = async (email, name, role) => {
  const existing = await User.findOne({ email });
  if (existing && !existing.isDemo) {
    throw new Error(`Refusing to overwrite non-demo account: ${email}`);
  }
  const user = existing || new User({ email });
  Object.assign(user, { name, role, password: 'demo1234', isDemo: true });
  return user.save();
};

const samples = [
  { area: 'Ngara', lng: 36.8262, lat: -1.2741, priority: 'high', status: 'pending', daysAgo: 1 },
  { area: 'Kangemi', lng: 36.7485, lat: -1.2643, priority: 'medium', status: 'assigned', team: 'A', worker: 'A', daysAgo: 3 },
  { area: 'South B', lng: 36.8344, lat: -1.3107, priority: 'low', status: 'pending', daysAgo: 2 },
  { area: 'Eastleigh', lng: 36.8508, lat: -1.2745, priority: 'high', status: 'in-progress', team: 'A', worker: 'A', daysAgo: 4, note: 'Crew dispatched; clearing the roadside pile.' },
  { area: 'Kilimani', lng: 36.7856, lat: -1.2903, priority: 'medium', status: 'completed', team: 'B', worker: 'B', daysAgo: 8, note: 'Waste removed and area cleaned.' },
  { area: 'Westlands', lng: 36.8042, lat: -1.2676, priority: 'high', status: 'assigned', team: 'B', worker: 'B', daysAgo: 1 },
  { area: 'Mathare', lng: 36.8614, lat: -1.2562, priority: 'medium', status: 'in-progress', team: 'A', worker: 'A', daysAgo: 5, note: 'Team is coordinating access with nearby residents.' },
  { area: 'Langata', lng: 36.7818, lat: -1.3667, priority: 'low', status: 'completed', team: 'B', worker: 'B', daysAgo: 10, note: 'Collection completed; site checked by the team lead.' },
  { area: 'Roysambu', lng: 36.8831, lat: -1.2184, priority: 'medium', status: 'cancelled', daysAgo: 6 },
];

await mongoose.connect(mongoUri);
try {
  const resident = await account('resident@demo.wastemap', 'Demo Resident', 'citizen');
  const coordinator = await account('coordinator@demo.wastemap', 'Demo Coordinator', 'admin');
  const workerA = await account('worker.a@demo.wastemap', 'Demo Worker A', 'worker');
  const workerB = await account('worker.b@demo.wastemap', 'Demo Worker B', 'worker');
  await account('superadmin@demo.wastemap', 'Demo Superadmin', 'superadmin');

  const teamA = await Team.findOneAndUpdate(
    { name: 'Demo Team A' },
    { $set: { name: 'Demo Team A', leader: workerA._id, members: [workerA._id], status: 'active' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const teamB = await Team.findOneAndUpdate(
    { name: 'Demo Team B' },
    { $set: { name: 'Demo Team B', leader: workerB._id, members: [workerB._id], status: 'active' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  workerA.team = teamA._id;
  workerB.team = teamB._id;
  await Promise.all([workerA.save(), workerB.save()]);

  for (const sample of samples) {
    const assignedTeam = sample.team === 'A' ? teamA : sample.team === 'B' ? teamB : null;
    const assignedWorker = sample.worker === 'A' ? workerA : sample.worker === 'B' ? workerB : null;
    const createdAt = new Date(Date.now() - sample.daysAgo * 24 * 60 * 60 * 1000);
    await Report.findOneAndUpdate(
      { reporter: resident._id, address: `${sample.area}, Nairobi (demo)` },
      {
        $set: {
          reporter: resident._id,
          description: `Demo data: waste piling up by the roadside in ${sample.area}`,
          address: `${sample.area}, Nairobi (demo)`,
          location: { type: 'Point', coordinates: [sample.lng, sample.lat] },
          priority: sample.priority,
          status: sample.status,
          assignedTeam: assignedTeam?._id || null,
          assignedTo: assignedWorker ? [assignedWorker._id] : [],
          completedAt: sample.status === 'completed' ? createdAt : null,
          notes: sample.note ? [{ user: assignedWorker?._id || coordinator._id, note: sample.note, createdAt }] : [],
        },
        $setOnInsert: { createdAt },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  console.log(`Demo data ready: ${samples.length} reports, 5 accounts, 2 teams.`);
  console.log('Demo account password: demo1234');
} finally {
  await mongoose.disconnect();
}
