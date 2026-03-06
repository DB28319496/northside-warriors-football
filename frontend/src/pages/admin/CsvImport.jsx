import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

const PLAYER_COLS = [
  'name','number','position','class_year','height','weight','age','hometown',
  'forty_yard','shuttle','three_cone_drill','vertical','broad_jump','bench_press','squat','power_clean',
  'track_100m','track_200m','gpa','sat_score','act_score','core_gpa','ncaa_eligible','intended_major',
  'highlight_link','highlight_note','coach_notes',
];

const ALUMNI_COLS = [
  'name','position','grad_year','hometown','college','college_logo_url',
  'scholarship_type','sport','major','achievements','highlight_link','notes',
];

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].split(',').map((v) => v.trim());
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = vals[idx] || ''; });
    rows.push(obj);
  }
  return { headers, rows };
}

const PLAYER_EXAMPLE = [
  'John Smith,7,QB,2026,6\'1",195,17,Dallas TX,4.55,4.21,7.05,34.5,9\'8",225,315,225,11.2,22.8,3.5,1100,24,3.4,true,Business,https://hudl.com/example,Varsity starter 2 years,Strong arm and great field vision',
  'Marcus Johnson,22,RB,2027,5\'10",185,16,Houston TX,4.48,4.15,6.95,36,10\'2",185,285,205,10.9,22.1,3.8,1200,26,3.7,true,Kinesiology,https://hudl.com/example2,Speed back with good hands,Breakout sophomore season',
];

const ALUMNI_EXAMPLE = [
  'David Williams,WR,2024,Fort Worth TX,University of Texas,Full Scholarship,Football,Communications,All-District 2 years / Team Captain,https://hudl.com/example,',
  'Chris Martinez,LB,2023,Arlington TX,Baylor University,Partial Scholarship,Football,Exercise Science,All-State Honorable Mention,https://hudl.com/example2,Currently starting',
];

