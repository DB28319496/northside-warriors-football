import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

const SETTING_GROUPS = [
  {
    title: 'Team Branding',
    fields: [
      { key: 'team_name', label: 'Team Name', placeholder: 'Warriors' },
      { key: 'school_name', label: 'School Name', placeholder: 'Northside High School' },
      { key: 'logo_url', label: 'Logo URL', placeholder: 'https://...' },
    ],
  },
  {
    title: 'Colors',
    fields: [
      { key: 'primary_color', label: 'Primary Color', type: 'color' },
      { key: 'accent_color', label: 'Accent Color', type: 'color' },
      { key: 'gold_color', label: 'Secondary/Gold Color', type: 'color' },
    ],
  },
  {
    title: 'Team Stats (Home Page)',
    fields: [
      { key: 'player_count', label: 'Active Players' },
      { key: 'college_commits', label: 'College Commits' },
      { key: 'team_gpa', label: 'Team GPA' },
      { key: 'team_record', label: 'Team Record', placeholder: '9-2' },
      { key: 'team_season', label: 'Season Year', placeholder: '2025' },
    ],
  },
  {
    title: 'School Info',
    fields: [
      { key: 'school_address', label: 'School Address' },
      { key: 'athletic_dept_phone', label: 'Athletic Dept Phone' },
      { key: 'athletic_dept_email', label: 'Athletic Dept Email' },
    ],
  },
  {
    title: 'About Section',
    fields: [
      { key: 'program_description', label: 'Program Description', type: 'textarea' },
    ],
  },
];

export default function SiteSettings() {
  const { API, token } = useAuth();
  const [settings, setSettings] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/settings`)
      .then((r) => r.json())
      .then((data) => { setSettings(data); setLoading(false); });
  }, [API]);

  const set = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await fetch(`${API}/api/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1 className={styles.pageTitle}>Site Settings</h1>
      <form onSubmit={handleSubmit} className={styles.formCard}>
        {SETTING_GROUPS.map((group) => (
          <div key={group.title}>
            <h2 className={styles.formSection}>{group.title}</h2>
            <div className={group.fields.length <= 3 && !group.fields.some(f => f.type === 'textarea') ? styles.formGrid3 : undefined}>
              {group.fields.map((field) => (
                <div className="form-group" key={field.key}>
                  <label>{field.label}</label>
                  {field.type === 'textarea' ? (
                    <textarea value={settings[field.key] || ''} onChange={(e) => set(field.key, e.target.value)} placeholder={field.placeholder} />
                  ) : field.type === 'color' ? (
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input type="color" value={settings[field.key] || '#000000'} onChange={(e) => set(field.key, e.target.value)} style={{ width: 50, height: 40, padding: 2, cursor: 'pointer' }} />
                      <input type="text" value={settings[field.key] || ''} onChange={(e) => set(field.key, e.target.value)} style={{ flex: 1 }} />
                    </div>
                  ) : (
                    <input type="text" value={settings[field.key] || ''} onChange={(e) => set(field.key, e.target.value)} placeholder={field.placeholder} />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className={styles.formActions}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save All Settings'}
          </button>
          {saved && <span style={{ color: '#28a745', fontWeight: 700 }}>Settings saved!</span>}
        </div>
      </form>
    </div>
  );
}
