import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useScrollPosition } from '../hooks/useScrollPosition';
import { useSite } from '../context/SiteContext';

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrollPosition(20);
  const { settings } = useSite();

  const closeMobile = () => setMobileOpen(false);
  const schoolName = settings.school_name || 'Northside High School';
  const teamName = settings.team_name || 'Warriors';
  const firstName = schoolName.split(' ')[0] || 'Northside';

  return (
    <>
      <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="container">
          <Link to="/" className="nav-brand" onClick={closeMobile}>
            {firstName} <span className="logo-accent">{teamName}</span>
          </Link>

          <div className="nav-links">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/roster">Roster</NavLink>
            <NavLink to="/schedule">Schedule</NavLink>
            <NavLink to="/alumni">Alumni</NavLink>
            <NavLink to="/contact" className="nav-cta">Contact Coaches</NavLink>
          </div>

          <button
            className={`hamburger${mobileOpen ? ' open' : ''}`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            <span /><span /><span />
          </button>
        </div>
      </nav>

      <div className={`mobile-nav${mobileOpen ? ' open' : ''}`}>
        <NavLink to="/" end onClick={closeMobile}>Home</NavLink>
        <NavLink to="/roster" onClick={closeMobile}>Roster</NavLink>
        <NavLink to="/schedule" onClick={closeMobile}>Schedule</NavLink>
        <NavLink to="/alumni" onClick={closeMobile}>Alumni</NavLink>
        <NavLink to="/contact" className="nav-cta" onClick={closeMobile}>Contact Coaches</NavLink>
      </div>

      <main>{children}</main>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col">
              <h3>{firstName} <span className="gold">{teamName}</span></h3>
              <p>{settings.program_description || 'Building champions on and off the field.'}</p>
            </div>
            <div className="footer-col">
              <h3>Quick Links</h3>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/roster">Roster</Link></li>
                <li><Link to="/schedule">Schedule</Link></li>
                <li><Link to="/alumni">Alumni</Link></li>
                <li><Link to="/contact">Contact</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>Roster</h3>
              <ul>
                <li><Link to="/roster?class=2026">Class of 2026</Link></li>
                <li><Link to="/roster?class=2027">Class of 2027</Link></li>
                <li><Link to="/roster?class=2028">Class of 2028</Link></li>
                <li><Link to="/roster?class=2029">Class of 2029</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>Contact</h3>
              <ul>
                <li><a href="mailto:coach@northsidewarriors.com">coach@northsidewarriors.com</a></li>
                <li><a href="tel:5551234567">(555) 123-4567</a></li>
                <li><Link to="/contact">Send a Message</Link></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} {firstName} {teamName} Football. All Rights Reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
