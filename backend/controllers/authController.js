import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Customer from '../models/Customer.js';

function publicCustomer(customer) {
  return { id: customer._id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    const existing = await Customer.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ success: false, message: 'Email is already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hashedPassword, phone, role: 'customer' });
    res.status(201).json({ success: true, message: 'Registration successful', customer: publicCustomer(customer) });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password, requestedRole } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (requestedRole && customer.role !== requestedRole) {
      return res.status(403).json({ success: false, message: `This account is not registered as ${requestedRole}` });
    }
    const token = jwt.sign({ id: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ success: true, token, role: customer.role, customer: publicCustomer(customer) });
  } catch (error) { next(error); }
}
