import Hub from '../models/Hub.js';
import { cache } from '../config/cache.js';

export async function getHubs(req, res, next) {
  try {
    const key = 'hubs:all';
    const cached = cache.get(key);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find().sort({ name: 1 });
    cache.set(key, hubs);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, hubs });
  } catch (error) { next(error); }
}

export async function updateHub(req, res, next) {
  try {
    const hub = await Hub.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    cache.del('hubs:all');
    res.json({ success: true, hub });
  } catch (error) { next(error); }
}
