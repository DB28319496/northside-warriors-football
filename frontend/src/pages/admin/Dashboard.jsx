import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

export default function Dashboard() {
  const { API, token } = useAuth();
  const [stats, setStats] = useState({ players: 0, coaches: 0, games: 0, alumni: 0 });

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/players`).then((r) => r.json()),
      fetch(`${API}/api/coaches`).then((r) => r.json()),
      fetch(`${API}/api/schedule`).then((r) => r.json()),
      fetch(`${API}/api/alumni`).then((r) => r.json()),
    ]).then(([players, coaches, schedule, alumni]) => {
      setStats({ players: players.length, coaches: coaches.length, games: schedule.length, alumni: alumni.length });
    });
  }, [API]);

  return (
    <div>
      <h1 className={styles.pageTitle}>Dashboard</h1>

      <div className={styles.statsGrid}>
        <Link to="/admin/players" className={styles.statCard}>
          <div className={styles.statNumber}>{stats.players}</div>
          <div className={styles.statLabel}>Players</div>
        </Link>
        <Link to="/admin/coaches" className={styles.statCard}>
          <div className={styles.statNumber}>{stats.coaches}</div>
          <div className={styles.statLabel}>Coaches</div>
        </Link>
        <Link to="/admin/schedule" className={styles.statCard}>
          <div className={styles.statNumber}>{stats.games}</div>
          <div className={styles.statLabel}>Games</div>
        </Link>
        <Link to="/admin/alumni" className={styles.statCard}>
          <div className={styles.statNumber}>{stats.alumni}</div>
          <div className={styles.statLabel}>Alumni</div>
        </Link>
      </div>

      <div className={styles.quickActions}>
        <h2>Quick Actions</h2>
        <div className={styles.actionGrid}>
          <Link to="/admin/players/new" className={styles.actionCard}>
            <span className={styles.actionIcon}>+</span>
            <span>Add Player</span>
          </Link>
          <Link to="/admin/coaches/new" className={styles.actionCard}>
            <span className={styles.actionIcon}>+</span>
            <span>Add Coach</span>
          </Link>
          <Link to="/admin/schedule/new" className={styles.actionCard}>
            <span className={styles.actionIcon}>+</span>
            <span>Add Game</span>
          </Link>
          <Link to="/admin/alumni/new" className={styles.actionCard}>
            <span className={styles.actionIcon}>+</span>
            <span>Add Alumni</span>
          </Link>
          <Link to="/admin/import" className={styles.actionCard}>
            <span className={styles.actionIcon}>&#8593;</span>
            <span>CSV Import</span>
          </Link>
          <Link to="/admin/settings" className={styles.actionCard}>
            <span className={styles.actionIcon}>&#9881;</span>
            <span>Site Settings</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
