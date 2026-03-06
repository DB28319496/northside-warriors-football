import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

export default function CoachesAdmin() {
  const { API, token } = useAuth();
  const navigate = useNavigate();
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch(`${API}/api/coaches`)
      .then((r) => r.json())
      .then((data) => { setCoaches(data); setLoading(false); });
  };

  useEffect(load, [API]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}?`)) return;
    await fetch(`${API}/api/coaches/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    load();
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Coaches ({coaches.length})</h1>
        <Link to="/admin/coaches/new" className="btn btn-primary">+ Add Coach</Link>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Title</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {coaches.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td>{c.title}</td>
                <td>{c.phone}</td>
                <td>{c.email}</td>
                <td>
                  <div className={styles.actions}>
                    <button onClick={() => navigate(`/admin/coaches/${c.id}/edit`)} className={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(c.id, c.name)} className={styles.deleteBtn}>Delete</button>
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
