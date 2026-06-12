import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatsCard from '../components/shared/StatsCard';
import SearchInput from '../components/ui/SearchInput';
import Button from '../components/ui/Button';
import FacultyCard from '../components/shared/FacultyCard';
import { facultyService } from '../services/facultyService';
import { scheduleService } from '../services/scheduleService';
import { Link } from 'react-router-dom';

const DEPARTMENTS = ['All Departments', 'Computer Science', 'Mathematics', 'Physics', 'Architecture', 'Electronics'];

const AdminFaculty = () => {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All Departments');
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFaculty, setNewFaculty] = useState({ name: '', email: '', department: 'Computer Science', designation: 'Professor' });
  const [submitting, setSubmitting] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [newSchedule, setNewSchedule] = useState({ date: '', startTime: '', endTime: '', course: '', room: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  const openProfile = async (faculty) => {
    setSelectedFaculty(faculty);
    setIsEditing(false);
    try {
      const res = await scheduleService.getSchedules({ facultyId: faculty._id });
      setSchedules(res.data.schedules || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleScheduleClass = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await scheduleService.create({ ...newSchedule, facultyId: selectedFaculty._id });
      setShowScheduleModal(false);
      setNewSchedule({ date: '', startTime: '', endTime: '', course: '', room: '' });
      openProfile(selectedFaculty);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule class');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSchedule = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this class?')) return;
    try {
      await scheduleService.delete(id);
      openProfile(selectedFaculty);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel class');
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  async function fetchFaculty() {
    setLoading(true);
    try {
      const res = await facultyService.getAll();
      setFaculty(res.data.faculty || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = faculty.filter(f => {
    const matchSearch = !search ||
      f.name?.toLowerCase().includes(search.toLowerCase()) ||
      f.email?.toLowerCase().includes(search.toLowerCase());
    const matchDept = dept === 'All Departments' || f.department === dept;
    return matchSearch && matchDept;
  });

  const pendingFaculty = filtered.filter(f => f.approvalStatus === 'pending');
  const activeFacultyList = filtered.filter(f => f.approvalStatus !== 'pending' && f.approvalStatus !== 'rejected');

  const activeFaculty = faculty.filter(f => f.status === 'Active').length;
  const onLeave = faculty.filter(f => f.status === 'On Leave').length;

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await facultyService.create(newFaculty);
      setShowAddModal(false);
      setNewFaculty({ name: '', email: '', department: 'Computer Science', designation: 'Professor' });
      fetchFaculty();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add faculty');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFaculty = async (id) => {
    if (!window.confirm('Are you sure you want to remove this faculty member?')) return;
    try {
      await facultyService.delete(id);
      setSelectedFaculty(null);
      fetchFaculty();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove faculty');
    }
  };

  const handleSaveProfile = async () => {
    setSubmitting(true);
    try {
      const res = await facultyService.update(selectedFaculty._id, editForm);
      setSelectedFaculty(res.data.faculty);
      fetchFaculty();
      setIsEditing(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await facultyService.update(id, { approvalStatus: 'approved' });
      fetchFaculty();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve faculty');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this request?')) return;
    try {
      await facultyService.update(id, { approvalStatus: 'rejected' });
      fetchFaculty();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject faculty');
    }
  };

  return (
    <DashboardLayout title="Faculty Management">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Faculty" value={faculty.length} icon="supervisor_account" color="primary" />
        <StatsCard label="Active" value={activeFaculty} icon="check_circle" color="success" />
        <StatsCard label="On Leave" value={onLeave} icon="event_busy" color="error" />
        <StatsCard label="Departments" value={DEPARTMENTS.length - 1} icon="domain" color="neutral" />
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <SearchInput
          placeholder="Search by name, email or ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1"
        />
        <select
          value={dept}
          onChange={e => setDept(e.target.value)}
          className="input-field md:w-48"
        >
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <Button icon="person_add" onClick={() => setShowAddModal(true)}>Add Faculty</Button>
      </div>

      {/* Faculty Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white border border-outline-variant rounded-xl p-6 animate-pulse">
              <div className="flex justify-between mb-4">
                <div className="w-16 h-16 bg-surface-container rounded-xl" />
                <div className="w-16 h-6 bg-surface-container rounded-full" />
              </div>
              <div className="h-4 bg-surface-container rounded mb-2 w-3/4" />
              <div className="h-3 bg-surface-container rounded mb-1 w-1/2" />
              <div className="h-3 bg-surface-container rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {pendingFaculty.length > 0 && (
            <div>
              <h2 className="text-title-lg font-title-lg mb-4 text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-error">pending_actions</span>
                Pending Approvals ({pendingFaculty.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {pendingFaculty.map(f => (
                  <div key={f._id} className="relative">
                    <FacultyCard faculty={{ ...f, status: 'Pending' }} onViewProfile={(faculty) => openProfile(faculty)} />
                    <div className="absolute top-2 right-2 flex gap-1 z-10 bg-white/80 p-1 rounded-lg shadow-sm backdrop-blur-sm">
                      <button onClick={(e) => { e.stopPropagation(); handleApprove(f._id); }} className="w-8 h-8 rounded-full bg-success/10 text-success flex items-center justify-center hover:bg-success hover:text-white transition-colors" title="Approve">
                        <span className="material-symbols-outlined text-sm">check</span>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleReject(f._id); }} className="w-8 h-8 rounded-full bg-error/10 text-error flex items-center justify-center hover:bg-error hover:text-white transition-colors" title="Reject">
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            {pendingFaculty.length > 0 && <h2 className="text-title-lg font-title-lg mb-4 text-on-surface mt-6">Active Faculty</h2>}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {activeFacultyList.map(f => (
                <FacultyCard key={f._id} faculty={f} onViewProfile={(faculty) => openProfile(faculty)} />
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
                  <span className="material-symbols-outlined text-6xl text-outline-variant mb-4">person_off</span>
                  <h4 className="text-headline-sm font-headline-sm text-on-surface">No faculty found</h4>
                  <p className="text-body-md text-on-surface-variant">Try adjusting your search or filters.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAB mobile */}
      <button 
        onClick={() => setShowAddModal(true)}
        className="md:hidden fixed right-6 bottom-20 z-50 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
        <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>person_add</span>
      </button>

      {/* View Profile Modal */}
      {selectedFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl animate-fadeIn overflow-hidden">
            <div className="bg-primary p-6 text-white text-center relative">
              <button onClick={() => setSelectedFaculty(null)} className="absolute top-4 right-4 text-white/70 hover:text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
              <div className="w-24 h-24 bg-white/20 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold">
                {selectedFaculty.name ? selectedFaculty.name.charAt(0).toUpperCase() : 'U'}
              </div>
              {isEditing ? (
                <div className="space-y-3 px-4">
                  <input type="text" className="w-full bg-white/10 border border-white/20 rounded px-3 py-1.5 text-white placeholder-white/50 text-center" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} placeholder="Full Name" />
                  <input type="text" className="w-full bg-white/10 border border-white/20 rounded px-3 py-1.5 text-white placeholder-white/50 text-center text-sm" value={editForm.designation} onChange={e => setEditForm({...editForm, designation: e.target.value})} placeholder="Designation" />
                </div>
              ) : (
                <>
                  <h2 className="text-headline-sm font-headline-sm">{selectedFaculty.name || 'No Name Provided'}</h2>
                  <p className="text-white/80">{selectedFaculty.designation || 'No Designation'}</p>
                </>
              )}
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-outline-variant pb-2">
                <span className="text-on-surface-variant w-1/3">Email</span>
                <span className="font-medium text-right truncate w-2/3">{selectedFaculty.email}</span>
              </div>
              <div className="flex justify-between items-center border-b border-outline-variant pb-2">
                <span className="text-on-surface-variant w-1/3">Department</span>
                {isEditing ? (
                  <select className="input-field py-1 px-2 text-sm w-2/3 text-right" value={editForm.department} onChange={e => setEditForm({...editForm, department: e.target.value})}>
                    {DEPARTMENTS.filter(d => d !== 'All Departments').map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                ) : (
                  <span className="font-medium text-right w-2/3">{selectedFaculty.department || 'Not Assigned'}</span>
                )}
              </div>
              <div className="flex justify-between items-center border-b border-outline-variant pb-2">
                <span className="text-on-surface-variant w-1/3">Assigned Students</span>
                <span className="font-medium text-right w-2/3">{selectedFaculty.students?.length || 0}</span>
              </div>
              
              {!isEditing && (
                <>
                  <div className="flex justify-between items-center border-b border-outline-variant pb-2 mt-4">
                    <span className="text-label-md font-bold">Upcoming Classes</span>
                    <Button onClick={() => setShowScheduleModal(true)} className="!py-1 !px-3 text-sm">Schedule</Button>
                  </div>
                  {schedules.length === 0 ? (
                    <p className="text-body-sm text-on-surface-variant text-center py-2">No upcoming classes scheduled.</p>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                      {schedules.map(sch => (
                        <div key={sch._id} className="bg-surface-container-low p-3 rounded-lg flex justify-between items-center border border-outline-variant">
                          <div>
                            <p className="font-bold text-label-sm">{sch.course} - Room {sch.room}</p>
                            <p className="text-body-sm text-on-surface-variant">{sch.date} | {sch.startTime} - {sch.endTime}</p>
                          </div>
                          <button onClick={() => handleDeleteSchedule(sch._id)} className="text-error hover:text-error/80">
                            <span className="material-symbols-outlined text-xl">delete</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-2">
                {isEditing ? (
                  <>
                    <Button onClick={() => setIsEditing(false)} variant="secondary">Cancel</Button>
                    <Button onClick={handleSaveProfile} loading={submitting}>Save</Button>
                  </>
                ) : (
                  <>
                    <Button onClick={() => handleDeleteFaculty(selectedFaculty._id)} variant="secondary" className="!bg-error/10 !text-error hover:!bg-error/20">
                      Remove Faculty
                    </Button>
                    <div className="flex gap-2">
                      <Button onClick={() => { setIsEditing(true); setEditForm({ name: selectedFaculty.name || '', designation: selectedFaculty.designation || '', department: selectedFaculty.department || 'Computer Science' }); }} variant="secondary">Edit Profile</Button>
                      <Button onClick={() => setSelectedFaculty(null)} variant="secondary">Close</Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Faculty Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-fadeIn p-6">
            <h2 className="text-headline-sm font-headline-sm mb-4">Add New Faculty</h2>
            <form onSubmit={handleAddFaculty} className="space-y-4">
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Full Name</label>
                <input required type="text" className="input-field w-full" value={newFaculty.name} onChange={e => setNewFaculty({...newFaculty, name: e.target.value})} placeholder="e.g. Dr. John Doe" />
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Email</label>
                <input required type="email" className="input-field w-full" value={newFaculty.email} onChange={e => setNewFaculty({...newFaculty, email: e.target.value})} placeholder="john.doe@university.edu" />
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Department</label>
                <select className="input-field w-full" value={newFaculty.department} onChange={e => setNewFaculty({...newFaculty, department: e.target.value})}>
                  {DEPARTMENTS.filter(d => d !== 'All Departments').map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Designation</label>
                <input required type="text" className="input-field w-full" value={newFaculty.designation} onChange={e => setNewFaculty({...newFaculty, designation: e.target.value})} placeholder="e.g. Professor" />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                <Button type="submit" loading={submitting}>Add Faculty</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Class Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-fadeIn p-6">
            <h2 className="text-headline-sm font-headline-sm mb-4">Schedule Class</h2>
            <form onSubmit={handleScheduleClass} className="space-y-4">
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Date</label>
                <input required type="date" className="input-field w-full" value={newSchedule.date} onChange={e => setNewSchedule({...newSchedule, date: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-sm text-on-surface-variant mb-1">Start Time</label>
                  <input required type="time" className="input-field w-full" value={newSchedule.startTime} onChange={e => setNewSchedule({...newSchedule, startTime: e.target.value})} />
                </div>
                <div>
                  <label className="block text-label-sm text-on-surface-variant mb-1">End Time</label>
                  <input required type="time" className="input-field w-full" value={newSchedule.endTime} onChange={e => setNewSchedule({...newSchedule, endTime: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Course Name</label>
                <input required type="text" className="input-field w-full" value={newSchedule.course} onChange={e => setNewSchedule({...newSchedule, course: e.target.value})} placeholder="e.g. CS 101" />
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Room</label>
                <input required type="text" className="input-field w-full" value={newSchedule.room} onChange={e => setNewSchedule({...newSchedule, room: e.target.value})} placeholder="e.g. Block A, Room 302" />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="secondary" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
                <Button type="submit" loading={submitting}>Schedule</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminFaculty;
