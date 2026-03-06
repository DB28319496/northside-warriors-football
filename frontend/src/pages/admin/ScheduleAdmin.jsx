import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

export default function ScheduleAdmin() {
  const { API, token } = useAuth();
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch(`${API}/api/schedule`)
      .then((r) => r.json())
      .then((data) => { setGames(data); setLoading(false); });
  };

  useEffect(load, [API]);

  const handleDelete = async (id, opponent) => {
    if (!confirm(`Delete game vs ${opponent}?`)) return;
    await fetch(`${API}/api/schedule/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    load();
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Schedule ({games.length} games)</h1>
        <Link to="/admin/schedule/new" className="btn btn-primary">+ Add Game</Link>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Wk</th>
              <th>Date</th>
              <th>Opponent</th>
              <th>Loc</th>
              <th>Result</th>
              <th>Season</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {games.map((g) => (
              <tr key={g.id}>
                <td>{g.week}</td>
                <td>{g.game_date}</td>
                <td><strong>{g.opponent}</strong></td>
                <td><span className={styles.badge}>{g.location}</span></td>
                <td>{g.result || '—'}</td>
                <td>{g.season}</td>
                <td>
                  <div className={styles.actions}>
                    <button onClick={() => navigate(`/admin/schedule/${g.id}/edit`)} className={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(g.id, g.opponent)} className={styles.deleteBtn}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
