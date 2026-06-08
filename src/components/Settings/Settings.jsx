import { Save, User, Bell, Shield, Palette } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import './Settings.css';

export default function Settings() {
  return (
    <div className="settings-container">
      <div className="module-header">
        <h2>Paramètres de l'application</h2>
        <Button>
          <Save size={18} />
          Enregistrer
        </Button>
      </div>

      <div className="settings-layout">
        <aside className="settings-nav">
          <button className="settings-nav-item active">
            <User size={18} /> Profil
          </button>
          <button className="settings-nav-item">
            <Palette size={18} /> Apparence
          </button>
          <button className="settings-nav-item">
            <Bell size={18} /> Notifications
          </button>
          <button className="settings-nav-item">
            <Shield size={18} /> Sécurité
          </button>
        </aside>

        <div className="settings-content">
          <Card>
            <CardHeader>
              <CardTitle>Informations du Profil</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="form-layout">
                <div className="form-group">
                  <label>Nom complet</label>
                  <input type="text" className="form-input" defaultValue="Admin ESFPP" />
                </div>
                <div className="form-group">
                  <label>Email professionnel</label>
                  <input type="email" className="form-input" defaultValue="admin@esfpp.ma" />
                </div>
                <div className="form-group">
                  <label>Rôle</label>
                  <input type="text" className="form-input" defaultValue="Direction Pédagogique" disabled />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Préférences d'Apparence</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="settings-options">
                <div className="setting-row">
                  <div className="setting-info">
                    <h4>Mode Sombre</h4>
                    <p>Activer le thème sombre pour l'interface</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <h4>Animations réduites</h4>
                    <p>Désactiver les animations pour plus de performance</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
