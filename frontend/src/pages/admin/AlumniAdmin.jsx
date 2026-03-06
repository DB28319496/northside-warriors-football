import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

export default function AlumniAdmin() {
  const { API, token } = useAuth();
  const navigate = useNavigate();
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(new Set());

  const load = () => {
    fetch(`${API}/api/alumni`)
      .then((r) => r.json())
      .then((data) => { setAlumni(data); setLoading(false); setSelected(new Set()); });
  };

  useEffect(load, [API]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}?`)) return;
    await fetch(`${API}/api/alumni/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    load();
  };

  const handleBulkDelete = async () => {
    if (selected.size === 0) return;
    if (!confirm(`Delete ${selected.size} selected alumni? This cannot be undone.`)) return;
    await fetch(`${API}/api/alumni/bulk-delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ids: [...selected] }),
    });
    load();
  };

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === alumni.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(alumni.map((a) => a.id)));
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Alumni ({alumni.length})</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {selected.size > 0 && (
            <button onClick={handleBulkDelete} className="btn" style={{ background: '#d32f2f', color: '#fff' }}>
              Delete Selected ({selected.size})
            </button>
          )}
          <Link to="/admin/alumni/new" className="btn btn-primary">+ Add Alumni</Link>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: 36 }}>
                <input type="checkbox" checked={selected.size === alumni.length && alumni.length > 0} onChange={toggleAll} />
              </th>
              <th>Name</th>
              <th>Position</th>
              <th>Class</th>
              <th>College</th>
              <th>Scholarship</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {alumni.map((a) => (
              <tr key={a.id} style={selected.has(a.id) ? { background: '#e3f2fd' } : {}}>
                <td>
                  <input type="checkbox" checked={selected.has(a.id)} onChange={() => toggleSelect(a.id)} />
                </td>
                <td><strong>{a.name}</strong></td>
                <td>{a.position}</td>
                <td>{a.grad_year}</td>
                <td>{a.college}</td>
                <td>{a.scholarship_type}</td>
                <td>
                  <div className={styles.actions}>
                    <button onClick={() => navigate(`/admin/alumni/${a.id}/edit`)} className={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(a.id, a.name)} className={styles.deleteBtn}>Delete</button>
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
