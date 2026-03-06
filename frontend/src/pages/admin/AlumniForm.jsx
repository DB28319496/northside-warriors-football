import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

export default function AlumniForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { API, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', position: '', grad_year: new Date().getFullYear(), photo_url: '',
    hometown: '', college: '', college_logo_url: '', scholarship_type: '',
    sport: 'Football', major: '', achievements: '', highlight_link: '', notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetch(`${API}/api/alumni/${id}`).then((r) => r.json()).then((data) => {
        if (data && !data.error) setForm(data);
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
    if (!form.name) { setError('Name is required'); return; }
    setSaving(true);
    setError('');

    try {
      const url = isEdit ? `${API}/api/alumni/${id}` : `${API}/api/alumni`;
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, grad_year: parseInt(form.grad_year) || new Date().getFullYear() }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      navigate('/admin/alumni');
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>{isEdit ? 'Edit Alumni' : 'Add Alumni'}</h1>
      <form onSubmit={handleSubmit} className={styles.formCard}>
        <h3 className={styles.sectionTitle}>Player Info</h3>
        <div className="form-row">
          <div className="form-group"><label>Name *</label><input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} required /></div>
          <div className="form-group"><label>Position</label><input type="text" value={form.position} onChange={(e) => set('position', e.target.value)} placeholder="e.g. QB, WR, LB" /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Graduation Year</label><input type="number" value={form.grad_year} onChange={(e) => set('grad_year', e.target.value)} /></div>
          <div className="form-group"><label>Hometown</label><input type="text" value={form.hometown} onChange={(e) => set('hometown', e.target.value)} /></div>
        </div>
        <div className="form-group">
          <label>Photo</label>
          <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
          {uploading && <small>Uploading...</small>}
          {form.photo_url && <small>Photo set</small>}
        </div>

        <h3 className={styles.sectionTitle}>College / Scholarship</h3>
        <div className="form-row">
          <div className="form-group"><label>College / University</label><input type="text" value={form.college} onChange={(e) => set('college', e.target.value)} placeholder="e.g. University of Alabama" /></div>
          <div className="form-group">
            <label>Scholarship Type</label>
            <select value={form.scholarship_type} onChange={(e) => set('scholarship_type', e.target.value)}>
              <option value="">Select...</option>
              <option value="Full Scholarship">Full Scholarship</option>
              <option value="Partial Scholarship">Partial Scholarship</option>
              <option value="Preferred Walk-On">Preferred Walk-On</option>
              <option value="Walk-On">Walk-On</option>
              <option value="Academic Scholarship">Academic Scholarship</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Sport</label><input type="text" value={form.sport} onChange={(e) => set('sport', e.target.value)} placeholder="Football" /></div>
          <div className="form-group"><label>Major / Field of Study</label><input type="text" value={form.major} onChange={(e) => set('major', e.target.value)} /></div>
        </div>

        <h3 className={styles.sectionTitle}>Additional Info</h3>
        <div className="form-group"><label>Achievements / Honors</label><textarea value={form.achievements} onChange={(e) => set('achievements', e.target.value)} placeholder="e.g. All-District, Team Captain, State Champion..." /></div>
        <div className="form-row">
          <div className="form-group"><label>Highlight Film Link</label><input type="url" value={form.highlight_link} onChange={(e) => set('highlight_link', e.target.value)} placeholder="https://hudl.com/..." /></div>
          <div className="form-group"><label>College Logo URL</label><input type="url" value={form.college_logo_url} onChange={(e) => set('college_logo_url', e.target.value)} placeholder="Optional" /></div>
        </div>
        <div className="form-group"><label>Notes</label><textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Any additional notes..." /></div>

        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.formActions}>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Alumni'}</button>
          <button type="button" className="btn btn-outline" style={{ color: 'var(--dark-gray)', borderColor: '#ccc' }} onClick={() => navigate('/admin/alumni')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
