import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './AdminLayout.module.css';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>Admin Panel</h2>
          <p>Logged in as <strong>{user?.username}</strong></p>
        </div>
        <nav className={styles.nav}>
          <NavLink to="/admin" end className={({ isActive }) => isActive ? styles.active : ''}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/players" className={({ isActive }) => isActive ? styles.active : ''}>
            Players
          </NavLink>
          <NavLink to="/admin/coaches" className={({ isActive }) => isActive ? styles.active : ''}>
            Coaches
          </NavLink>
          <NavLink to="/admin/schedule" className={({ isActive }) => isActive ? styles.active : ''}>
            Schedule
          </NavLink>
          <NavLink to="/admin/alumni" className={({ isActive }) => isActive ? styles.active : ''}>
            Alumni
          </NavLink>
          <NavLink to="/admin/import" className={({ isActive }) => isActive ? styles.active : ''}>
            CSV Import
          </NavLink>
          <NavLink to="/admin/settings" className={({ isActive }) => isActive ? styles.active : ''}>
            Site Settings
          </NavLink>
        </nav>
        <div className={styles.sidebarFooter}>
          <a href="/" target="_blank" rel="noopener noreferrer" className={styles.viewSite}>
            View Live Site
          </a>
          <button onClick={handleLogout} className={styles.logoutBtn}>Log Out</button>
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
