import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import Customer from '../models/Customer.js';

await connectDB();
const email = process.argv[2] || 'agent@swiftparcel.com';
const password = process.argv[3] || 'Agent@123';
const existing = await Customer.findOne({ email });
if (existing) {
  existing.role = 'agent';
  existing.password = await bcrypt.hash(password, 10);
  await existing.save();
  console.log(`Updated agent: ${email}`);
} else {
  await Customer.create({ name: 'SwiftParcel Agent', email, password: await bcrypt.hash(password, 10), role: 'agent' });
  console.log(`Created agent: ${email}`);
}
process.exit(0);
