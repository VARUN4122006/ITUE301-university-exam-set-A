import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const [parcelId, setParcelId] = useState('');
  const [status, setStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const updateStatus = async event => {
    event.preventDefault(); setMessage(''); setError(''); setLoading(true);
    try {
      const identifier = parcelId.trim();
      const result = await apiRequest(`/api/v1/parcels/${encodeURIComponent(identifier)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      if (result.ok) {
        setMessage(`Parcel ${result.data.parcel.trackingId} updated to ${result.data.parcel.status}`);
      } else if (result.status === 401 || result.status === 403) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(result.data.message);
      }
    } catch (_error) {
      setError('Unable to update parcel status');
    } finally {
      setLoading(false);
    }
  };

  return <main className="page"><div className="page-heading"><div><small>Operations</small><h1>Agent Panel</h1></div></div>
    <section className="panel agent-panel"><h2>Update parcel status</h2><p>Enter the parcel tracking ID or MongoDB parcel ID, then select the next valid status.</p>
      {message && <div className="success-box">{message}</div>}{error && <div className="error-box">{error}</div>}
      <form onSubmit={updateStatus}><label>Tracking ID / Parcel ID<input value={parcelId} onChange={e => setParcelId(e.target.value)} placeholder="Example: SPMXE8G9QWM6730" required /></label>
        <label>Next status<select value={status} onChange={e => setStatus(e.target.value)}><option value="in-transit">in-transit</option><option value="out-for-delivery">out-for-delivery</option><option value="delivered">delivered</option></select></label>
        <button className="primary-btn" disabled={loading}>{loading ? 'Updating...' : 'Update Status'}</button>
      </form></section>
  </main>;
}
