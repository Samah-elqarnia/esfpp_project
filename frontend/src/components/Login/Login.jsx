import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

export default function Login({ onNavigate }) {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      onNavigate('dashboard');
    }
  }, [user, onNavigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = await login(email.trim(), password);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setError('');
    onNavigate('dashboard');
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-branding">
          <div className="login-logo">E</div>
          <div>
            <h1>ESFPP Board</h1>
            <p>Connexion sécurisée</p>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@example.com"
              required
            />
          </label>

          <label>
            Mot de passe
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </label>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="btn-primary">Se connecter</button>
        </form>
      </div>
    </div>
  );
}
