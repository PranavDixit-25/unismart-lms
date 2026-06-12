import { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatsCard from '../components/shared/StatsCard';
import { riskBadge } from '../components/ui/Badge';
import { aiService } from '../services/aiService';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip as PieTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as BarTooltip, CartesianGrid } from 'recharts';

const AIInsights = () => {
  const [insights, setInsights] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchInsights();
  }, []);

  async function fetchInsights() {
    setLoading(true);
    try {
      const [insightRes] = await Promise.allSettled([aiService.getInsights()]);
      if (insightRes.status === 'fulfilled') {
        setInsights(insightRes.value.data.summary);
        setStudents(insightRes.value.data.students || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(s => {
    if (filter === 'All') return true;
    if (filter === 'High Risk') return s.attendancePercentage < 60;
    if (filter === 'Medium Risk') return s.attendancePercentage >= 60 && s.attendancePercentage < 80;
    if (filter === 'Low Risk') return s.attendancePercentage >= 80;
    return true;
  });

  const getRiskCategory = (pct) => {
    if (pct >= 80) return { label: 'Low Risk', color: 'text-secondary', bg: 'bg-secondary/10', rec: 'Continue current engagement. Maintain strong attendance patterns.' };
    if (pct >= 60) return { label: 'Medium Risk', color: 'text-tertiary', bg: 'bg-tertiary/10', rec: 'Schedule one-on-one advising session. Monitor weekly.' };
    return { label: 'High Risk', color: 'text-error', bg: 'bg-error/10', rec: 'Immediate intervention required. Contact student and guardian.' };
  };

  const pieData = useMemo(() => {
    if (!insights) return [];
    return [
      { name: 'Low Risk', value: insights.lowRisk, color: '#006c49' },
      { name: 'Medium Risk', value: insights.mediumRisk, color: '#6b00b7' },
      { name: 'High Risk', value: insights.highRisk, color: '#ba1a1a' }
    ].filter(d => d.value > 0);
  }, [insights]);

  const deptData = useMemo(() => {
    const depts = {};
    students.forEach(s => {
      const d = s.department || 'Unassigned';
      if(!depts[d]) depts[d] = { total: 0, count: 0 };
      depts[d].total += (s.attendancePercentage || 0);
      depts[d].count += 1;
    });
    return Object.keys(depts).map(d => ({
      name: d,
      avg: Math.round(depts[d].total / depts[d].count)
    }));
  }, [students]);

  return (
    <DashboardLayout title="AI Analytics Dashboard">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-primary-fixed text-on-primary-fixed px-4 py-2 rounded-full text-label-sm mb-4">
          <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
          AI Module Active — Real-time Analysis
        </div>
        <h2 className="text-headline-lg font-headline-lg text-on-surface">Attendance Risk Intelligence</h2>
        <p className="text-body-md text-on-surface-variant mt-1">
          AI-powered risk classification based on attendance patterns and engagement metrics.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Students" value={insights?.total ?? 0} icon="group" color="primary" />
        <StatsCard label="Low Risk (≥80%)" value={insights?.lowRisk ?? 0} icon="check_circle" color="success" trend={1.2} />
        <StatsCard label="Medium Risk (60-79%)" value={insights?.mediumRisk ?? 0} icon="warning" color="warning" />
        <StatsCard label="High Risk (<60%)" value={insights?.highRisk ?? 0} icon="dangerous" color="error" trend={-0.5} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
        <div className="md:col-span-4 bg-white border border-outline-variant rounded-xl p-6 flex flex-col h-80">
          <h3 className="text-label-md text-on-surface-variant uppercase tracking-widest mb-4 text-center">Risk Distribution</h3>
          <div className="flex-1 w-full relative">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <PieTooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#1f1f22', fontWeight: 500 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 opacity-50">pie_chart</span>
                <p>No risk data available.</p>
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-8 bg-white border border-outline-variant rounded-xl p-6 flex flex-col h-80">
          <h3 className="text-label-md text-on-surface-variant uppercase tracking-widest mb-4">Department Attendance Trends</h3>
          <div className="flex-1 w-full relative">
            {deptData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#44474e', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#44474e', fontSize: 12 }} domain={[0, 100]} />
                  <BarTooltip
                    cursor={{ fill: '#f3f4f9' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="avg" fill="#3525cd" radius={[4, 4, 0, 0]} maxBarSize={50} name="Avg Attendance %" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 opacity-50">bar_chart</span>
                <p>No department trends available.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Student Risk Table */}
      <div className="bg-white border border-outline-variant rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-headline-sm font-headline-sm">Student Risk Classification</h3>
          <div className="flex gap-2 flex-wrap">
            {['All', 'High Risk', 'Medium Risk', 'Low Risk'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-label-sm font-medium transition-all ${
                  filter === f
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <table className="w-full text-left">
          <thead className="bg-surface-container-low">
            <tr>
              {['Student', 'Attendance', 'Risk Level', 'AI Recommendation', 'Action'].map(h => (
                <th key={h} className="px-6 py-3 text-label-sm text-on-surface-variant uppercase tracking-wide">{h}</th>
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
            ) : filteredStudents.length > 0 ? filteredStudents.map((student) => {
              const cat = getRiskCategory(student.attendancePercentage || 0);
              return (
                <tr key={student._id} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-sm">
                        {student.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-body-md font-medium">{student.name}</p>
                        <p className="text-body-sm text-on-surface-variant">{student.studentId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-outline-variant rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${student.attendancePercentage >= 80 ? 'bg-secondary' : student.attendancePercentage >= 60 ? 'bg-tertiary' : 'bg-error'}`}
                          style={{ width: `${student.attendancePercentage || 0}%` }}
                        />
                      </div>
                      <span className="text-label-md font-medium">{(student.attendancePercentage || 0).toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{riskBadge(student.attendancePercentage || 0)}</td>
                  <td className="px-6 py-4 max-w-xs">
                    <p className="text-body-sm text-on-surface-variant truncate">{cat.rec}</p>
                  </td>
                  <td className="px-6 py-4">
                    <Link to={`/admin/students/${student._id}`} className="text-primary text-label-sm hover:underline">View Profile</Link>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-5xl mb-3 opacity-50">group_off</span>
                  <p>No students found matching risk criteria.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

export default AIInsights;