function downloadTemplate(type) {
  const cols = type === 'players' ? PLAYER_COLS : ALUMNI_COLS;
  const examples = type === 'players' ? PLAYER_EXAMPLE : ALUMNI_EXAMPLE;
  const content = cols.join(',') + '\n' + examples.join('\n') + '\n';
  const blob = new Blob([content], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${type}_template.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const PLAYER_FIELD_GUIDE = [
  { field: 'name', desc: 'Full name', example: 'John Smith', required: true },
  { field: 'number', desc: 'Jersey number', example: '7' },
  { field: 'position', desc: 'Position abbreviation', example: 'QB, RB, WR, LB, etc.' },
  { field: 'class_year', desc: 'Graduation year', example: '2026' },
  { field: 'height', desc: 'Height', example: '6\'1"' },
  { field: 'weight', desc: 'Weight in lbs', example: '195' },
  { field: 'age', desc: 'Current age', example: '17' },
  { field: 'hometown', desc: 'City and state', example: 'Dallas TX' },
  { field: 'forty_yard', desc: '40-yard dash time (seconds)', example: '4.55' },
  { field: 'shuttle', desc: 'Shuttle time (seconds)', example: '4.21' },
  { field: 'three_cone_drill', desc: '3-cone drill time (seconds)', example: '7.05' },
  { field: 'vertical', desc: 'Vertical jump (inches)', example: '34.5' },
  { field: 'broad_jump', desc: 'Broad jump distance', example: '9\'8"' },
  { field: 'bench_press', desc: 'Bench press max (lbs)', example: '225' },
  { field: 'squat', desc: 'Squat max (lbs)', example: '315' },
  { field: 'power_clean', desc: 'Power clean max (lbs)', example: '225' },
  { field: 'track_100m', desc: '100m dash time (seconds)', example: '11.2' },
  { field: 'track_200m', desc: '200m dash time (seconds)', example: '22.8' },
  { field: 'gpa', desc: 'Overall GPA', example: '3.5' },
  { field: 'sat_score', desc: 'SAT score', example: '1100' },
  { field: 'act_score', desc: 'ACT score', example: '24' },
  { field: 'core_gpa', desc: 'NCAA Core GPA', example: '3.4' },
  { field: 'ncaa_eligible', desc: 'NCAA eligible (true/false)', example: 'true' },
  { field: 'intended_major', desc: 'Intended college major', example: 'Business' },
  { field: 'highlight_link', desc: 'Hudl or highlight film URL', example: 'https://hudl.com/...' },
  { field: 'highlight_note', desc: 'Note about highlights', example: 'Varsity starter 2 years' },
  { field: 'coach_notes', desc: 'Private coach notes', example: 'Strong arm and great vision' },
];

const ALUMNI_FIELD_GUIDE = [
  { field: 'name', desc: 'Full name', example: 'David Williams', required: true },
  { field: 'position', desc: 'Position played', example: 'WR' },
  { field: 'grad_year', desc: 'Graduation year', example: '2024' },
  { field: 'hometown', desc: 'City and state', example: 'Fort Worth TX' },
  { field: 'college', desc: 'College signed to', example: 'University of Texas' },
  { field: 'college_logo_url', desc: 'URL to college logo image', example: 'https://...' },
  { field: 'scholarship_type', desc: 'Type of scholarship', example: 'Full Scholarship, Partial Scholarship, Preferred Walk-On, Walk-On, Academic Scholarship' },
  { field: 'sport', desc: 'Sport (defaults to Football)', example: 'Football' },
  { field: 'major', desc: 'College major', example: 'Communications' },
  { field: 'achievements', desc: 'Awards and honors', example: 'All-District / Team Captain' },
  { field: 'highlight_link', desc: 'Highlight film URL', example: 'https://hudl.com/...' },
  { field: 'notes', desc: 'Additional notes', example: 'Currently starting' },
];

export default function CsvImport() {
  const { API, token } = useAuth();
  const [type, setType] = useState('players');
  const [parsed, setParsed] = useState(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResult(null);
    setError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      const data = parseCSV(ev.target.result);
      if (data.rows.length === 0) {
        setError('No data rows found in CSV');
        setParsed(null);
      } else {
        setParsed(data);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!parsed) return;
    setImporting(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`${API}/api/import/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ rows: parsed.rows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      setResult(data);
      setParsed(null);
    } catch (err) {
      setError(err.message);
    }
    setImporting(false);
  };

  const fieldGuide = type === 'players' ? PLAYER_FIELD_GUIDE : ALUMNI_FIELD_GUIDE;

  return (
    <div>
      <h1 className={styles.pageTitle}>CSV Import</h1>

      <div className={styles.formCard}>
        <div className="form-row">
          <div className="form-group">
            <label>Import Type</label>
            <select value={type} onChange={(e) => { setType(e.target.value); setParsed(null); setResult(null); setError(''); }}>
              <option value="players">Players</option>
              <option value="alumni">Alumni</option>
            </select>
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="button" className="btn btn-outline" style={{ color: 'var(--dark-gray)', borderColor: '#ccc' }} onClick={() => downloadTemplate(type)}>
              Download {type === 'players' ? 'Players' : 'Alumni'} Template
            </button>
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 16 }}>
          <label>Upload CSV File</label>
          <input type="file" accept=".csv,text/csv" onChange={handleFile} key={type} />
        </div>

        <details style={{ margin: '16px 0', fontSize: '0.85rem', color: 'var(--mid-gray)' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.95rem' }}>Column Guide &amp; Examples</summary>
          <p style={{ margin: '12px 0 8px', fontSize: '0.85rem' }}>
            Only <strong>name</strong> is required. All other columns are optional — leave them blank if you don't have the info yet.
            The template download includes 2 example rows to get you started.
          </p>
          <div className={styles.tableWrap} style={{ marginTop: 8 }}>
            <table className={styles.table} style={{ fontSize: '0.82rem' }}>
              <thead>
                <tr><th>Column</th><th>Description</th><th>Example</th></tr>
              </thead>
              <tbody>
                {fieldGuide.map((f) => (
                  <tr key={f.field}>
                    <td><strong>{f.field}</strong>{f.required ? ' *' : ''}</td>
                    <td>{f.desc}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{f.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        {parsed && (
          <div style={{ marginTop: 20 }}>
            <h3 style={{ marginBottom: 12, fontSize: '1rem', fontWeight: 700 }}>
              Preview ({parsed.rows.length} row{parsed.rows.length !== 1 ? 's' : ''})
            </h3>
            <div className={styles.tableWrap} style={{ maxHeight: 300, overflow: 'auto' }}>
              <table className={styles.table}>
                <thead>
                  <tr>{parsed.headers.map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {parsed.rows.slice(0, 10).map((row, i) => (
                    <tr key={i}>
                      {parsed.headers.map((h) => <td key={h}>{row[h]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {parsed.rows.length > 10 && (
              <p style={{ fontSize: '0.85rem', color: 'var(--mid-gray)', marginTop: 8 }}>
                Showing first 10 of {parsed.rows.length} rows
              </p>
            )}

            <div className={styles.formActions}>
              <button type="button" className="btn btn-primary" onClick={handleImport} disabled={importing}>
                {importing ? 'Importing...' : `Import ${parsed.rows.length} ${type}`}
              </button>
              <button type="button" className="btn btn-outline" style={{ color: 'var(--dark-gray)', borderColor: '#ccc' }} onClick={() => setParsed(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {error && <div className={styles.error}>{error}</div>}

        {result && (
          <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: 'var(--radius)', marginTop: 16, fontWeight: 600 }}>
            Successfully imported {result.imported} {type}!
          </div>
        )}
      </div>
    </div>
  );
}
