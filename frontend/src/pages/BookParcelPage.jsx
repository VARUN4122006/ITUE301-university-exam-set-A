import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState(1);
  const [serviceType, setServiceType] = useState('standard');
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    apiRequest('/api/v1/hubs').then(result => {
      if (result.ok) setHubs(result.data.hubs);
      else setError(result.data.message);
    }).catch(() => setError('Unable to load operational hubs'));
  }, []);

  const numericWeight = Number(weightKg) || 0;
  const baseCharge = 50 + 20 * numericWeight;
  const estimatedCharge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);

  const submit = async event => {
    event.preventDefault(); setLoading(true); setError(''); setTrackingId('');
    try {
      const result = await apiRequest('/api/v1/parcels', { method: 'POST', body: JSON.stringify({ originHubId, destinationCity, weightKg: numericWeight, serviceType }) });
      if (!result.ok) throw new Error(result.data.message);
      setTrackingId(result.data.parcel.trackingId);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return <main className="page"><div className="page-heading"><div><small>New shipment</small><h1>Book a Parcel</h1></div></div>
    <div className="booking-layout"><form className="panel" onSubmit={submit}>
      {error && <div className="error-box">{error}</div>}
      {trackingId && <div className="success-box">Booking successful! Tracking ID: <strong>{trackingId}</strong></div>}
      <label>Origin hub<select value={originHubId} onChange={e => setOriginHubId(e.target.value)} required>
        <option value="">Select a hub</option>{hubs.map(hub => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>{hub.name} — {hub.city}{!hub.isOperational ? ' (Closed)' : ''}</option>)}
      </select></label>
      <label>Destination city<input value={destinationCity} onChange={e => setDestinationCity(e.target.value)} required /></label>
      <label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={e => setWeightKg(e.target.value)} required /></label>
      <label>Service type<select value={serviceType} onChange={e => setServiceType(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label>
      <button className="primary-btn" disabled={loading}>{loading ? 'Booking…' : 'Book Parcel'}</button>
    </form><aside className="estimate-card"><small>Estimated charge</small><h2>₹{estimatedCharge}</h2><p>{serviceType === 'express' ? 'Express service with 1.5× multiplier' : 'Standard delivery charge'}</p></aside></div>
  </main>;
}
