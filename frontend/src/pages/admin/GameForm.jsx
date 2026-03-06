import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

export default function GameForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { API, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ week: '', game_date: '', opponent: '', location: 'HOME', result: '', season: new Date().getFullYear() });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      fetch(`${API}/api/schedule`).then((r) => r.json()).then((data) => {
        const game = data.find((g) => g.id === parseInt(id));
        if (game) setForm(game);
      });
    }
  }, [id, API, isEdit]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.opponent) { setError('Opponent is required'); return; }
    setSaving(true);
    setError('');

    try {
      const url = isEdit ? `${API}/api/schedule/${id}` : `${API}/api/schedule`;
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, week: parseInt(form.week) || null, season: parseInt(form.season) }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      navigate('/admin/schedule');
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>{isEdit ? 'Edit Game' : 'Add Game'}</h1>
      <form onSubmit={handleSubmit} className={styles.formCard}>
        <div className={styles.formGrid3}>
          <div className="form-group"><label>Week</label><input type="number" value={form.week} onChange={(e) => set('week', e.target.value)} /></div>
          <div className="form-group"><label>Date</label><input type="text" value={form.game_date} onChange={(e) => set('game_date', e.target.value)} placeholder="e.g. Sep 5, 2025" /></div>
          <div className="form-group"><label>Season Year</label><input type="number" value={form.season} onChange={(e) => set('season', e.target.value)} /></div>
        </div>
        <div className={styles.formGrid3}>
          <div className="form-group"><label>Opponent *</label><input type="text" value={form.opponent} onChange={(e) => set('opponent', e.target.value)} required /></div>
          <div className="form-group">
            <label>Location</label>
            <select value={form.location} onChange={(e) => set('location', e.target.value)}>
              <option value="HOME">HOME</option>
              <option value="AWAY">AWAY</option>
              <option value="NEUTRAL">NEUTRAL</option>
            </select>
          </div>
          <div className="form-group"><label>Result</label><input type="text" value={form.result || ''} onChange={(e) => set('result', e.target.value)} placeholder="e.g. W 28-14" /></div>
        </div>

        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.formActions}>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Game'}</button>
          <button type="button" className="btn btn-outline" style={{ color: 'var(--dark-gray)', borderColor: '#ccc' }} onClick={() => navigate('/admin/schedule')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
