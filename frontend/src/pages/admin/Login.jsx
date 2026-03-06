import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Admin.module.css';

export default function Login() {
  const { login, setup, user, API } = useAuth();
  const navigate = useNavigate();
  const [isSetup, setIsSetup] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) { navigate('/admin'); return; }
    fetch(`${API}/api/auth/status`)
      .then((r) => r.json())
      .then((data) => { setIsSetup(!data.adminExists); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user, navigate, API]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isSetup) {
        await setup(username, password);
      } else {
        await login(username, password);
      }
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className={styles.loginPage}><p>Loading...</p></div>;

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>
        <h1>{isSetup ? 'Create Admin Account' : 'Admin Login'}</h1>
        {isSetup && (
          <p className={styles.setupNote}>
            Welcome! Create your admin account to manage the site.
          </p>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </div>
          {error && <div className={styles.error}>{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            {isSetup ? 'Create Account' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}
