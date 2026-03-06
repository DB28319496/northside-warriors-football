import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

const DEFAULT_ATTRS = {
  speed: 70, strength: 70, agility: 70, footballIQ: 70,
  leadership: 70, workEthic: 70, coachability: 70, competitiveness: 70,
};

const emptyPlayer = {
  name: '', number: '', position: '', classYear: 2027, height: '', weight: '', age: '',
  hometown: '', fortyYard: '', shuttle: '', threeConeDrill: '', vertical: '', broadJump: '',
  benchPress: '', squat: '', powerClean: '', trackSpeed100m: '', trackSpeed200m: '',
  gpa: '', satScore: '', actScore: '', coreGPA: '', ncaaEligible: true, intendedMajor: '',
  highlightLink: '', highlightNote: '', coachNotes: '', photoUrl: '',
  attributes: { ...DEFAULT_ATTRS },
};

export default function PlayerForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { API, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyPlayer);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetch(`${API}/api/players/${id}`)
        .then((r) => r.json())
        .then((data) => {
          setForm({
            ...data,
            attributes: data.attributes && Object.keys(data.attributes).length > 0
              ? data.attributes : { ...DEFAULT_ATTRS },
          });
        });
    }
  }, [id, API, isEdit]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setAttr = (key, value) => setForm((f) => ({ ...f, attributes: { ...f.attributes, [key]: parseInt(value) || 0 } }));

  const addAttribute = () => {
    const name = prompt('Enter attribute name (e.g. armStrength, hands, coverage):');
    if (name && !form.attributes[name]) {
      setAttr(name, 70);
    }
  };

  const removeAttribute = (key) => {
    const attrs = { ...form.attributes };
    delete attrs[key];
    setForm((f) => ({ ...f, attributes: attrs }));
  };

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
      if (data.url) set('photoUrl', data.url);
    } catch { /* ignore */ }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) { setError('Player name is required'); return; }
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      number: form.number ? parseInt(form.number) : null,
      classYear: parseInt(form.classYear),
      weight: form.weight ? parseInt(form.weight) : null,
      age: form.age ? parseInt(form.age) : null,
      fortyYard: form.fortyYard ? parseFloat(form.fortyYard) : null,
      shuttle: form.shuttle ? parseFloat(form.shuttle) : null,
      threeConeDrill: form.threeConeDrill ? parseFloat(form.threeConeDrill) : null,
      vertical: form.vertical ? parseFloat(form.vertical) : null,
      benchPress: form.benchPress ? parseInt(form.benchPress) : null,
      squat: form.squat ? parseInt(form.squat) : null,
      powerClean: form.powerClean ? parseInt(form.powerClean) : null,
      trackSpeed100m: form.trackSpeed100m ? parseFloat(form.trackSpeed100m) : null,
      trackSpeed200m: form.trackSpeed200m ? parseFloat(form.trackSpeed200m) : null,
      gpa: form.gpa ? parseFloat(form.gpa) : null,
      satScore: form.satScore ? parseInt(form.satScore) : null,
      actScore: form.actScore ? parseInt(form.actScore) : null,
      coreGPA: form.coreGPA ? parseFloat(form.coreGPA) : null,
    };

    try {
      const url = isEdit ? `${API}/api/players/${id}` : `${API}/api/players`;
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      navigate('/admin/players');
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const attrLabel = (key) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());

  return (
    <div>
      <h1 className={styles.pageTitle}>{isEdit ? 'Edit Player' : 'Add Player'}</h1>

      <form onSubmit={handleSubmit} className={styles.formCard}>
        {/* Basic Info */}
        <h2 className={styles.formSection}>Basic Info</h2>
        <div className={styles.formGrid3}>
          <div className="form-group">
            <label>Name *</label>
            <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Jersey Number</label>
            <input type="number" value={form.number} onChange={(e) => set('number', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Position</label>
            <select value={form.position} onChange={(e) => set('position', e.target.value)}>
              <option value="">Select</option>
              {['QB','RB','WR','TE','OL','DL','LB','CB','S','K','ATH'].map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.formGrid3}>
          <div className="form-group">
            <label>Class Year</label>
            <select value={form.classYear} onChange={(e) => set('classYear', e.target.value)}>
              <option value={2026}>2026 (Senior)</option>
              <option value={2027}>2027 (Junior)</option>
              <option value={2028}>2028 (Sophomore)</option>
              <option value={2029}>2029 (Freshman)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Height (e.g. 6'2")</label>
            <input type="text" value={form.height} onChange={(e) => set('height', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Weight (lbs)</label>
            <input type="number" value={form.weight} onChange={(e) => set('weight', e.target.value)} />
          </div>
        </div>
        <div className={styles.formGrid3}>
          <div className="form-group">
            <label>Age</label>
            <input type="number" value={form.age} onChange={(e) => set('age', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Hometown</label>
            <input type="text" value={form.hometown} onChange={(e) => set('hometown', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Photo</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
            {uploading && <small>Uploading...</small>}
            {form.photoUrl && <small>Photo set</small>}
          </div>
        </div>

        {/* Speed & Athletic Testing */}
        <h2 className={styles.formSection}>Speed & Athletic Testing</h2>
        <div className={styles.formGrid3}>
          <div className="form-group"><label>40-Yard Dash (sec)</label><input type="number" step="0.01" value={form.fortyYard} onChange={(e) => set('fortyYard', e.target.value)} /></div>
          <div className="form-group"><label>Pro Shuttle (sec)</label><input type="number" step="0.01" value={form.shuttle} onChange={(e) => set('shuttle', e.target.value)} /></div>
          <div className="form-group"><label>3-Cone Drill (sec)</label><input type="number" step="0.01" value={form.threeConeDrill} onChange={(e) => set('threeConeDrill', e.target.value)} /></div>
        </div>
        <div className={styles.formGrid3}>
          <div className="form-group"><label>Vertical Jump (in)</label><input type="number" step="0.5" value={form.vertical} onChange={(e) => set('vertical', e.target.value)} /></div>
          <div className="form-group"><label>Broad Jump (e.g. 9'6")</label><input type="text" value={form.broadJump} onChange={(e) => set('broadJump', e.target.value)} /></div>
          <div className="form-group"><label>100m Sprint (sec)</label><input type="number" step="0.01" value={form.trackSpeed100m} onChange={(e) => set('trackSpeed100m', e.target.value)} /></div>
        </div>
        <div className={styles.formGrid3}>
          <div className="form-group"><label>200m Sprint (sec)</label><input type="number" step="0.01" value={form.trackSpeed200m} onChange={(e) => set('trackSpeed200m', e.target.value)} /></div>
          <div className="form-group"><label>Bench Press (lbs)</label><input type="number" value={form.benchPress} onChange={(e) => set('benchPress', e.target.value)} /></div>
          <div className="form-group"><label>Squat (lbs)</label><input type="number" value={form.squat} onChange={(e) => set('squat', e.target.value)} /></div>
        </div>
        <div className={styles.formGrid3}>
          <div className="form-group"><label>Power Clean (lbs)</label><input type="number" value={form.powerClean} onChange={(e) => set('powerClean', e.target.value)} /></div>
        </div>

        {/* Academics */}
        <h2 className={styles.formSection}>Academics</h2>
        <div className={styles.formGrid3}>
          <div className="form-group"><label>GPA</label><input type="number" step="0.01" value={form.gpa} onChange={(e) => set('gpa', e.target.value)} /></div>
          <div className="form-group"><label>Core GPA</label><input type="number" step="0.01" value={form.coreGPA} onChange={(e) => set('coreGPA', e.target.value)} /></div>
          <div className="form-group"><label>SAT Score</label><input type="number" value={form.satScore} onChange={(e) => set('satScore', e.target.value)} /></div>
        </div>
        <div className={styles.formGrid3}>
          <div className="form-group"><label>ACT Score</label><input type="number" value={form.actScore} onChange={(e) => set('actScore', e.target.value)} /></div>
          <div className="form-group"><label>Intended Major</label><input type="text" value={form.intendedMajor} onChange={(e) => set('intendedMajor', e.target.value)} /></div>
          <div className="form-group">
            <label>NCAA Eligible</label>
            <select value={form.ncaaEligible ? 'yes' : 'no'} onChange={(e) => set('ncaaEligible', e.target.value === 'yes')}>
              <option value="yes">Yes</option>
              <option value="no">No / Pending</option>
            </select>
          </div>
        </div>

        {/* Film & Notes */}
        <h2 className={styles.formSection}>Highlight Film & Coach Notes</h2>
        <div className="form-row">
          <div className="form-group"><label>Highlight Link (Hudl, YouTube, etc.)</label><input type="url" value={form.highlightLink} onChange={(e) => set('highlightLink', e.target.value)} placeholder="https://www.hudl.com/..." /></div>
          <div className="form-group"><label>Highlight Description</label><input type="text" value={form.highlightNote} onChange={(e) => set('highlightNote', e.target.value)} /></div>
        </div>
        <div className="form-group">
          <label>Coach Notes</label>
          <textarea value={form.coachNotes} onChange={(e) => set('coachNotes', e.target.value)} placeholder="Evaluation notes for college coaches..." />
        </div>

        {/* Attributes */}
        <h2 className={styles.formSection}>
          Scout Attributes (0-100)
          <button type="button" className={styles.addAttrBtn} onClick={addAttribute}>+ Add Attribute</button>
        </h2>
        <div className={styles.attrsGrid}>
          {Object.entries(form.attributes).map(([key, val]) => (
            <div key={key} className={styles.attrInput}>
              <label>{attrLabel(key)}</label>
              <div className={styles.attrRow}>
                <input type="range" min="0" max="100" value={val} onChange={(e) => setAttr(key, e.target.value)} />
                <span className={styles.attrVal}>{val}</span>
                <button type="button" onClick={() => removeAttribute(key)} className={styles.removeAttrBtn} title="Remove">&times;</button>
              </div>
            </div>
          ))}
        </div>

        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.formActions}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Player'}
          </button>
          <button type="button" className="btn btn-outline" style={{ color: 'var(--dark-gray)', borderColor: '#ccc' }} onClick={() => navigate('/admin/players')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
