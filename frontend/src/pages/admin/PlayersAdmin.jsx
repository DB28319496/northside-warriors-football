import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

const CLASS_LABELS = { 2026: 'SR', 2027: 'JR', 2028: 'SO', 2029: 'FR' };

export default function PlayersAdmin() {
  const { API, token } = useAuth();
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(new Set());

  const load = () => {
    fetch(`${API}/api/players`)
      .then((r) => r.json())
      .then((data) => { setPlayers(data); setLoading(false); setSelected(new Set()); });
  };

  useEffect(load, [API]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
    await fetch(`${API}/api/players/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    load();
  };

  const handleBulkDelete = async () => {
    if (selected.size === 0) return;
    if (!confirm(`Delete ${selected.size} selected player(s)? This cannot be undone.`)) return;
    await fetch(`${API}/api/players/bulk-delete`, {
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
    if (selected.size === players.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(players.map((p) => p.id)));
    }
  };

  const movePlayer = async (index, direction) => {
    const newPlayers = [...players];
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= newPlayers.length) return;
    [newPlayers[index], newPlayers[swapIndex]] = [newPlayers[swapIndex], newPlayers[index]];
    setPlayers(newPlayers);
    await fetch(`${API}/api/players/reorder`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ order: newPlayers.map((p) => p.id) }),
    });
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Players ({players.length})</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {selected.size > 0 && (
            <button onClick={handleBulkDelete} className="btn" style={{ background: '#d32f2f', color: '#fff' }}>
              Delete Selected ({selected.size})
            </button>
          )}
          <Link to="/admin/players/new" className="btn btn-primary">+ Add Player</Link>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: 36 }}>
                <input type="checkbox" checked={selected.size === players.length && players.length > 0} onChange={toggleAll} />
              </th>
              <th style={{ width: 60 }}>Order</th>
              <th>#</th>
              <th>Name</th>
              <th>Pos</th>
              <th>Class</th>
              <th>Height</th>
              <th>Weight</th>
              <th>40 Yd</th>
              <th>GPA</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p, i) => (
              <tr key={p.id} style={selected.has(p.id) ? { background: '#e3f2fd' } : {}}>
                <td>
                  <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggleSelect(p.id)} />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 2 }}>
                    <button onClick={() => movePlayer(i, -1)} disabled={i === 0} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1rem', opacity: i === 0 ? 0.3 : 1 }} title="Move up">&#9650;</button>
                    <button onClick={() => movePlayer(i, 1)} disabled={i === players.length - 1} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1rem', opacity: i === players.length - 1 ? 0.3 : 1 }} title="Move down">&#9660;</button>
                  </div>
                </td>
                <td>{p.number}</td>
                <td><strong>{p.name}</strong></td>
                <td><span className={styles.badge}>{p.position}</span></td>
                <td>{p.classYear} {CLASS_LABELS[p.classYear] || ''}</td>
                <td>{p.height}</td>
                <td>{p.weight}</td>
                <td>{p.fortyYard || '—'}</td>
                <td>{p.gpa || '—'}</td>
                <td>
                  <div className={styles.actions}>
                    <button onClick={() => navigate(`/admin/players/${p.id}/edit`)} className={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(p.id, p.name)} className={styles.deleteBtn}>Delete</button>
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
