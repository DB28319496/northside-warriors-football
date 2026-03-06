import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import styles from './Alumni.module.css';

const API = import.meta.env.VITE_API_URL || '';

export default function Alumni() {
  const [alumni, setAlumni] = useState([]);
  const [yearFilter, setYearFilter] = useState('all');

  useEffect(() => {
    fetch(`${API}/api/alumni`).then((r) => r.json()).then(setAlumni);
  }, []);

  const years = useMemo(() => {
    const set = new Set(alumni.map((a) => a.grad_year));
    return [...set].sort((a, b) => b - a);
  }, [alumni]);

  const filtered = useMemo(() => {
    if (yearFilter === 'all') return alumni;
    return alumni.filter((a) => a.grad_year === parseInt(yearFilter));
  }, [alumni, yearFilter]);

  const grouped = useMemo(() => {
    const groups = {};
    filtered.forEach((a) => {
      if (!groups[a.grad_year]) groups[a.grad_year] = [];
      groups[a.grad_year].push(a);
    });
    return Object.entries(groups).sort(([a], [b]) => parseInt(b) - parseInt(a));
  }, [filtered]);

  return (
    <PageTransition>
      <section className="page-header">
        <div className="container">
          <h1>Alumni</h1>
          <p>Past players who earned scholarships and continued their careers at the next level</p>
        </div>
      </section>

      <section className={styles.filters}>
        <div className="container">
          <div className={styles.filterRow}>
            <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
              <option value="all">All Classes</option>
              {years.map((y) => (
                <option key={y} value={y}>Class of {y}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className={styles.alumniSection}>
        <div className="container">
          {grouped.length === 0 ? (
            <div className={styles.empty}>
              <h2>No alumni listed yet</h2>
              <p>Check back soon for updates on our program's alumni.</p>
            </div>
          ) : (
            grouped.map(([year, yearAlumni]) => (
              <div key={year} className={styles.classGroup}>
                <div className={styles.classHeader}>
                  <h2>Class of {year}</h2>
                  <span className={styles.count}>
                    {yearAlumni.length} Alum{yearAlumni.length !== 1 ? 'ni' : ''}
                  </span>
                </div>
                <motion.div
                  className={styles.grid}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
                >
                  {yearAlumni.map((a) => (
                    <motion.div
                      key={a.id}
                      className={styles.card}
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: { opacity: 1, y: 0 },
                      }}
                    >
                      <div className={styles.cardHeader}>
                        <div className={styles.photo}>
                          {a.photo_url ? (
                            <img src={a.photo_url} alt={a.name} />
                          ) : (
                            <span>{a.name.split(' ').map((w) => w[0]).join('')}</span>
                          )}
                        </div>
                        <div className={styles.nameBlock}>
                          <h3>{a.name}</h3>
                          {a.position && <span className={styles.position}>{a.position}</span>}
                        </div>
                      </div>

                      <div className={styles.cardBody}>
                        {a.college && (
                          <div className={styles.collegeLine}>
                            <strong>{a.college}</strong>
                            {a.scholarship_type && (
                              <span className={styles.scholarship}>{a.scholarship_type}</span>
                            )}
                          </div>
                        )}

                        <div className={styles.details}>
                          {a.sport && a.sport !== 'Football' && (
                            <div className={styles.detail}><span>Sport:</span> {a.sport}</div>
                          )}
                          {a.major && (
                            <div className={styles.detail}><span>Major:</span> {a.major}</div>
                          )}
                          {a.hometown && (
                            <div className={styles.detail}><span>From:</span> {a.hometown}</div>
                          )}
                        </div>

                        {a.achievements && (
                          <p className={styles.achievements}>{a.achievements}</p>
                        )}

                        {a.highlight_link && (
                          <a
                            href={a.highlight_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.filmLink}
                          >
                            Watch Highlights
                          </a>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            ))
          )}
        </div>
      </section>
    </PageTransition>
  );
}
