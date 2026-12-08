import 'dotenv/config';
import { connectDB } from '../config/db.js';
import Hub from '../models/Hub.js';

await connectDB();
await Hub.deleteMany();
await Hub.insertMany([
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395007', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: false }
]);
console.log('Seeded 3 hubs (Ahmedabad, Surat, Vadodara). Vadodara is non-operational.');
process.exit(0);
