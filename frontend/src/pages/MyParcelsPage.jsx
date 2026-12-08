import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await apiRequest('/api/v1/parcels/my');
        if (result.status === 401) { logout(); navigate('/'); return; }
        if (!result.ok) throw new Error('Unable to load your parcels. Please try again.');
        if (active) setParcels(result.data.parcels);
      } catch (_error) { if (active) setError('Unable to load your parcels. Please try again.'); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [logout, navigate]);

  const cancelParcel = async trackingId => {
    const parcel = parcels.find(item => item.trackingId === trackingId);
    if (!parcel) return;
    const result = await apiRequest(`/api/v1/parcels/${parcel._id}/cancel`, { method: 'PATCH' });
    if (result.ok) setParcels(current => current.map(item => item._id === result.data.parcel._id ? result.data.parcel : item));
  };

  const visible = parcels.filter(parcel => filter === 'All' || parcel.status === filter);

  return <main className="page"><div className="page-heading"><div><small>Shipment overview</small><h1>My Parcels</h1></div>
    <select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>
      <option>All</option><option>booked</option><option>in-transit</option><option>out-for-delivery</option><option>delivered</option><option>cancelled</option>
    </select></div>
    {loading && <div className="loader">Loading parcels…</div>}{error && <div className="error-box">{error}</div>}
    {!loading && !error && visible.length === 0 && <div className="empty-state">No parcels match this status.</div>}
    <div className="parcel-list">{visible.map(parcel => <ParcelCard key={parcel._id} trackingId={parcel.trackingId} destinationCity={parcel.destinationCity} weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status} charge={parcel.charge} onCancel={cancelParcel} />)}</div>
  </main>;
}
