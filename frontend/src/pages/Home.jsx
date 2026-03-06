import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import AnimatedSection from '../components/AnimatedSection';
import { useSite } from '../context/SiteContext';
import styles from './Home.module.css';

const API = import.meta.env.VITE_API_URL || '';

const features = [
  { icon: "\uD83C\uDFC8", title: "Player Profiles", desc: "Complete profiles with height, weight, 40-yard dash, shuttle times, and more for every player on our roster.", link: "/roster" },
  { icon: "\uD83C\uDFC3", title: "Athletic Measurables", desc: "Verified track speeds, combine results, and strength numbers. Updated regularly throughout the season.", link: "/roster" },
  { icon: "\uD83C\uDF93", title: "Academics & Film", desc: "GPA, test scores, and direct links to each player's highlight tape and game film.", link: "/roster" },
  { icon: "\uD83D\uDCC8", title: "Scout Ratings", desc: "Coach evaluations of speed, strength, football IQ, coachability, work ethic, and leadership.", link: "/roster" },
  { icon: "\uD83D\uDCC5", title: "Browse by Class", desc: "Filter players by graduation year \u2014 Seniors, Juniors, Sophomores, and Freshmen all organized for easy browsing.", link: "/roster" },
  { icon: "\uD83D\uDCE7", title: "Contact Coaches", desc: "Reach out directly to our coaching staff about any player. Phone, email, or use our contact form.", link: "/contact" },
];

export default function Home() {
  const { settings } = useSite();
  const [staff, setStaff] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/coaches`).then((r) => r.json()).then(setStaff);
  }, []);

  const teamName = settings.team_name || 'Warriors';
  const schoolName = settings.school_name || 'Northside High School';
  const firstName = schoolName.split(' ')[0] || 'Northside';
  return (
    <PageTransition>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBg} />
        <div className="container">
          <motion.div
            className={styles.heroContent}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <h1>
              {firstName} <span className={styles.highlight}>{teamName}</span> Football
            </h1>
            <p className={styles.tagline}>
              Building champions on and off the field. Explore our roster, track player development, and connect with our coaching staff.
            </p>
            <div className={styles.heroButtons}>
              <Link to="/roster" className="btn btn-primary">View Roster</Link>
              <Link to="/contact" className="btn btn-outline">Contact Coaches</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <AnimatedSection className={styles.statsBar}>
        <div className="container">
          <div className={styles.statsGrid}>
            <StatItem number={settings.player_count || '85'} label="Active Players" />
            <StatItem number={settings.college_commits || '12'} label="College Commits" />
            <StatItem number={settings.team_gpa || '3.2'} label="Team GPA" />
            <StatItem number={settings.team_record || '9-2'} label={`${settings.team_season || '2025'} Record`} />
          </div>
        </div>
      </AnimatedSection>

      {/* About */}
      <AnimatedSection className={styles.aboutSection}>
        <div className="container">
          <div className={styles.aboutGrid}>
            <div className={styles.aboutText}>
              <h2>About Our Program</h2>
              <p>The Northside Warriors football program is committed to developing student-athletes who excel both on the field and in the classroom. Our coaching staff focuses on character, discipline, and athletic development.</p>
              <p>We take pride in preparing our players for the next level. Whether it's Division I, II, III, NAIA, or JUCO, we work closely with college coaches to help our athletes find the right fit for their academic and athletic futures.</p>
              <p>Every player on our roster has a complete recruiting profile with verified measurables, film, academic information, and coach evaluations to help college programs evaluate our athletes.</p>
              <Link to="/roster" className="btn btn-primary" style={{ marginTop: 20 }}>Explore Our Roster</Link>
            </div>
            <div className={styles.aboutImage}>
              <span>WARRIORS</span>
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* Features / Recruiting Hub */}
      <AnimatedSection className={styles.featuresSection}>
        <div className="container">
          <h2 className="section-title">Recruiting Hub</h2>
          <div className="accent-line" />
          <p className="section-subtitle">Everything college coaches need to evaluate our student-athletes</p>
          <div className={styles.featuresGrid}>
            {features.map((f, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -6, borderColor: 'var(--accent)' }}
                transition={{ duration: 0.2 }}
              >
                <Link to={f.link} className={styles.featureCard}>
                  <div className={styles.featureIcon}>{f.icon}</div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* Staff */}
      <AnimatedSection className={styles.staffSection}>
        <div className="container">
          <h2 className="section-title">Coaching Staff</h2>
          <div className="accent-line" />
          <p className="section-subtitle">Dedicated to developing the next generation of student-athletes</p>
          <div className={styles.staffGrid}>
            {staff.map((s, i) => (
              <motion.div
                className={styles.staffCard}
                key={i}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <div className={styles.staffPhoto}>
                  <span>{s.name.split(' ').map(w => w[0]).join('')}</span>
                </div>
                <div className={styles.staffInfo}>
                  <h3>{s.name}</h3>
                  <div className={styles.staffTitle}>{s.title}</div>
                  <p>{s.description || s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>
    </PageTransition>
  );
}

function StatItem({ number, label }) {
  return (
    <div className={styles.statItem}>
      <motion.div
        className={styles.statNumber}
        initial={{ scale: 0.5, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        {number}
      </motion.div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}
