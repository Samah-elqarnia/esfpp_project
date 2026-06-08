import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, BookOpen, GraduationCap, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { mockKPIs, mockChartData, mockStudents } from '../../data/mockData';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Badge } from '../ui/Badge';
import './Dashboard.css';

const iconMap = {
  'Total Étudiants': <Users size={24} className="kpi-icon text-amber" />,
  'Professeurs Actifs': <GraduationCap size={24} className="kpi-icon text-blue" />,
  'Cours en cours': <BookOpen size={24} className="kpi-icon text-green" />,
  'Salles Occupées': <Clock size={24} className="kpi-icon text-orange" />
};

export default function Dashboard() {
  return (
    <div className="dashboard-container">
      <div className="kpi-grid">
        {mockKPIs.map((kpi, index) => (
          <Card key={index} className="kpi-card">
            <CardContent className="kpi-content">
              <div className="kpi-info">
                <p className="kpi-title">{kpi.title}</p>
                <h3 className="kpi-value">{kpi.value}</h3>
                <span className={`kpi-trend trend-${kpi.status}`}>
                  {kpi.trend}
                </span>
              </div>
              <div className="kpi-icon-wrapper">
                {iconMap[kpi.title]}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="dashboard-main-grid">
        <Card className="chart-card">
          <CardHeader>
            <CardTitle>Assiduité et Présence</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                  <Legend />
                  <Bar dataKey="presences" name="Présences" fill="var(--status-success)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="absences" name="Absences" fill="var(--status-danger)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="recent-card">
          <CardHeader>
            <CardTitle>Étudiants Récents</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Programme</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockStudents.slice(0, 4).map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.program}</TableCell>
                    <TableCell>
                      <Badge variant={student.status === 'Actif' ? 'success' : 'danger'}>
                        {student.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
