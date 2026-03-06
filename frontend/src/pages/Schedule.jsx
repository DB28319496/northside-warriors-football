import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import { useSite } from '../context/SiteContext';
import styles from './Schedule.module.css';

const API = import.meta.env.VITE_API_URL || '';

export default function Schedule() {
  const { settings } = useSite();
  const [schedule, setSchedule] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/schedule`).then((r) => r.json()).then(setSchedule);
  }, []);

  return (
    <PageTransition>
      <section className="page-header">
        <div className="container">
          <h1>{settings.team_season || '2025'} Season Schedule</h1>
          <p>Come watch our athletes compete</p>
        </div>
      </section>

      <section className={styles.scheduleSection}>
        <div className="container">
          {schedule.length === 0 ? (
            <p style={{ textAlign: 'center', padding: 40, color: 'var(--mid-gray)' }}>No games scheduled yet.</p>
          ) : (
            <motion.table
              className="schedule-table"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Date</th>
                  <th>Opponent</th>
                  <th>Location</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((game, i) => (
                  <motion.tr
                    key={game.id || i}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <td>{game.week}</td>
                    <td>{game.game_date}</td>
                    <td><strong>{game.opponent}</strong></td>
                    <td>
                      <span className={game.location === 'HOME' ? 'home-badge' : 'away-badge'}>
                        {game.location}
                      </span>
                    </td>
                    <td>
                      {game.result ? (
                        <span className={game.result.startsWith('W') ? 'result-win' : 'result-loss'}>
                          {game.result}
                        </span>
                      ) : '—'}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </motion.table>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
