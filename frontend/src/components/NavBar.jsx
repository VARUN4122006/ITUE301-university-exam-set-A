import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  return <nav className="navbar">
    <Link className="brand" to="/">Swift<span>Parcel</span></Link>
    {customer && <div className="nav-links">
      {role === 'customer' && <><Link to="/book">Book Parcel</Link><Link to="/my-parcels">My Parcels</Link></>}
      {role === 'agent' && <Link to="/agent">Delivery Agent</Link>}
      {role === 'admin' && <Link to="/admin">Admin Panel</Link>}
      <button className="logout-btn" onClick={handleLogout}>Logout</button>
    </div>}
  </nav>;
}
