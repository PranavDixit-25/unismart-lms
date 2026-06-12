import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Badge, { riskBadge, statusBadge } from '../components/ui/Badge';
import { studentService } from '../services/studentService';
import { aiService } from '../services/aiService';
import { useAuth } from '../context/AuthContext';

const TABS = ['Attendance History', 'Academic Risk', 'Personal Info'];

const StudentProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [risk, setRisk] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Attendance History');

  const backLink = user?.role === 'faculty' ? '/faculty/dashboard' : '/admin/students';
  const backText = user?.role === 'faculty' ? 'Dashboard' : 'Students';

  useEffect(() => {
    fetchStudent();
  }, [id]);

  async function fetchStudent() {
    setLoading(true);
    try {
      const [studRes, riskRes] = await Promise.allSettled([
        studentService.getById(id),
        aiService.getStudentRisk(id),
      ]);
      if (studRes.status === 'fulfilled') setStudent(studRes.value.data.student);
      if (riskRes.status === 'fulfilled') setRisk(riskRes.value.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Student Profile">
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!student) {
    return (
      <DashboardLayout title="Student Profile">
        <div className="text-center py-20">
          <span className="material-symbols-outlined text-6xl text-outline-variant block mb-4">person_off</span>
          <h3 className="text-headline-sm font-headline-sm text-on-surface">Student not found</h3>
          <Link to={backLink} className="text-primary hover:underline mt-2 block">← Back to {backText}</Link>
        </div>
      </DashboardLayout>
    );
  }

  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST';
  const riskLevel = student.attendancePercentage >= 80 ? 'Low' : student.attendancePercentage >= 60 ? 'Medium' : 'High';
  const riskColor = { Low: 'text-secondary', Medium: 'text-tertiary', High: 'text-error' }[riskLevel];
  const riskPercent = student.attendancePercentage || 0;

  return (
    <DashboardLayout title="Student Profile">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-body-sm text-on-surface-variant mb-6">
        <Link to={backLink} className="hover:text-primary">{backText}</Link>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <span className="text-on-surface font-medium">{student.name}</span>
      </nav>

      {/* Profile Header Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Main Info */}
        <div className="lg:col-span-8 bg-surface border border-outline-variant rounded-xl p-6 flex flex-col md:flex-row gap-6 items-center md:items-start relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 pointer-events-none" />

          <div className="relative flex-shrink-0">
            <div className="w-32 h-32 rounded-2xl bg-primary-fixed flex items-center justify-center text-primary font-bold text-4xl border-4 border-surface shadow-sm overflow-hidden">
              {student.avatar ? (
                <img src={student.avatar} alt={student.name} className="w-full h-full object-cover" />
              ) : getInitials(student.name)}
            </div>
            <span className="absolute -bottom-2 -right-2 bg-secondary text-on-secondary px-2 py-1 rounded-lg text-label-sm font-label-sm">Active</span>
          </div>

          <div className="text-center md:text-left flex-1">
            <h2 className="text-headline-lg font-headline-lg text-on-surface mb-2">{student.name}</h2>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 mb-6 text-on-surface-variant text-body-sm">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">badge</span>
                {student.studentId}
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                {student.batch}
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">mail</span>
                {student.email}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Current GPA', value: student.gpa || 'N/A', color: 'text-primary' },
                { label: 'Attendance', value: `${riskPercent.toFixed(1)}%`, color: 'text-secondary' },
                { label: 'Credits', value: student.credits || 'N/A', color: 'text-tertiary' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/30">
                  <p className="text-label-sm text-on-surface-variant uppercase tracking-wide mb-1">{label}</p>
                  <p className={`text-headline-sm font-headline-sm ${color}`}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Faculty Notes */}
        <div className="lg:col-span-4 bg-surface border border-outline-variant rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h4 className="text-label-md text-on-surface-variant mb-3 uppercase tracking-widest">Faculty Notes</h4>
            <p className="text-body-sm text-on-surface italic bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/50">
              {risk?.facultyNote ? `"${risk.facultyNote}"` : 'No faculty notes available.'}
            </p>
          </div>
          <div className="mt-4 space-y-3">
            <button className="w-full flex justify-between items-center px-4 py-3 bg-surface-container-high hover:bg-surface-container-highest rounded-xl transition-colors group">
              <span className="text-label-md text-on-surface">View Digital Transcripts</span>
              <span className="material-symbols-outlined text-on-surface-variant group-hover:translate-x-1 transition-transform">chevron_right</span>
            </button>
            <button className="w-full flex justify-between items-center px-4 py-3 bg-surface-container-high hover:bg-surface-container-highest rounded-xl transition-colors group">
              <span className="text-label-md text-on-surface">Schedule Advising Session</span>
              <span className="material-symbols-outlined text-on-surface-variant">calendar_today</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-outline-variant mb-6 overflow-x-auto scrollbar-hide">
        <div className="flex min-w-max">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-label-md font-medium whitespace-nowrap border-b-2 transition-all ${
                activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Attendance History Tab */}
      {activeTab === 'Attendance History' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bar chart */}
            <div className="lg:col-span-2 bg-surface border border-outline-variant rounded-xl p-6">
              <div className="flex justify-between items-center mb-8">
                <h5 className="text-headline-sm font-headline-sm">Attendance Trends</h5>
                <select className="bg-surface-container-low border border-outline-variant rounded-lg text-label-sm px-3 py-1">
                  <option>Last 30 Days</option>
                  <option>This Semester</option>
                </select>
              </div>
              <div className="h-48 flex items-end justify-between gap-2 px-2">
                {student.attendanceTrends && student.attendanceTrends.length > 0 ? (
                  student.attendanceTrends.map(({ day, pct, present }) => (
                    <div key={day} className="flex flex-col items-center gap-2 flex-1">
                      <div
                        className={`w-full rounded-t-lg transition-all duration-700 ${present ? 'bg-secondary' : 'bg-outline-variant/30'}`}
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-label-sm text-on-surface-variant">{day}</span>
                    </div>
                  ))
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-on-surface-variant opacity-60">
                    <span className="material-symbols-outlined text-4xl mb-2">bar_chart</span>
                    <p className="text-body-sm">No trend data available.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Course breakdown */}
            <div className="bg-surface border border-outline-variant rounded-xl p-6">
              <h5 className="text-label-md text-on-surface-variant uppercase tracking-widest mb-4">Course Breakdown</h5>
              <div className="space-y-3">
                {student.courses && student.courses.length > 0 ? (
                  student.courses.map(({ code, name, lecturer, pct }) => (
                    <div key={code} className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[18px]">code</span>
                        </div>
                        <div>
                          <p className="text-label-md font-medium">{code}: {name}</p>
                          <p className="text-body-sm text-on-surface-variant">{lecturer}</p>
                        </div>
                      </div>
                      <span className={`text-label-md font-medium ${pct >= 80 ? 'text-secondary' : pct >= 60 ? 'text-tertiary' : 'text-error'}`}>
                        {pct}%
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-on-surface-variant opacity-60">
                    <p className="text-body-sm">No course breakdown available.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Logs */}
          <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
            <div className="px-6 py-3 border-b border-outline-variant flex justify-between items-center">
              <h5 className="text-label-md font-medium">Recent Logs</h5>
              <button className="text-primary text-label-sm hover:underline">Download PDF</button>
            </div>
            <table className="w-full text-left">
              <thead className="bg-surface-container-low">
                <tr>
                  {['Date', 'Time', 'Course', 'Status', 'Method'].map(h => (
                    <th key={h} className="px-6 py-3 text-label-sm text-on-surface-variant uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {student.attendanceLogs && student.attendanceLogs.length > 0 ? (
                  student.attendanceLogs.map((log, i) => (
                    <tr key={i} className="hover:bg-surface-container-lowest transition-colors">
                      <td className="px-6 py-3 text-body-sm">{log.date}</td>
                      <td className="px-6 py-3 text-body-sm text-on-surface-variant">{log.time}</td>
                      <td className="px-6 py-3 text-body-sm">{log.course}</td>
                      <td className="px-6 py-3">{statusBadge(log.status)}</td>
                      <td className="px-6 py-3 text-body-sm text-on-surface-variant">{log.method}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant opacity-60">
                      <span className="material-symbols-outlined text-3xl mb-2">history_toggle_off</span>
                      <p className="text-body-sm">No recent attendance logs.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Academic Risk Tab */}
      {activeTab === 'Academic Risk' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
          <div className="bg-surface border border-outline-variant rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className={`material-symbols-outlined ${riskColor}`}>warning</span>
              <h5 className="text-headline-sm font-headline-sm">Predictive Risk Assessment</h5>
            </div>
            <div className="flex items-center justify-center py-8 relative">
              <svg className="w-48 h-48 -rotate-90" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="88" fill="none" stroke="#e5e7eb" strokeWidth="16" />
                <circle
                  cx="100" cy="100" r="88" fill="none"
                  stroke={riskLevel === 'Low' ? '#006c49' : riskLevel === 'Medium' ? '#6b00b7' : '#ba1a1a'}
                  strokeDasharray="553"
                  strokeDashoffset={553 - (riskPercent / 100) * 553}
                  strokeLinecap="round"
                  strokeWidth="16"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-headline-lg font-headline-lg ${riskColor}`}>{riskLevel}</span>
                <span className="text-label-sm text-on-surface-variant uppercase">Risk Level</span>
              </div>
            </div>
            <p className="text-body-md text-on-surface-variant text-center px-4">
              Based on current performance, this student has a {riskLevel === 'Low' ? '12%' : riskLevel === 'Medium' ? '38%' : '65%'} probability of academic risk.
            </p>
          </div>

          <div className="bg-surface border border-outline-variant rounded-xl p-6">
            <h5 className="text-label-md text-on-surface-variant uppercase tracking-widest mb-4">AI Insights</h5>
            <div className="space-y-3">
              {risk?.insights && risk.insights.length > 0 ? (
                risk.insights.map(({ type, title, desc }) => {
                  const colors = { success: 'border-secondary text-secondary', warning: 'border-error text-error', info: 'border-primary text-primary' };
                  return (
                    <div key={title} className={`p-4 border-l-4 ${colors[type] || colors.info} bg-surface-container-low rounded-r-xl`}>
                      <p className={`text-label-md font-medium ${(colors[type] || colors.info).split(' ')[1]}`}>{title}</p>
                      <p className="text-body-sm text-on-surface-variant mt-1">{desc}</p>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-6 text-on-surface-variant opacity-60">
                  <span className="material-symbols-outlined text-3xl mb-2">psychology</span>
                  <p className="text-body-sm">No AI insights generated yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Personal Info Tab */}
      {activeTab === 'Personal Info' && (
        <div className="bg-surface border border-outline-variant rounded-xl p-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: 'Contact Details',
                fields: [
                  { label: 'Primary Phone', value: student.phone || 'Not provided' },
                  { label: 'Emergency Contact', value: student.emergencyContact || 'Not provided' },
                ],
              },
              {
                title: 'Residence',
                fields: [
                  { label: 'Address', value: student.address || 'Not provided' },
                ],
              },
              {
                title: 'Medical Info',
                fields: [
                  { label: 'Blood Group', value: student.bloodGroup || 'Not provided' },
                  { label: 'Allergies', value: student.allergies || 'Not provided' },
                ],
              },
            ].map(({ title, fields }) => (
              <div key={title} className="space-y-4">
                <h6 className="text-label-sm text-on-surface-variant uppercase tracking-widest">{title}</h6>
                {fields.map(({ label, value }) => (
                  <div key={label} className="space-y-1">
                    <p className="text-label-md font-medium text-on-surface">{label}</p>
                    <p className="text-body-md text-on-surface-variant">{value}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentProfile;
