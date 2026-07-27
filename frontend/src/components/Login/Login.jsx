import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

function IconMail() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function IconLock() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function IconEye() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconEyeOff() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

export default function Login({ onNavigate }) {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) onNavigate('dashboard');
  }, [user, onNavigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    onNavigate('dashboard');
  };

  return (
    <div className="lp-root">

      {/* ── LEFT PANEL ─────────────────────────────── */}
      <div className="lp-brand" aria-hidden="true">
        {/* Abstract geometric decorations */}
        <div className="lp-geo lp-geo--ring1" />
        <div className="lp-geo lp-geo--ring2" />
        <div className="lp-geo lp-geo--ring3" />
        <div className="lp-geo lp-geo--dot1" />
        <div className="lp-geo lp-geo--dot2" />

        <div className="lp-brand__content">
          {/* Logo mark */}
          <div className="lp-brand__logo">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <rect width="36" height="36" rx="10" fill="#C9A84C" fillOpacity=".15" />
              <path d="M10 26V10h8a6 6 0 0 1 0 12h-4v4H10Z" fill="#C9A84C" />
              <rect x="22" y="20" width="4" height="6" rx="1" fill="#C9A84C" fillOpacity=".6" />
            </svg>
          </div>

          {/* Platform name */}
          <h1 className="lp-brand__name">ESFPP Board</h1>
          <p className="lp-brand__tagline">
            Suivi pédagogique intelligent<br />pour une gestion efficace
          </p>

          {/* Divider line */}
          <div className="lp-brand__divider" />

          {/* Stats row */}
          <div className="lp-brand__stats">
            <div className="lp-stat">
              <span className="lp-stat__num">100%</span>
              <span className="lp-stat__lbl">Sécurisé</span>
            </div>
            <div className="lp-stat__sep" />
            <div className="lp-stat">
              <span className="lp-stat__num">Temps réel</span>
              <span className="lp-stat__lbl">Données live</span>
            </div>
            <div className="lp-stat__sep" />
            <div className="lp-stat">
              <span className="lp-stat__num">Multi-rôle</span>
              <span className="lp-stat__lbl">Admin / Staff</span>
            </div>
          </div>
        </div>

        {/* Institution footer */}
        <p className="lp-brand__institution">ENSET Mohammedia</p>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────── */}
      <div className="lp-form-panel">
        <div className="lp-form-wrap">

          {/* Form header */}
          <div className="lp-form-header">

            <h2 className="lp-form-title">Connexion</h2>
            <p className="lp-form-subtitle">Bienvenue, veuillez vous connecter</p>
          </div>

          {/* Form */}
          <form className="lp-form" onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <div className="lp-field">
              <label className="lp-label" htmlFor="lp-email">Adresse email</label>
              <div className="lp-input-wrap">
                <span className="lp-input-icon lp-input-icon--left"><IconMail /></span>
                <input
                  id="lp-email"
                  className="lp-input"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="votre.email@esfpp.ma"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="lp-field">
              <label className="lp-label" htmlFor="lp-password">Mot de passe</label>
              <div className="lp-input-wrap">
                <span className="lp-input-icon lp-input-icon--left"><IconLock /></span>
                <input
                  id="lp-password"
                  className="lp-input lp-input--pwd"
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="lp-input-icon lp-input-icon--right lp-eye-btn"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  tabIndex={0}
                >
                  {showPwd ? <IconEyeOff /> : <IconEye />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="lp-error" role="alert">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '1px' }}>
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className={`lp-submit${loading ? ' lp-submit--loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <span className="lp-spinner" />
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          {/* Footer note */}
          <p className="lp-footer-note">Plateforme réservée au personnel autorisé</p>
        </div>
      </div>
    </div>
  );
}
