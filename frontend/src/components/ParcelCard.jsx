import React from 'react';

const statusColors = {
  booked: '#2563eb', 'in-transit': '#f97316', 'out-for-delivery': '#9333ea', delivered: '#16a34a', cancelled: '#6b7280'
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return <article className="parcel-card">
    <div className="parcel-card-head">
      <div><small>Tracking ID</small><h3>{trackingId}</h3></div>
      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
    </div>
    <div className="parcel-grid">
      <div><small>Destination</small><strong>{destinationCity}</strong></div>
      <div><small>Weight</small><strong>{weightKg} kg</strong></div>
      <div><small>Service</small><strong>{serviceType}</strong></div>
      <div><small>Status</small><strong><span className="status-badge" style={{ background: statusColors[status] }}>{status}</span></strong></div>
      <div><small>Charge</small><strong>₹{charge}</strong></div>
    </div>
    {status === 'booked' && <button className="danger-btn" onClick={() => onCancel(trackingId)}>Cancel Parcel</button>}
  </article>;
}
