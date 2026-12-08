import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

export default function AdminPanel() {
  const [hubs, setHubs] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadHubs = async () => {
    const result = await apiRequest('/api/v1/hubs');
    if (result.ok) setHubs(result.data.hubs);
    else setError(result.data.message);
  };

  useEffect(() => { loadHubs(); }, []);

  const toggleHub = async hub => {
    setMessage(''); setError('');
    const result = await apiRequest(`/api/v1/hubs/${hub._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isOperational: !hub.isOperational })
    });
    if (result.ok) {
      setMessage(`${result.data.hub.name} updated successfully`);
      await loadHubs();
    } else setError(result.data.message);
  };

  return <main className="page">
    <div className="page-heading"><div><small>Administration</small><h1>Admin Platform</h1></div></div>
    {message && <div className="success-box">{message}</div>}{error && <div className="error-box">{error}</div>}
    <section className="panel"><h2>Hub Management</h2><div className="hub-grid">
      {hubs.map(hub => <article className="hub-card" key={hub._id}>
        <h3>{hub.name}</h3><p>{hub.city} — {hub.pincode}</p>
        <span className={hub.isOperational ? 'operational' : 'non-operational'}>{hub.isOperational ? 'Operational' : 'Closed'}</span>
        <button className="primary-btn" onClick={() => toggleHub(hub)}>{hub.isOperational ? 'Mark Closed' : 'Mark Operational'}</button>
      </article>)}
    </div></section>
  </main>;
}
