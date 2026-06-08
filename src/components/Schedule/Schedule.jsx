import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import './Schedule.css';

const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const timeSlots = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];

const mockEvents = [
  { id: 1, day: 0, start: 0, duration: 2, title: 'Algorithmique', room: 'Salle 101', type: 'lecture' },
  { id: 2, day: 1, start: 1, duration: 2, title: 'Bases de Données', room: 'Lab 1', type: 'tp' },
  { id: 3, day: 2, start: 3, duration: 2, title: 'Comptabilité', room: 'Salle 203', type: 'lecture' },
  { id: 4, day: 4, start: 0, duration: 4, title: 'Projet Fin d\'Études', room: 'Lab 2', type: 'project' },
];

export default function Schedule() {
  return (
    <div className="schedule-container">
      <div className="module-header">
        <div className="schedule-nav">
          <Button variant="secondary" className="icon-only"><ChevronLeft size={20} /></Button>
          <h3 className="current-week">Semaine du 12 Oct 2026</h3>
          <Button variant="secondary" className="icon-only"><ChevronRight size={20} /></Button>
        </div>
        <div className="schedule-actions">
          <Button variant="secondary">
            <CalendarIcon size={18} />
            Aujourd'hui
          </Button>
          <Button>Nouvel Événement</Button>
        </div>
      </div>

      <Card className="calendar-card">
        <CardContent className="calendar-content">
          <div className="calendar-grid">
            <div className="time-col">
              <div className="calendar-cell header-cell"></div>
              {timeSlots.map((time, i) => (
                <div key={i} className="calendar-cell time-cell">
                  <span>{time}</span>
                </div>
              ))}
            </div>
            
            <div className="days-wrapper">
              <div className="days-header">
                {days.map((day, i) => (
                  <div key={i} className="calendar-cell header-cell">
                    {day}
                  </div>
                ))}
              </div>
              <div className="days-grid">
                {days.map((_, dayIndex) => (
                  <div key={dayIndex} className="day-col">
                    {timeSlots.map((_, timeIndex) => (
                      <div key={timeIndex} className="calendar-cell grid-cell"></div>
                    ))}
                    
                    {/* Render Events for this day */}
                    {mockEvents.filter(e => e.day === dayIndex).map(event => (
                      <div 
                        key={event.id} 
                        className={`event-card event-${event.type}`}
                        style={{
                          top: `${(event.start / timeSlots.length) * 100}%`,
                          height: `${(event.duration / timeSlots.length) * 100}%`,
                        }}
                      >
                        <div className="event-title">{event.title}</div>
                        <div className="event-room">{event.room}</div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
