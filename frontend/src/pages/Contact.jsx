import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import { useSite } from '../context/SiteContext';
import styles from './Contact.module.css';

const API_URL = import.meta.env.VITE_API_URL || '';

export default function Contact() {
  const { settings } = useSite();
  const [coaches, setCoaches] = useState([]);
  const [form, setForm] = useState({
    name: '', title: '', school: '', division: '',
    email: '', phone: '', playerInterest: '', message: '',
  });
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/api/coaches`).then((r) => r.json()).then(setCoaches);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Something went wrong');
      }

      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message || 'Failed to send. Please try email or phone instead.');
    }
  };

  return (
    <PageTransition>
      <section className="page-header">
        <div className="container">
          <h1>Contact Our Coaches</h1>
          <p>College coaches &mdash; reach out to us about any of our student-athletes</p>
        </div>
      </section>

      <section className={styles.contactSection}>
        <div className="container">
          <div className={styles.contactGrid}>
            {/* Contact Info */}
            <motion.div
              className={styles.infoCard}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2>Coaching Staff Contact Info</h2>

              {coaches.map((c, i) => (
                <div className={styles.contactDetail} key={i}>
                  <div className={styles.contactIcon}>
                    {c.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h3>{c.name} &mdash; {c.title || c.role}</h3>
                    <p className={styles.contactDesc}>{c.description || c.desc}</p>
                    {c.phone && <p><a href={`tel:${c.phone.replace(/\D/g, '')}`}>{c.phone}</a></p>}
                    <p><a href={`mailto:${c.email}`}>{c.email}</a></p>
                  </div>
                </div>
              ))}

              <div className={styles.contactDetail}>
                <div className={styles.contactIcon}>SA</div>
                <div>
                  <h3>School Address</h3>
                  <p>{settings.school_name || 'Northside High School'}<br />{settings.school_address || ''}</p>
                </div>
              </div>

              <div className={styles.contactDetail}>
                <div className={styles.contactIcon}>AD</div>
                <div>
                  <h3>Athletic Department</h3>
                  {settings.athletic_dept_phone && <p>Main Office: <a href={`tel:${settings.athletic_dept_phone.replace(/\D/g, '')}`}>{settings.athletic_dept_phone}</a></p>}
                  {settings.athletic_dept_email && <p><a href={`mailto:${settings.athletic_dept_email}`}>{settings.athletic_dept_email}</a></p>}
                </div>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              className={styles.formCard}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              {status === 'success' ? (
                <div className={styles.successMessage}>
                  <div className={styles.successIcon}>&#10003;</div>
                  <h3>Message Sent!</h3>
                  <p>Thank you for your interest in our student-athletes. Our coaching staff will respond within 24-48 hours.</p>
                  <button className="btn btn-primary" onClick={() => { setStatus('idle'); setForm({ name: '', title: '', school: '', division: '', email: '', phone: '', playerInterest: '', message: '' }); }}>
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <h2>Send Us a Message</h2>
                  <form onSubmit={handleSubmit}>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="name">Your Name *</label>
                        <input type="text" id="name" name="name" required value={form.name} onChange={handleChange} placeholder="Coach name" />
                      </div>
                      <div className="form-group">
                        <label htmlFor="title">Title / Position *</label>
                        <input type="text" id="title" name="title" required value={form.title} onChange={handleChange} placeholder="e.g. Recruiting Coordinator" />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="school">School / University *</label>
                        <input type="text" id="school" name="school" required value={form.school} onChange={handleChange} placeholder="University name" />
                      </div>
                      <div className="form-group">
                        <label htmlFor="division">Division</label>
                        <select id="division" name="division" value={form.division} onChange={handleChange}>
                          <option value="">Select Division</option>
                          <option value="D1 FBS">NCAA D-I FBS</option>
                          <option value="D1 FCS">NCAA D-I FCS</option>
                          <option value="D2">NCAA D-II</option>
                          <option value="D3">NCAA D-III</option>
                          <option value="NAIA">NAIA</option>
                          <option value="JUCO">JUCO</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="email">Email *</label>
                        <input type="email" id="email" name="email" required value={form.email} onChange={handleChange} placeholder="your@email.edu" />
                      </div>
                      <div className="form-group">
                        <label htmlFor="phone">Phone</label>
                        <input type="tel" id="phone" name="phone" value={form.phone} onChange={handleChange} placeholder="(555) 000-0000" />
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="playerInterest">Player(s) of Interest</label>
                      <input type="text" id="playerInterest" name="playerInterest" value={form.playerInterest} onChange={handleChange} placeholder="Player name(s) or positions you're looking at" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="message">Message *</label>
                      <textarea id="message" name="message" required value={form.message} onChange={handleChange} placeholder="Tell us what you're looking for, which players interest you, or any questions you have..." />
                    </div>

                    {status === 'error' && (
                      <div className={styles.errorMsg}>{errorMsg}</div>
                    )}

                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '14px' }}
                      disabled={status === 'sending'}
                    >
                      {status === 'sending' ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
