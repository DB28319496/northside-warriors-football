import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

export default function CoachForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { API, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', title: '', phone: '', email: '', description: '', photo_url: '', sort_order: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetch(`${API}/api/coaches`).then((r) => r.json()).then((data) => {
        const coach = data.find((c) => c.id === parseInt(id));
        if (coach) setForm(coach);
      });
    }
  }, [id, API, isEdit]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch(`${API}/api/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (data.url) set('photo_url', data.url);
    } catch { /* ignore */ }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) { setError('Coach name is required'); return; }
    setSaving(true);
    setError('');

    try {
      const url = isEdit ? `${API}/api/coaches/${id}` : `${API}/api/coaches`;
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, sort_order: parseInt(form.sort_order) || 0 }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      navigate('/admin/coaches');
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>{isEdit ? 'Edit Coach' : 'Add Coach'}</h1>
      <form onSubmit={handleSubmit} className={styles.formCard}>
        <div className="form-row">
          <div className="form-group"><label>Name *</label><input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} required /></div>
          <div className="form-group"><label>Title</label><input type="text" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Head Coach" /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Phone</label><input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
          <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></div>
        </div>
        <div className="form-group"><label>Description</label><textarea value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Bio, experience, specialties..." /></div>
        <div className="form-row">
          <div className="form-group">
            <label>Photo</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
            {uploading && <small>Uploading...</small>}
            {form.photo_url && <small>Photo set</small>}
          </div>
          <div className="form-group"><label>Display Order</label><input type="number" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} /></div>
        </div>

        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.formActions}>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Coach'}</button>
          <button type="button" className="btn btn-outline" style={{ color: 'var(--dark-gray)', borderColor: '#ccc' }} onClick={() => navigate('/admin/coaches')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
