import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import styles from './PlayerCard.module.css';

export default function PlayerCard({ player }) {
  return (
    <motion.div
      className={styles.card}
      whileHover={{ y: -6, boxShadow: '0 12px 40px rgba(0,0,0,0.18)' }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/player/${player.id}`} className={styles.link}>
        <div className={styles.header}>
          <div className={styles.number}>#{player.number}</div>
          <div className={styles.nameBlock}>
            <h3 className={styles.name}>{player.name}</h3>
            <span className={styles.position}>{player.position}</span>
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.statsRow}>
            <StatBox label="Height" value={player.height} />
            <StatBox label="Weight" value={player.weight} />
            <StatBox label="40 Yard" value={player.fortyYard ? `${player.fortyYard}s` : 'N/A'} />
          </div>
          <div className={styles.statsRow}>
            <StatBox label="GPA" value={player.gpa} />
            <StatBox label="Class" value={player.classYear} />
            <StatBox label="Vertical" value={player.vertical ? `${player.vertical}"` : 'N/A'} />
          </div>
        </div>

        <div className={styles.footer}>
          <span className={styles.btnProfile}>Full Profile</span>
          <Link
            to="/contact"
            className={styles.btnContact}
            onClick={(e) => e.stopPropagation()}
          >
            Contact Coach
          </Link>
        </div>
      </Link>
    </motion.div>
  );
}

function StatBox({ label, value }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue}>{value}</div>
    </div>
  );
}
