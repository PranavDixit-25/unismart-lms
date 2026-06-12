import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

const FacultyProfile = () => {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    designation: user?.designation || 'Associate Professor',
    department: user?.department || 'Computer Science',
    phone: user?.phone || '',
    bio: user?.bio || '',
    courses: user?.courses || ['CS101', 'CS202', 'CS301'],
    officeHours: user?.officeHours || 'Mon, Wed 2-4 PM',
    officeRoom: user?.officeRoom || 'Room 301, CS Block',
  });

  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'FA';

  return (
    <DashboardLayout title="My Profile">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col items-center text-center">
            <div className="relative mb-4">
              <div className="w-28 h-28 rounded-2xl bg-primary-fixed flex items-center justify-center text-primary text-4xl font-bold shadow-sm">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-2xl" />
                ) : getInitials(user?.name)}
              </div>
              {editing && (
                <button className="absolute -bottom-2 -right-2 w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center shadow-md">
                  <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                </button>
              )}
            </div>

            <h2 className="text-headline-sm font-headline-sm text-on-surface">{user?.name}</h2>
            <p className="text-label-md text-primary font-semibold mb-1">{formData.designation}</p>
            <p className="text-body-sm text-on-surface-variant">{formData.department}</p>

            <div className="mt-4 w-full space-y-2">
              <div className="flex items-center gap-3 py-2 border-t border-outline-variant text-body-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-primary">mail</span>
                {user?.email}
              </div>
              <div className="flex items-center gap-3 py-2 border-t border-outline-variant text-body-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-primary">call</span>
                {formData.phone || 'Not set'}
              </div>
              <div className="flex items-center gap-3 py-2 border-t border-outline-variant text-body-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-primary">location_on</span>
                {formData.officeRoom}
              </div>
            </div>

            <Button onClick={() => setEditing(!editing)} variant={editing ? 'secondary' : 'primary'} className="mt-4 w-full" icon={editing ? 'close' : 'edit'}>
              {editing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>

          {/* Course tags */}
          <div className="bg-surface border border-outline-variant rounded-xl p-5">
            <h4 className="text-label-sm uppercase text-on-surface-variant tracking-widest mb-3">Current Courses</h4>
            <div className="flex flex-wrap gap-2">
              {formData.courses.map(course => (
                <span key={course} className="bg-primary-fixed text-on-primary-fixed px-3 py-1.5 rounded-lg text-label-md font-medium">
                  {course}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-xl p-5">
            <h4 className="text-label-sm uppercase text-on-surface-variant tracking-widest mb-3">Office Hours</h4>
            <div className="flex items-center gap-2 text-body-md text-on-surface">
              <span className="material-symbols-outlined text-primary">schedule</span>
              {formData.officeHours}
            </div>
          </div>
        </div>

        {/* Edit Form / Info */}
        <div className="lg:col-span-8 space-y-4">
          {editing ? (
            <div className="bg-surface border border-outline-variant rounded-xl p-6 space-y-4 animate-fadeIn">
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-4">Edit Profile</h3>

              {[
                { label: 'Full Name', key: 'name', type: 'text' },
                { label: 'Designation', key: 'designation', type: 'text' },
                { label: 'Department', key: 'department', type: 'text' },
                { label: 'Phone Number', key: 'phone', type: 'tel' },
                { label: 'Office Room', key: 'officeRoom', type: 'text' },
                { label: 'Office Hours', key: 'officeHours', type: 'text' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="text-label-md text-on-surface-variant block mb-1">{label}</label>
                  <input
                    type={type}
                    value={formData[key]}
                    onChange={e => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
                    className="input-field"
                  />
                </div>
              ))}

              <div>
                <label className="text-label-md text-on-surface-variant block mb-1">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={e => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  rows={4}
                  placeholder="Tell students and peers about yourself..."
                  className="input-field resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button icon="save" className="flex-1">Save Changes</Button>
                <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <>
              {/* My Performance Overview */}
              <div className="bg-surface border border-outline-variant rounded-xl p-6 animate-fadeIn">
                <h3 className="text-headline-sm font-headline-sm text-on-surface mb-4">Performance Overview</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Students', value: '156', icon: 'group', color: 'text-primary' },
                    { label: 'Avg. Attendance', value: '88%', icon: 'event_available', color: 'text-secondary' },
                    { label: 'Courses Active', value: '4', icon: 'menu_book', color: 'text-tertiary' },
                    { label: 'At-Risk Students', value: '12', icon: 'warning', color: 'text-error' },
                  ].map(({ label, value, icon, color }) => (
                    <div key={label} className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/30">
                      <span className={`material-symbols-outlined ${color} mb-2 block`} style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
                      <p className={`text-headline-sm font-headline-sm ${color}`}>{value}</p>
                      <p className="text-label-sm text-on-surface-variant">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bio */}
              <div className="bg-surface border border-outline-variant rounded-xl p-6">
                <h4 className="text-label-sm uppercase text-on-surface-variant tracking-widest mb-3">About Me</h4>
                <p className="text-body-md text-on-surface leading-relaxed">
                  {formData.bio || 'Experienced educator with over 10 years in higher education. Specializing in algorithms, data structures, and machine learning. Passionate about student success and academic excellence.'}
                </p>
              </div>

              {/* Recent Activity */}
              <div className="bg-surface border border-outline-variant rounded-xl p-6">
                <h4 className="text-label-sm uppercase text-on-surface-variant tracking-widest mb-4">Recent Activity</h4>
                <div className="space-y-4">
                  {[
                    { icon: 'event_available', text: 'Marked attendance for CS101 — 42/42 students', time: '2 hours ago', color: 'text-secondary' },
                    { icon: 'warning', text: 'Flagged 3 at-risk students for MA202', time: 'Yesterday', color: 'text-error' },
                    { icon: 'download', text: 'Exported attendance report for CS202', time: '2 days ago', color: 'text-primary' },
                    { icon: 'edit', text: 'Updated attendance for Elena Rodriguez', time: '3 days ago', color: 'text-tertiary' },
                  ].map(({ icon, text, time, color }) => (
                    <div key={text} className="flex items-start gap-3">
                      <div className={`w-9 h-9 bg-surface-container rounded-full flex items-center justify-center flex-shrink-0 ${color}`}>
                        <span className="material-symbols-outlined text-[18px]">{icon}</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-body-sm text-on-surface">{text}</p>
                        <p className="text-label-sm text-on-surface-variant mt-0.5">{time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FacultyProfile;
