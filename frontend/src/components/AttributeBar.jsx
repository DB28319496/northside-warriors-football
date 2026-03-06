import { motion } from 'framer-motion';
import styles from './AttributeBar.module.css';

export default function AttributeBar({ name, value }) {
  const level =
    value >= 90 ? 'excellent' :
    value >= 75 ? 'good' :
    value >= 60 ? 'average' : 'developing';

  const displayName = name
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase());

  return (
    <div className={styles.item}>
      <div className={styles.name}>{displayName}</div>
      <div className={styles.barBg}>
        <motion.div
          className={`${styles.bar} ${styles[level]}`}
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
      <div className={styles.rating}>{value}</div>
    </div>
  );
}
