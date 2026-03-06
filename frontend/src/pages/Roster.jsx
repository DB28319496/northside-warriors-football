import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import PlayerCard from '../components/PlayerCard';
import styles from './Roster.module.css';

const API = import.meta.env.VITE_API_URL || '';

const CLASS_LABELS = {
  2026: 'Seniors',
  2027: 'Juniors',
  2028: 'Sophomores',
  2029: 'Freshmen',
};

const POSITIONS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'CB', 'S', 'K', 'ATH'];

export default function Roster() {
  const [searchParams] = useSearchParams();
  const initialClass = searchParams.get('class') || 'all';

  const [players, setPlayers] = useState([]);
  const [classFilter, setClassFilter] = useState(initialClass);
  const [posFilter, setPosFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch(`${API}/api/players`).then((r) => r.json()).then(setPlayers);
  }, []);

  const filtered = useMemo(() => {
    return players.filter((p) => {
      const matchClass = classFilter === 'all' || p.classYear === parseInt(classFilter);
      const matchPos = posFilter === 'all' || p.position === posFilter;
      const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
      return matchClass && matchPos && matchSearch;
    });
  }, [players, classFilter, posFilter, search]);

  const grouped = useMemo(() => {
    const groups = {};
    filtered.forEach((p) => {
      if (!groups[p.classYear]) groups[p.classYear] = [];
      groups[p.classYear].push(p);
    });
    return Object.entries(groups).sort(([a], [b]) => parseInt(a) - parseInt(b));
  }, [filtered]);

  return (
    <PageTransition>
      <section className="page-header">
        <div className="container">
          <h1>Team Roster</h1>
          <p>Click any player to view their full recruiting profile</p>
        </div>
      </section>

      <section className={styles.filters}>
        <div className="container">
          <div className={styles.filterRow}>
            <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
              <option value="all">All Classes</option>
              <option value="2026">Class of 2026 (Seniors)</option>
              <option value="2027">Class of 2027 (Juniors)</option>
              <option value="2028">Class of 2028 (Sophomores)</option>
              <option value="2029">Class of 2029 (Freshmen)</option>
            </select>
            <select value={posFilter} onChange={(e) => setPosFilter(e.target.value)}>
              <option value="all">All Positions</option>
              {POSITIONS.map((pos) => (
                <option key={pos} value={pos}>{pos}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </div>
      </section>

      <section className={styles.rosterSection}>
        <div className="container">
          {grouped.length === 0 ? (
            <div className={styles.empty}>
              <h2>No players found</h2>
              <p>Try adjusting your filters or search.</p>
            </div>
          ) : (
            grouped.map(([year, yearPlayers]) => (
              <div key={year} className={styles.classGroup}>
                <div className={styles.classHeader}>
                  <h2>Class of {year} &mdash; {CLASS_LABELS[year] || ''}</h2>
                  <span className={styles.playerCount}>
                    {yearPlayers.length} Player{yearPlayers.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <motion.div
                  className={styles.playerGrid}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={{
                    visible: { transition: { staggerChildren: 0.08 } },
                  }}
                >
                  {yearPlayers.map((p) => (
                    <motion.div
                      key={p.id}
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: { opacity: 1, y: 0 },
                      }}
                    >
                      <PlayerCard player={p} />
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
