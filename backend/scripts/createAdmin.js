import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import Customer from '../models/Customer.js';

await connectDB();
const email = process.argv[2] || 'admin@swiftparcel.com';
const password = process.argv[3] || 'Admin@123';
const existing = await Customer.findOne({ email });
if (existing) {
  existing.role = 'admin';
  existing.password = await bcrypt.hash(password, 10);
  await existing.save();
  console.log(`Updated admin: ${email}`);
} else {
  await Customer.create({ name: 'SwiftParcel Admin', email, password: await bcrypt.hash(password, 10), role: 'admin' });
  console.log(`Created admin: ${email}`);
}
process.exit(0);
