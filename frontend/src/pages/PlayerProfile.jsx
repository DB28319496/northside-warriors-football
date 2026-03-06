import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import AttributeBar from '../components/AttributeBar';
import styles from './PlayerProfile.module.css';

const API = import.meta.env.VITE_API_URL || '';
const SITE_URL = 'https://northsidewarriorsfootball.netlify.app';

export default function PlayerProfile() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    fetch(`${API}/api/players/${id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => { setPlayer(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');
      const el = profileRef.current;
      const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#f4f4f8' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();
      if (pdfHeight <= pageHeight) {
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      } else {
        while (position < pdfHeight) {
          pdf.addImage(imgData, 'PNG', 0, -position, pdfWidth, pdfHeight);
          position += pageHeight;
          if (position < pdfHeight) pdf.addPage();
        }
      }
      pdf.save(`${player.name.replace(/\s+/g, '_')}_Profile.pdf`);
    } catch (err) {
      console.error('PDF export error:', err);
    }
    setExporting(false);
  };

  if (loading) {
    return <PageTransition><div className="page-header"><div className="container"><h1>Loading...</h1></div></div></PageTransition>;
  }

  if (!player) {
    return (
      <PageTransition>
        <section className="page-header">
          <div className="container">
            <h1>Player Not Found</h1>
            <p><Link to="/roster" style={{ color: 'var(--gold)' }}>Back to Roster</Link></p>
          </div>
        </section>
      </PageTransition>
    );
  }

  const pageTitle = `${player.name} - #${player.number} ${player.position} | Northside Warriors Football`;
  const pageDesc = `${player.name} | #${player.number} ${player.position} | Class of ${player.classYear} | ${player.height}, ${player.weight} lbs | Northside Warriors Football`;

  return (
    <PageTransition>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:type" content="profile" />
        <meta property="og:url" content={`${SITE_URL}/player/${id}`} />
        {player.photoUrl && <meta property="og:image" content={player.photoUrl} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        {player.photoUrl && <meta name="twitter:image" content={player.photoUrl} />}
      </Helmet>

      {/* Profile Header */}
      <div ref={profileRef}>
      <section className={styles.header}>
        <div className="container">
          <div className={styles.top}>
            <motion.div
              className={styles.photo}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              #{player.number}
            </motion.div>
            <div className={styles.info}>
              <h1>{player.name}</h1>
              <div className={styles.meta}>
                <span className={styles.metaItem}><strong>#{player.number}</strong> {player.position}</span>
                <span className={styles.metaItem}><strong>Class:</strong> {player.classYear}</span>
                <span className={styles.metaItem}><strong>Height:</strong> {player.height}</span>
                <span className={styles.metaItem}><strong>Weight:</strong> {player.weight} lbs</span>
                <span className={styles.metaItem}><strong>Age:</strong> {player.age}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Profile Body */}
      <section className={styles.body}>
        <div className="container">
          <div className={styles.grid}>
            {/* Main */}
            <div className={styles.main}>
              {/* Physical Measurables */}
              <ProfileSection title="Physical Measurables">
                <div className={styles.measurablesGrid}>
                  <MeasurableBox label="Height" value={player.height} />
                  <MeasurableBox label="Weight" value={`${player.weight} lbs`} />
                  <MeasurableBox label="Age" value={player.age} />
                  <MeasurableBox label="Bench Press" value={player.benchPress ? `${player.benchPress} lbs` : 'N/A'} />
                  <MeasurableBox label="Squat" value={player.squat ? `${player.squat} lbs` : 'N/A'} />
                  <MeasurableBox label="Power Clean" value={player.powerClean ? `${player.powerClean} lbs` : 'N/A'} />
                </div>
              </ProfileSection>

              {/* Athletic Testing */}
              <ProfileSection title="Athletic Testing & Speed">
                <div className={styles.measurablesGrid}>
                  <MeasurableBox label="40-Yard Dash" value={player.fortyYard ? `${player.fortyYard}s` : 'N/A'} />
                  <MeasurableBox label="Pro Shuttle" value={player.shuttle ? `${player.shuttle}s` : 'N/A'} />
                  <MeasurableBox label="3-Cone Drill" value={player.threeConeDrill ? `${player.threeConeDrill}s` : 'N/A'} />
                  <MeasurableBox label="Vertical Jump" value={player.vertical ? `${player.vertical}"` : 'N/A'} />
                  <MeasurableBox label="Broad Jump" value={player.broadJump || 'N/A'} />
                  <MeasurableBox label="100m Sprint" value={player.trackSpeed100m ? `${player.trackSpeed100m}s` : 'N/A'} />
                  <MeasurableBox label="200m Sprint" value={player.trackSpeed200m ? `${player.trackSpeed200m}s` : 'N/A'} />
                </div>
              </ProfileSection>

              {/* Coach Evaluation */}
              <ProfileSection title="Coach Evaluation & Attributes">
                <div className={styles.attributeList}>
                  {player.attributes && Object.entries(player.attributes).map(([key, val]) => (
                    <AttributeBar key={key} name={key} value={val} />
                  ))}
                </div>
              </ProfileSection>

              {/* Highlight Film */}
              <ProfileSection title="Highlight Film">
                <p style={{ color: 'var(--mid-gray)', marginBottom: 12 }}>
                  Watch this player's game film and highlight reel
                </p>
                {player.highlightLink ? (
                  <>
                    <a
                      href={player.highlightLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.highlightLink}
                    >
                      &#9654; Watch Highlight Tape
                    </a>
                    {player.highlightNote && (
                      <p className={styles.highlightNote}>{player.highlightNote}</p>
                    )}
                  </>
                ) : (
                  <p style={{ color: 'var(--mid-gray)' }}>No highlight film available yet.</p>
                )}
              </ProfileSection>
            </div>

            {/* Sidebar */}
            <div className={styles.sidebar}>
              {/* Quick Facts */}
              <ProfileSection title="Quick Facts">
                <div className={styles.quickFacts}>
                  <FactRow label="Position" value={player.position} />
                  <FactRow label="Class" value={player.classYear} />
                  <FactRow label="Height" value={player.height} />
                  <FactRow label="Weight" value={`${player.weight} lbs`} />
                  <FactRow label="40-Yard" value={player.fortyYard ? `${player.fortyYard}s` : 'N/A'} />
                  <FactRow label="Shuttle" value={player.shuttle ? `${player.shuttle}s` : 'N/A'} />
                  <FactRow label="Vertical" value={player.vertical ? `${player.vertical}"` : 'N/A'} />
                  <FactRow label="Hometown" value={player.hometown} />
                </div>
                {player.coachNotes && (
                  <div className={styles.coachNotes}>
                    <div className={styles.coachNotesLabel}>Coach's Notes</div>
                    <p>"{player.coachNotes}"</p>
                  </div>
                )}
              </ProfileSection>

              {/* Academics */}
              <ProfileSection title="Academics">
                <div className={styles.academics}>
                  <div className={styles.gpaDisplay}>{player.gpa}</div>
                  <div className={styles.gpaScale}>Cumulative GPA (4.0 Scale)</div>
                  <div className={styles.academicDetails}>
                    <AcademicRow label="Core GPA" value={player.coreGPA || 'N/A'} />
                    <AcademicRow label="SAT Score" value={player.satScore || 'Not Yet Taken'} />
                    <AcademicRow label="ACT Score" value={player.actScore || 'Not Yet Taken'} />
                    <AcademicRow label="NCAA Eligible" value={player.ncaaEligible ? 'Yes' : 'Pending'} />
                    <AcademicRow label="Intended Major" value={player.intendedMajor || 'Undecided'} />
                  </div>
                </div>
              </ProfileSection>

              {/* CTA */}
              <ProfileSection title="Interested?">
                <p style={{ color: 'var(--mid-gray)', marginBottom: 16, fontSize: '0.95rem', textAlign: 'center' }}>
                  Contact our coaching staff to learn more about this player.
                </p>
                <Link to="/contact" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
                  Contact Coaches
                </Link>
              </ProfileSection>
            </div>
          </div>
        </div>
      </section>
      </div>

      <div className="container" style={{ padding: '24px 0 48px', display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button onClick={handleExportPDF} className="btn btn-primary" disabled={exporting}>
          {exporting ? 'Generating PDF...' : 'Download Player Profile (PDF)'}
        </button>
        <button
          onClick={() => {
            const url = `${SITE_URL}/player/${id}`;
            navigator.clipboard.writeText(url);
            alert('Profile link copied to clipboard!');
          }}
          className="btn btn-outline"
          style={{ color: 'var(--dark-gray)', borderColor: '#ccc' }}
        >
          Copy Share Link
        </button>
      </div>
    </PageTransition>
  );
}

function ProfileSection({ title, children }) {
  return (
    <motion.div
      className={styles.section}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <h2>{title}</h2>
      {children}
    </motion.div>
  );
}

function MeasurableBox({ label, value }) {
  return (
    <div className={styles.measurableItem}>
      <div className={styles.measurableValue}>{value}</div>
      <div className={styles.measurableLabel}>{label}</div>
    </div>
  );
}

function FactRow({ label, value }) {
  return (
    <div className={styles.factRow}>
      <span className={styles.factLabel}>{label}</span>
      <span className={styles.factValue}>{String(value)}</span>
    </div>
  );
}

function AcademicRow({ label, value }) {
  return (
    <div className={styles.academicRow}>
      <span className={styles.factLabel}>{label}</span>
      <span className={styles.factValue}>{String(value)}</span>
    </div>
  );
}
