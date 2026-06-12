import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatsCard from '../components/shared/StatsCard';
import StudentTable from '../components/shared/StudentTable';
import SearchInput from '../components/ui/SearchInput';
import Button from '../components/ui/Button';
import { studentService } from '../services/studentService';
import { facultyService } from '../services/facultyService';
import { Link } from 'react-router-dom';

const BATCHES = ['All Batches', 'Batch 2021', 'Batch 2022', 'Batch 2023', 'Batch 2024'];
const YEARS = ['All Years', 'Year 1', 'Year 2', 'Year 3', 'Year 4'];

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [batch, setBatch] = useState('All Batches');
  const [year, setYear] = useState('All Years');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 10;

  const [facultyList, setFacultyList] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadFaculty, setUploadFaculty] = useState('');

  const [formData, setFormData] = useState({
    name: '', studentId: '', email: '', batch: 'Batch 2024', year: 'Year 1', department: 'Computer Science', assignedFaculty: ''
  });

  useEffect(() => {
    fetchStudents();
    fetchFaculty();
  }, [page, batch, year]);

  async function fetchFaculty() {
    try {
      const res = await facultyService.getAll();
      setFacultyList(res.data.faculty || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchStudents() {
    setLoading(true);
    try {
      const params = { page, limit: PAGE_SIZE };
      if (batch !== 'All Batches') params.batch = batch;
      if (year !== 'All Years') params.year = year;
      const res = await studentService.getAll(params);
      setStudents(res.data.students || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = students.filter(s =>
    !search ||
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.studentId?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const openAddModal = () => {
    setSelectedStudent(null);
    setFormData({ name: '', studentId: '', email: '', batch: 'Batch 2024', year: 'Year 1', department: 'Computer Science', assignedFaculty: '' });
    setShowAddModal(true);
  };

  const openEditModal = (student) => {
    setSelectedStudent(student);
    setFormData({
      name: student.name || '',
      studentId: student.studentId || '',
      email: student.email || '',
      batch: student.batch || 'Batch 2024',
      year: student.year || 'Year 1',
      department: student.department || 'Computer Science',
      assignedFaculty: student.assignedFaculty?.[0] || ''
    });
    setShowAddModal(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (selectedStudent) {
        await studentService.update(selectedStudent._id, formData);
      } else {
        await studentService.create(formData);
      }
      setShowAddModal(false);
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return alert('Please select a file');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      if (uploadFaculty) fd.append('assignedFaculty', uploadFaculty);
      await studentService.bulkUpload(fd);
      setShowBulkModal(false);
      setUploadFile(null);
      setUploadFaculty('');
      fetchStudents();
      alert('Bulk upload successful');
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Student Management">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Enrolled" value={total || '1,284'} icon="group" color="primary" />
        <StatsCard label="At Academic Risk" value="42" icon="warning" color="error" />
        <StatsCard label="New Registrations" value="156" icon="person_add" color="success" />
        <StatsCard label="Avg. Attendance" value="94.2%" icon="event_available" color="neutral" />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
        <div className="md:col-span-6">
          <SearchInput
            placeholder="Search by Student Name or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <select value={batch} onChange={e => { setBatch(e.target.value); setPage(1); }} className="input-field">
            {BATCHES.map(b => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <select value={year} onChange={e => { setYear(e.target.value); setPage(1); }} className="input-field">
            {YEARS.map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <Button icon="upload_file" variant="secondary" className="w-full" onClick={() => setShowBulkModal(true)}>Bulk Upload</Button>
        </div>
      </div>

      {/* Student Table */}
      <StudentTable students={filtered} loading={loading} onAction={openEditModal} />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between px-4 py-3 bg-surface border-t border-outline-variant rounded-xl">
          <span className="text-body-sm text-on-surface-variant">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} students
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="p-2 rounded-lg border border-outline-variant hover:bg-surface-container-low disabled:opacity-40"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-lg text-label-md font-medium ${page === p ? 'bg-primary text-on-primary' : 'hover:bg-surface-container-low'}`}
                >
                  {p}
                </button>
              );
            })}
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}
              className="p-2 rounded-lg border border-outline-variant hover:bg-surface-container-low disabled:opacity-40"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <button 
        onClick={openAddModal}
        className="fixed right-6 bottom-20 md:bottom-8 z-50 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
        <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>add</span>
      </button>

      {/* Add / Edit Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl animate-fadeIn p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-headline-sm font-headline-sm mb-4">{selectedStudent ? 'Edit Student' : 'Add New Student'}</h2>
            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-sm text-on-surface-variant mb-1">Student ID</label>
                  <input required type="text" className="input-field w-full" value={formData.studentId} onChange={e => setFormData({...formData, studentId: e.target.value})} placeholder="STU-001" disabled={!!selectedStudent} />
                </div>
                <div>
                  <label className="block text-label-sm text-on-surface-variant mb-1">Full Name</label>
                  <input required type="text" className="input-field w-full" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Jane Doe" />
                </div>
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Email</label>
                <input required type="email" className="input-field w-full" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="jane@university.edu" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-sm text-on-surface-variant mb-1">Batch</label>
                  <select className="input-field w-full" value={formData.batch} onChange={e => setFormData({...formData, batch: e.target.value})}>
                    {BATCHES.filter(b => b !== 'All Batches').map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-label-sm text-on-surface-variant mb-1">Year</label>
                  <select className="input-field w-full" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})}>
                    {YEARS.filter(y => y !== 'All Years').map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Assigned Faculty (Optional)</label>
                <select className="input-field w-full" value={formData.assignedFaculty} onChange={e => setFormData({...formData, assignedFaculty: e.target.value})}>
                  <option value="">Unassigned</option>
                  {facultyList.map(f => (
                    <option key={f._id} value={f._id}>{f.name || (f.email ? f.email.split('@')[0] : 'Unknown')} - {f.department || 'No Dept'}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                <Button type="submit" loading={submitting}>{selectedStudent ? 'Save Changes' : 'Create Student'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-fadeIn p-6">
            <h2 className="text-headline-sm font-headline-sm mb-4">Bulk Upload Students</h2>
            <form onSubmit={handleBulkUpload} className="space-y-4">
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Excel File (.xlsx)</label>
                <input required type="file" accept=".xlsx" onChange={e => setUploadFile(e.target.files[0])} className="input-field w-full p-2" />
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Assign to Faculty (Optional)</label>
                <select className="input-field w-full" value={uploadFaculty} onChange={e => setUploadFaculty(e.target.value)}>
                  <option value="">Do not assign (Unassigned)</option>
                  {facultyList.map(f => (
                    <option key={f._id} value={f._id}>{f.name || (f.email ? f.email.split('@')[0] : 'Unknown')} - {f.department || 'No Dept'}</option>
                  ))}
                </select>
              </div>
              <div className="bg-surface-container-low p-4 rounded-xl flex justify-between items-center mt-2 border border-outline-variant">
                 <span className="text-label-sm">Need the template?</span>
                 <a href="http://localhost:5000/api/students/template" className="text-primary hover:underline text-label-sm font-medium">Download Template</a>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="secondary" onClick={() => setShowBulkModal(false)}>Cancel</Button>
                <Button type="submit" loading={submitting}>Upload File</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminStudents;
