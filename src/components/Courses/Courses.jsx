import { Plus, Search, BookOpen, Clock, User, MoreHorizontal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../ui/Card';
import { Button } from '../ui/Button';
import { mockCourses } from '../../data/mockData';
import { Badge } from '../ui/Badge';
import './Courses.css';

export default function Courses() {
  return (
    <div className="courses-container">
      <div className="module-header">
        <div className="search-filter">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input type="text" placeholder="Rechercher un cours..." />
          </div>
        </div>
        <Button>
          <Plus size={18} />
          Nouveau cours
        </Button>
      </div>

      <div className="courses-grid">
        {mockCourses.map((course) => (
          <Card key={course.id} className="course-card">
            <CardHeader className="course-card-header">
              <div className="course-header-top">
                <Badge variant="primary">{course.program}</Badge>
                <button className="icon-btn"><MoreHorizontal size={20} /></button>
              </div>
              <CardTitle className="course-title">{course.name}</CardTitle>
            </CardHeader>
            <CardContent className="course-card-content">
              <div className="course-detail">
                <User size={16} className="text-muted" />
                <span>{course.instructor}</span>
              </div>
              <div className="course-detail">
                <Clock size={16} className="text-muted" />
                <span>{course.credits} Crédits (VHG: {course.credits * 10}h)</span>
              </div>
            </CardContent>
            <CardFooter className="course-card-footer">
              <Button variant="secondary" size="sm" className="full-width">
                Voir les détails
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
