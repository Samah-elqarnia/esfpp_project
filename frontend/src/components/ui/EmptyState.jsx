import { FileX } from 'lucide-react';
import './EmptyState.css';

export function EmptyState({ title = 'Aucune donnée', description = 'Il n\'y a aucune donnée à afficher pour le moment.', icon: Icon = FileX }) {
  return (
    <div className="empty-state">
      <div className="empty-icon-wrapper">
        <Icon size={48} className="empty-icon" />
      </div>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-description">{description}</p>
    </div>
  );
}
