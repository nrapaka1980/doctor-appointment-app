import { NavLink, useNavigate } from 'react-router-dom';
import { useSession, signOut } from '../auth/client';

function Navbar() {
  const { data: session } = useSession();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          Sunrise Health Clinic
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Treatments
          </NavLink>
          <NavLink
            to="/my-appointments"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            My Appointments
          </NavLink>
          {session ? (
            <>
              <span className="nav-user">{session.user.name}</span>
              <button type="button" className="secondary-btn nav-signout" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/sign-in" className={({ isActive }) => (isActive ? 'active' : '')}>
                Sign in
              </NavLink>
              <NavLink to="/sign-up" className={({ isActive }) => (isActive ? 'active' : '')}>
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
