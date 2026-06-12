import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatsCard from '../components/shared/StatsCard';
import StudentTable from '../components/shared/StudentTable';
import { useAuth } from '../context/AuthContext';
import { attendanceService } from '../services/attendanceService';
import { aiService } from '../services/aiService';
import { scheduleService } from '../services/scheduleService';
import { Link } from 'react-router-dom';

const FacultyDashboard = () => {
  const { user } = useAuth();
  const [myStudents, setMyStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayDate] = useState(new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  const todayISO = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [attendRes, statsRes, schedRes] = await Promise.allSettled([
        attendanceService.getFacultyAttendance({ limit: 5 }),
        aiService.getDashboardStats(),
        scheduleService.getSchedules({ date: todayISO })
      ]);
      if (attendRes.status === 'fulfilled') setMyStudents(attendRes.value.data.students || []);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (schedRes.status === 'fulfilled') setSchedules(schedRes.value.data.schedules || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Faculty Dashboard">
      {/* Welcome */}
      <div className="mb-8 p-6 bg-gradient-to-r from-secondary to-primary rounded-2xl text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-48 bg-white/5 rounded-l-full" />
        <p className="text-label-sm text-white/70 mb-1">{todayDate}</p>
        <h2 className="text-headline-md font-headline-md mb-1">Welcome, {user?.name?.split(' ')[0] || 'Faculty'}</h2>
        <p className="text-white/80 text-body-md mb-4">Here's your teaching overview for today.</p>
        <div className="flex gap-3">
          <Link to="/faculty/attendance" className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-label-md transition-all">
            Mark Attendance
          </Link>
          <Link to="/ai-insights" className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-label-md transition-all">
            AI Insights
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatsCard label="My Students" value={stats?.totalStudents ?? 0} icon="group" color="primary" />
        <StatsCard label="Today's Classes" value={stats?.todayClasses ?? 0} icon="calendar_today" color="neutral" />
        <StatsCard label="Avg. Attendance" value={`${stats?.avgAttendance ?? 0}%`} icon="event_available" color="success" />
        <StatsCard label="At-Risk Students" value={stats?.atRisk ?? 0} icon="warning" color="error" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { icon: 'event_available', title: 'Mark Attendance', desc: 'Record today\'s attendance', to: '/faculty/attendance', color: 'bg-primary text-on-primary' },
          { icon: 'analytics', title: 'AI Insights', desc: 'View risk analytics', to: '/ai-insights', color: 'bg-secondary text-on-secondary' },
          { icon: 'description', title: 'Export Report', desc: 'Download attendance Excel', to: '/faculty/attendance', color: 'bg-tertiary-container text-on-tertiary-container' },
        ].map(({ icon, title, desc, to, color }) => (
          <Link
            key={title}
            to={to}
            className={`${color} p-5 rounded-xl flex items-center gap-4 hover:shadow-lg hover:scale-[1.02] transition-all`}
          >
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
            </div>
            <div>
              <p className="font-bold text-label-md">{title}</p>
              <p className="opacity-80 text-body-sm">{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* AI Risk Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Low Risk', count: stats?.lowRisk ?? 0, pct: stats?.lowRisk ? Math.round((stats.lowRisk / stats.totalStudents) * 100) : 0, color: 'secondary', icon: 'check_circle' },
          { label: 'Medium Risk', count: stats?.mediumRisk ?? 0, pct: stats?.mediumRisk ? Math.round((stats.mediumRisk / stats.totalStudents) * 100) : 0, color: 'tertiary', icon: 'warning' },
          { label: 'High Risk', count: stats?.highRisk ?? 0, pct: stats?.highRisk ? Math.round((stats.highRisk / stats.totalStudents) * 100) : 0, color: 'error', icon: 'dangerous' },
        ].map(({ label, count, pct, color, icon }) => (
          <div key={label} className={`bg-${color}/10 rounded-xl p-5`}>
            <div className="flex items-center justify-between mb-3">
              <span className={`text-label-sm font-medium text-${color} uppercase tracking-wide`}>{label}</span>
              <span className={`material-symbols-outlined text-${color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
            </div>
            <p className={`text-headline-md font-headline-md text-${color}`}>{count}</p>
            <div className="mt-2 w-full h-1.5 bg-outline-variant/30 rounded-full">
              <div className={`bg-${color} h-full rounded-full`} style={{ width: `${pct}%` }} />
            </div>
            <p className="text-label-sm text-on-surface-variant mt-1">{pct}% of class</p>
          </div>
        ))}
      </div>

      {/* Recent Students */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-headline-sm font-headline-sm text-on-surface">Recent Students</h3>
          <Link to="/faculty/attendance" className="text-primary text-label-md hover:underline">Mark Attendance</Link>
        </div>
        <StudentTable students={myStudents} loading={loading} />
      </div>

      {/* Today's Schedule */}
      <div className="mt-8">
        <h3 className="text-headline-sm font-headline-sm text-on-surface mb-4">Today's Schedule</h3>
        {schedules.length === 0 ? (
          <div className="p-8 text-center text-on-surface-variant border border-outline-variant rounded-xl bg-surface-container-lowest">
            <span className="material-symbols-outlined text-4xl block mb-2 opacity-50">event_busy</span>
            <p>No classes scheduled for today.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schedules.map(sch => (
              <div key={sch._id} className="bg-surface-container-low p-5 rounded-xl border border-outline-variant hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                  </div>
                  <div>
                    <p className="font-bold text-label-md text-on-surface">{sch.startTime} - {sch.endTime}</p>
                    <p className="text-body-sm text-primary">{sch.room}</p>
                  </div>
                </div>
                <h4 className="text-title-md font-bold mb-1">{sch.course}</h4>
                <p className="text-body-sm text-on-surface-variant">Status: Scheduled</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FacultyDashboard;
