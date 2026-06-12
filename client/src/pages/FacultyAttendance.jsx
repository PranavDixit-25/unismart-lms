import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/ui/Button';
import { statusBadge } from '../components/ui/Badge';
import { attendanceService } from '../services/attendanceService';
import { useAuth } from '../context/AuthContext';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STATUS_OPTIONS = ['Present', 'Absent', 'Late'];

const FacultyAttendance = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCourse, setSelectedCourse] = useState('CS101');
  const [editingRecord, setEditingRecord] = useState(null);
  const [view, setView] = useState('list'); // 'list' | 'mark'
  const [markingList, setMarkingList] = useState([]);

  const COURSES = ['CS101', 'CS202', 'CS301', 'CS401'];

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate, selectedCourse]);

  async function fetchAttendance() {
    setLoading(true);
    try {
      const res = await attendanceService.getFacultyAttendance({ date: selectedDate, course: selectedCourse });
      const students = res.data.students || [];
      setRecords(students);
      // Initialize marking list
      setMarkingList(students.map(s => ({ ...s, newStatus: s.status || 'Present', remarks: s.remarks || '' })));
    } catch (err) {
      console.error(err);
      setRecords([]);
      setMarkingList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async () => {
    setMarking(true);
    try {
      const payload = markingList.map(s => ({
        studentId: s._id,
        date: selectedDate,
        course: selectedCourse,
        status: s.newStatus,
        remarks: s.remarks,
        facultyId: user?._id,
      }));
      await attendanceService.markAttendance({ records: payload });
      alert('Attendance marked successfully!');
      setView('list');
      fetchAttendance();
    } catch (err) {
      alert('Failed to mark attendance. Please try again.');
    } finally {
      setMarking(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await attendanceService.exportAttendance({ course: selectedCourse, date: selectedDate });
      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Attendance_${selectedCourse}_${selectedDate}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const presentCount = records.filter(r => r.status === 'Present').length;
  const absentCount = records.filter(r => r.status === 'Absent').length;
  const lateCount = records.filter(r => r.status === 'Late').length;

  return (
    <DashboardLayout title="Attendance Management">
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-label-md text-on-surface-variant block mb-1">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="text-label-md text-on-surface-variant block mb-1">Course</label>
            <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="input-field">
              {COURSES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="flex items-end gap-3">
          <Button
            icon="edit_calendar"
            onClick={() => setView(view === 'mark' ? 'list' : 'mark')}
            variant={view === 'mark' ? 'secondary' : 'primary'}
          >
            {view === 'mark' ? 'Cancel' : 'Mark Attendance'}
          </Button>
          <Button icon="download" variant="secondary" onClick={handleExport} loading={exporting}>
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Present', count: presentCount, color: 'text-secondary bg-secondary/10' },
          { label: 'Absent', count: absentCount, color: 'text-error bg-error/10' },
          { label: 'Late', count: lateCount, color: 'text-tertiary bg-tertiary/10' },
        ].map(({ label, count, color }) => (
          <div key={label} className={`${color} rounded-xl p-4 text-center`}>
            <p className="text-headline-md font-headline-md">{count}</p>
            <p className="text-label-md font-medium">{label}</p>
          </div>
        ))}
      </div>

      {/* Mark Attendance View */}
      {view === 'mark' && (
        <div className="mb-6 animate-fadeIn">
          <div className="bg-white border border-outline-variant rounded-xl overflow-hidden">
            <div className="px-6 py-3 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
              <h3 className="text-label-md font-medium">Mark Attendance — {selectedCourse} ({selectedDate})</h3>
              <span className="text-label-sm text-on-surface-variant">{markingList.length} students</span>
            </div>
            <div className="divide-y divide-outline-variant">
              {markingList.map((student, idx) => (
                <div key={student._id} className="flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-4">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-sm">
                      {student.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-label-md font-medium">{student.name}</p>
                      <p className="text-label-sm text-on-surface-variant">{student.studentId}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {STATUS_OPTIONS.map(status => (
                      <label key={status} className="cursor-pointer">
                        <input
                          type="radio"
                          name={`status-${idx}`}
                          value={status}
                          checked={markingList[idx]?.newStatus === status}
                          onChange={() => setMarkingList(prev => {
                            const updated = [...prev];
                            updated[idx] = { ...updated[idx], newStatus: status };
                            return updated;
                          })}
                          className="sr-only"
                        />
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-label-sm font-medium transition-all ${
                          markingList[idx]?.newStatus === status
                            ? status === 'Present' ? 'bg-secondary text-on-secondary' : status === 'Absent' ? 'bg-error text-on-error' : 'bg-tertiary-container text-on-tertiary-container'
                            : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                        }`}>
                          {status}
                        </span>
                      </label>
                    ))}

                    <input
                      type="text"
                      placeholder="Remarks..."
                      value={markingList[idx]?.remarks || ''}
                      onChange={e => setMarkingList(prev => {
                        const updated = [...prev];
                        updated[idx] = { ...updated[idx], remarks: e.target.value };
                        return updated;
                      })}
                      className="w-32 px-3 py-1.5 border border-outline-variant rounded-lg text-body-sm focus:border-primary outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-outline-variant flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setView('list')}>Cancel</Button>
              <Button icon="save" loading={marking} onClick={handleMarkAttendance}>Save Attendance</Button>
            </div>
          </div>
        </div>
      )}

      {/* Attendance List View */}
      {view === 'list' && (
        <div className="bg-white border border-outline-variant rounded-xl overflow-hidden animate-fadeIn">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                {['Student', 'Student ID', 'Status', 'Remarks', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-label-sm text-on-surface-variant uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-6 py-4">
                      <div className="h-4 bg-surface-container rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : records.map((record) => (
                <tr key={record._id} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-sm">
                        {record.name?.charAt(0)}
                      </div>
                      <span className="text-body-md font-medium">{record.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-label-md">{record.studentId}</td>
                  <td className="px-6 py-4">{statusBadge(record.status || 'Present')}</td>
                  <td className="px-6 py-4 text-body-sm text-on-surface-variant">{record.remarks || '—'}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => setEditingRecord(record)}
                      className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && records.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-on-surface-variant">
                    <span className="material-symbols-outlined text-5xl block text-outline-variant mb-3">calendar_today</span>
                    No attendance records for this date and course.
                    <button onClick={() => setView('mark')} className="block mx-auto mt-3 text-primary hover:underline text-label-md">
                      Mark Attendance Now
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl animate-fadeIn">
            <h3 className="text-headline-sm font-headline-sm mb-4">Edit Attendance — {editingRecord.name}</h3>
            <div className="space-y-4">
              <div>
                <label className="text-label-md text-on-surface-variant block mb-2">Status</label>
                <div className="flex gap-3">
                  {STATUS_OPTIONS.map(status => (
                    <label key={status} className="cursor-pointer">
                      <input
                        type="radio"
                        name="edit-status"
                        value={status}
                        checked={editingRecord.status === status}
                        onChange={() => setEditingRecord(prev => ({ ...prev, status }))}
                        className="sr-only"
                      />
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-label-sm font-medium transition-all ${
                        editingRecord.status === status
                          ? status === 'Present' ? 'bg-secondary text-on-secondary' : status === 'Absent' ? 'bg-error text-on-error' : 'bg-tertiary-container text-on-tertiary-container'
                          : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                      }`}>
                        {status}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-label-md text-on-surface-variant block mb-2">Remarks</label>
                <input
                  type="text"
                  value={editingRecord.remarks || ''}
                  onChange={e => setEditingRecord(prev => ({ ...prev, remarks: e.target.value }))}
                  placeholder="Add a remark..."
                  className="input-field"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="secondary" onClick={() => setEditingRecord(null)}>Cancel</Button>
              <Button onClick={async () => {
                try {
                  await attendanceService.markAttendance({
                    records: [{
                      studentId: editingRecord._id,
                      date: selectedDate,
                      course: selectedCourse,
                      status: editingRecord.status,
                      remarks: editingRecord.remarks,
                      method: 'Manual'
                    }]
                  });
                  fetchAttendance();
                  setEditingRecord(null);
                } catch (err) { 
                  console.error(err);
                  alert('Update failed.'); 
                }
              }}>Save Changes</Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default FacultyAttendance;
