import Parcel from '../models/Parcel.js';
import Hub from '../models/Hub.js';
import Customer from '../models/Customer.js';
import { generateTrackingId } from '../utils/generateTrackingId.js';
import parcelEvents from '../events/parcelEvents.js';

export async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub) return res.status(404).json({ success: false, message: 'Origin hub not found' });
    if (!hub.isOperational) return res.status(400).json({ success: false, message: 'Selected origin hub is not operational' });

    const baseCharge = 50 + 20 * weightKg;
    const charge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);
    let trackingId;
    do { trackingId = generateTrackingId(); } while (await Parcel.exists({ trackingId }));

    const parcel = await Parcel.create({
      trackingId, customerId: req.user.id, originHubId,
      destinationCity: destinationCity.trim(), weightKg, serviceType, charge
    });

    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || 'unknown@example.com'
    });

    res.status(201).json({ success: true, parcel });
  } catch (error) { next(error); }
}

export async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });
    res.json({ success: true, parcels });
  } catch (error) { next(error); }
}

export async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcel' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
}

export async function updateParcelStatus(req, res, next) {
  try {
    const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
    const { status } = req.body;
    if (!FLOW.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid parcel status' });
    }
    const identifier = req.params.id.trim();
    const parcelQuery = /^[0-9a-f]{24}$/i.test(identifier)
      ? { $or: [{ _id: identifier }, { trackingId: identifier }] }
      : { trackingId: identifier };
    const parcel = await Parcel.findOne(parcelQuery);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || status !== FLOW[currentIndex + 1]) {
      return res.status(400).json({ success: false, message: 'Skipped, backward or cancelled status transitions are not allowed' });
    }
    parcel.status = status;
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
}
