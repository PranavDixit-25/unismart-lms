import { useNavigate } from 'react-router-dom';
import { riskBadge } from '../ui/Badge';

const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST';

const StudentTable = ({ students = [], loading = false, onAction }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="bg-white border border-outline-variant rounded-xl overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-outline-variant animate-pulse">
            <div className="w-10 h-10 rounded-full bg-surface-container" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-surface-container rounded w-40" />
              <div className="h-2 bg-surface-container rounded w-24" />
            </div>
            <div className="h-6 w-16 bg-surface-container rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white border border-outline-variant rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low border-b border-outline-variant">
              <th className="px-6 py-4 text-label-sm text-on-surface-variant uppercase tracking-wide">Student</th>
              <th className="px-6 py-4 text-label-sm text-on-surface-variant uppercase tracking-wide">ID</th>
              <th className="px-6 py-4 text-label-sm text-on-surface-variant uppercase tracking-wide hidden md:table-cell">Batch / Year</th>
              <th className="px-6 py-4 text-label-sm text-on-surface-variant uppercase tracking-wide">Attendance</th>
              <th className="px-6 py-4 text-label-sm text-on-surface-variant uppercase tracking-wide">Risk</th>
              {onAction && <th className="px-6 py-4 text-label-sm text-on-surface-variant uppercase tracking-wide">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {students.length === 0 ? (
              <tr>
                <td colSpan={onAction ? 6 : 5} className="text-center py-16 text-on-surface-variant">
                  <span className="material-symbols-outlined text-5xl mb-3 block text-outline-variant">person_off</span>
                  No students found
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr
                  key={student._id}
                  className="hover:bg-surface-container-low transition-colors group cursor-pointer"
                  style={{ borderLeft: '4px solid transparent' }}
                  onMouseEnter={(e) => e.currentTarget.style.borderLeftColor = '#3525cd'}
                  onMouseLeave={(e) => e.currentTarget.style.borderLeftColor = 'transparent'}
                  onClick={() => navigate(`/admin/students/${student._id}`)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                        {student.avatar ? (
                          <img src={student.avatar} alt={student.name} className="w-full h-full object-cover rounded-full" />
                        ) : getInitials(student.name)}
                      </div>
                      <div>
                        <div className="text-body-md font-semibold text-on-surface">{student.name}</div>
                        <div className="text-body-sm text-on-surface-variant">{student.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-label-md text-on-surface">{student.studentId}</span>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <div className="text-body-sm text-on-surface">{student.batch}</div>
                    <div className="text-label-sm text-on-surface-variant capitalize">{student.year}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-outline-variant rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${student.attendancePercentage || 0}%`,
                            backgroundColor: student.attendancePercentage >= 80 ? '#006c49' : student.attendancePercentage >= 60 ? '#6b00b7' : '#ba1a1a'
                          }}
                        />
                      </div>
                      <span className="text-label-md font-medium">{student.attendancePercentage?.toFixed(1) || 0}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {riskBadge(student.attendancePercentage || 0)}
                  </td>
                  {onAction && (
                    <td className="px-6 py-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); onAction(student); }}
                        className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-[20px]">more_vert</span>
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentTable;
