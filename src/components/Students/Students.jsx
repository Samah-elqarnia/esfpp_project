import { useState } from 'react';
import { Plus, Search, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { mockStudents } from '../../data/mockData';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Modal } from '../ui/Modal';
import './Students.css';

export default function Students() {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState(mockStudents);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteClick = (student) => {
    setStudentToDelete(student);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (studentToDelete) {
      setStudents(students.filter(s => s.id !== studentToDelete.id));
    }
  };

  return (
    <div className="students-container">
      <div className="module-header">
        <div className="search-filter">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un étudiant..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus size={18} />
          Ajouter
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom de l'étudiant</TableHead>
                <TableHead>Programme</TableHead>
                <TableHead>Année</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.program}</TableCell>
                    <TableCell>{student.year}</TableCell>
                    <TableCell className="text-muted">{student.email}</TableCell>
                    <TableCell>
                      <Badge variant={student.status === 'Actif' ? 'success' : 'danger'}>
                        {student.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right actions-cell">
                      <button className="action-btn"><Edit2 size={16} /></button>
                      <button className="action-btn danger" onClick={() => handleDeleteClick(student)}><Trash2 size={16} /></button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan="6" className="text-center py-4">Aucun étudiant trouvé.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Supprimer l'étudiant"
        message={`Êtes-vous sûr de vouloir supprimer l'étudiant ${studentToDelete?.name} ? Cette action est irréversible.`}
        confirmText="Supprimer"
      />

      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Ajouter un étudiant">
        <div className="form-layout">
          <div className="form-group">
            <label>Nom complet</label>
            <input type="text" className="form-input" placeholder="Ex: Jean Dupont" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" className="form-input" placeholder="Ex: jean@esfpp.ma" />
          </div>
          <div className="form-group">
            <label>Programme</label>
            <select className="form-input">
              <option>Développement Informatique</option>
              <option>Gestion des Entreprises</option>
              <option>Réseaux et Systèmes</option>
            </select>
          </div>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>Annuler</Button>
            <Button onClick={() => setIsAddModalOpen(false)}>Enregistrer</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
