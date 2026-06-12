import Badge from '../ui/Badge';

const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'FA';

const FacultyCard = ({ faculty, onViewProfile }) => {
  const displayName = faculty.name || (faculty.email ? faculty.email.split('@')[0] : 'Unknown');
  const statusVariant = faculty.status === 'Active' ? 'success' : faculty.status === 'On Leave' ? 'error' : 'neutral';

  return (
    <div className="bg-white border border-outline-variant p-6 rounded-xl hover:shadow-md transition-all group relative">
      <div className="flex justify-between items-start mb-4">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-surface-container-high flex items-center justify-center text-primary font-bold text-xl">
          {faculty.avatar ? (
            <img src={faculty.avatar} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            <span>{getInitials(displayName)}</span>
          )}
        </div>
        <Badge variant={statusVariant}>{faculty.status || 'Active'}</Badge>
      </div>

      <h3 className="text-headline-sm font-headline-sm text-on-surface mb-1 truncate" title={displayName}>{displayName}</h3>
      <p className="text-body-sm text-primary font-semibold mb-1">{faculty.designation || 'Faculty'}</p>
      <p className="text-body-sm text-on-surface-variant mb-4">{faculty.department}</p>

      <div className="flex items-center justify-between pt-4 border-t border-outline-variant">
        <div className="flex -space-x-1">
          {(faculty.courses || []).slice(0, 3).map((course, i) => (
            <span
              key={i}
              className="w-8 h-8 rounded-full bg-primary-container/20 border-2 border-white flex items-center justify-center text-[10px] font-bold text-primary"
            >
              {course.slice(0, 2).toUpperCase()}
            </span>
          ))}
        </div>
        <button
          onClick={() => onViewProfile?.(faculty)}
          className="text-primary hover:underline text-label-md font-medium"
        >
          View Profile
        </button>
      </div>

      <button className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-2 text-on-surface-variant hover:text-primary transition-all rounded-full hover:bg-surface-container-low">
        <span className="material-symbols-outlined text-[20px]">more_vert</span>
      </button>
    </div>
  );
};

export default FacultyCard;
