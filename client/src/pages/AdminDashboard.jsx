import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatsCard from '../components/shared/StatsCard';
import StudentTable from '../components/shared/StudentTable';
import FacultyCard from '../components/shared/FacultyCard';
import SearchInput from '../components/ui/SearchInput';
import Button from '../components/ui/Button';
import { studentService } from '../services/studentService';
import { facultyService } from '../services/facultyService';
import { aiService } from '../services/aiService';
import { Link } from 'react-router-dom';

const TABS = ['Overview', 'Faculty', 'Students', 'AI Insights'];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    setLoading(true);
    try {
      const [studRes, facRes, statsRes] = await Promise.allSettled([
        studentService.getAll({ limit: 10 }),
        facultyService.getAll({ limit: 8 }),
        aiService.getDashboardStats(),
      ]);
      if (studRes.status === 'fulfilled') setStudents(studRes.value.data.students || []);
      if (facRes.status === 'fulfilled') setFaculty(facRes.value.data.faculty || []);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.studentId?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredFaculty = faculty.filter(f =>
    f.name?.toLowerCase().includes(search.toLowerCase()) ||
    f.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Admin Dashboard">
      {/* Welcome banner */}
      <div className="mb-8 p-6 bg-gradient-to-r from-primary to-tertiary-container rounded-2xl text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-40 bg-white/5 rounded-l-full" />
        <h2 className="text-headline-md font-headline-md mb-1">Welcome back, Admin</h2>
        <p className="text-on-primary/80 text-body-md">Here's what's happening at your institution today.</p>
        <div className="mt-4 flex gap-3">
          <Link to="/admin/students" className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-label-md transition-all">
            Manage Students
          </Link>
          <Link to="/admin/reports" className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-label-md transition-all">
            View Reports
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Enrolled" value={stats?.totalStudents ?? 0} icon="group" color="primary" />
        <StatsCard label="At Academic Risk" value={stats?.atRisk ?? 0} icon="warning" color="error" />
        <StatsCard label="Active Faculty" value={stats?.activeFaculty ?? 0} icon="supervisor_account" color="success" />
        <StatsCard label="Avg. Attendance" value={`${stats?.avgAttendance ?? 0}%`} icon="event_available" color="neutral" />
      </div>

      {/* Tabs */}
      <div className="border-b border-outline-variant mb-6 overflow-x-auto scrollbar-hide">
        <div className="flex gap-1 min-w-max">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSearch(''); }}
              className={`px-5 py-3 text-label-md font-medium whitespace-nowrap transition-all border-b-2 ${
                activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      {activeTab === 'Overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* AI Risk Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Low Risk', count: stats?.lowRisk ?? 0, color: 'text-secondary', bg: 'bg-secondary/10', icon: 'check_circle' },
              { label: 'Medium Risk', count: stats?.mediumRisk ?? 0, color: 'text-tertiary', bg: 'bg-tertiary/10', icon: 'warning' },
              { label: 'High Risk', count: stats?.highRisk ?? 0, color: 'text-error', bg: 'bg-error/10', icon: 'dangerous' },
            ].map(({ label, count, color, bg, icon }) => (
              <div key={label} className={`${bg} rounded-xl p-5 flex items-center gap-4`}>
                <div className={`w-12 h-12 ${bg} rounded-full flex items-center justify-center ${color}`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
                </div>
                <div>
                  <p className={`text-headline-sm font-headline-sm ${color}`}>{count}</p>
                  <p className="text-label-md text-on-surface-variant">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Students */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-headline-sm font-headline-sm text-on-surface">Recent Students</h3>
              <Link to="/admin/students" className="text-primary text-label-md hover:underline">View All</Link>
            </div>
            <StudentTable students={students.slice(0, 5)} loading={loading} />
          </div>
        </div>
      )}

      {activeTab === 'Faculty' && (
        <div className="animate-fadeIn">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <SearchInput
              placeholder="Search faculty by name or department..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1"
            />
            <Link to="/admin/faculty">
              <Button icon="add">Add Faculty</Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredFaculty.map(f => (
              <FacultyCard key={f._id} faculty={f} />
            ))}
            {filteredFaculty.length === 0 && !loading && (
              <div className="col-span-full text-center py-16 text-on-surface-variant">
                <span className="material-symbols-outlined text-5xl block text-outline-variant mb-3">person_off</span>
                No faculty found
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'Students' && (
        <div className="animate-fadeIn">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <SearchInput
              placeholder="Search by name or student ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1"
            />
            <Link to="/admin/students">
              <Button icon="upload_file" variant="secondary">Bulk Upload</Button>
            </Link>
          </div>
          <StudentTable students={filteredStudents} loading={loading} />
        </div>
      )}

      {activeTab === 'AI Insights' && (
        <div className="animate-fadeIn">
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-6xl text-primary/30 block mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
            <h3 className="text-headline-sm font-headline-sm text-on-surface mb-2">AI Analytics</h3>
            <p className="text-body-md text-on-surface-variant mb-6">View detailed AI-powered insights and risk predictions.</p>
            <Link to="/ai-insights">
              <Button>Open AI Dashboard</Button>
            </Link>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
