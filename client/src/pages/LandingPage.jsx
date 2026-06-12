import { Link } from 'react-router-dom';

const stats = [
  { value: '50k+', label: 'Active Students' },
  { value: '100+', label: 'Global Universities' },
  { value: '2.4k', label: 'Active Faculty' },
  { value: '15+', label: 'AI Patent Modules' },
];

const features = [
  {
    icon: 'analytics',
    title: 'Predictive Attendance',
    desc: 'Our AI engine analyzes historical engagement to identify at-risk students before they fall behind, enabling proactive faculty intervention.',
    size: 'lg',
    bg: 'bg-white border border-outline-variant',
    textColor: 'text-on-surface',
  },
  {
    icon: 'security',
    title: 'Secure Governance',
    desc: 'Enterprise-grade encryption for sensitive academic records and faculty research data.',
    size: 'sm',
    bg: 'bg-tertiary-container',
    textColor: 'text-on-tertiary-container',
  },
  {
    icon: 'groups_3',
    title: 'Faculty Hub',
    desc: 'A unified workspace for course coordination, peer review, and departmental communications.',
    size: 'sm',
    bg: 'bg-surface-container-low border border-outline-variant',
    textColor: 'text-on-surface',
  },
  {
    icon: 'auto_awesome',
    title: 'Smart Resource Allocator',
    desc: 'Automated scheduling and classroom allocation based on real-time enrollment density and faculty availability.',
    size: 'lg',
    bg: 'bg-surface-container border border-outline-variant',
    textColor: 'text-on-surface',
  },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-surface border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
            </div>
            <span className="text-headline-md font-bold text-primary">UniSmart</span>
          </div>

          <div className="flex-1"></div>

          <div className="flex items-center gap-3">
            <Link
              to="/faculty/login"
              className="hidden md:flex items-center gap-2 border border-outline-variant text-primary px-4 py-2 rounded-xl text-label-md font-medium hover:bg-surface-container-low transition-colors"
            >
              Faculty Login
            </Link>
            <Link
              to="/admin/login"
              className="flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-xl text-label-md font-medium hover:shadow-lg hover:opacity-95 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
              Admin Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-gradient relative pt-16 pb-16 px-6 md:px-8 overflow-hidden">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-6 animate-fadeIn">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-primary-fixed text-on-primary-fixed px-4 py-2 rounded-full shadow-sm">
                <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                <span className="text-label-sm font-label-sm uppercase tracking-wider">Trusted by Ivy League Institutions</span>
              </div>

              {/* Headline */}
              <h1 className="text-[48px] md:text-[64px] leading-[1.1] font-headline-xl text-on-surface max-w-2xl">
                Next-Gen <span className="text-primary">Academic</span> Excellence
              </h1>

              <p className="text-body-lg text-on-surface-variant max-w-xl">
                Empowering faculty and administration with AI-driven insights, streamlined student management, and unified digital governance.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link
                  to="/admin/login"
                  className="btn-primary text-label-md group"
                >
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">admin_panel_settings</span>
                  Admin Portal
                </Link>
                <Link
                  to="/faculty/login"
                  className="btn-secondary text-label-md"
                >
                  <span className="material-symbols-outlined">supervisor_account</span>
                  Faculty Login
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex items-center gap-6 pt-4 opacity-70">
                <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px]">lock</span>
                  256-bit SSL
                </div>
                <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px]">verified_user</span>
                  SOC 2 Certified
                </div>
                <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px]">cloud</span>
                  99.9% Uptime
                </div>
              </div>
            </div>

            {/* Hero visual */}
            <div className="lg:col-span-5 relative hidden lg:flex items-center justify-center">
              <div className="relative w-full max-w-md">
                {/* Main card */}
                <div className="bg-white rounded-[40px] border border-outline-variant shadow-2xl overflow-hidden aspect-square flex flex-col">
                  <div className="bg-gradient-to-br from-primary to-tertiary-container p-8 flex-1 flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-4 w-full">
                      {[
                        { icon: 'analytics', label: 'AI Insights', color: 'bg-white/20' },
                        { icon: 'group', label: 'Students', color: 'bg-white/20' },
                        { icon: 'event_available', label: 'Attendance', color: 'bg-white/20' },
                        { icon: 'psychology', label: 'ML Models', color: 'bg-white/20' },
                      ].map(({ icon, label, color }) => (
                        <div key={icon} className={`${color} rounded-2xl p-4 flex flex-col items-center gap-2 text-white backdrop-blur-sm`}>
                          <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
                          <span className="text-label-sm font-semibold">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* AI Active card */}
                  <div className="glass-card m-4 p-4 rounded-2xl flex items-center gap-3">
                    <div className="w-12 h-12 bg-secondary-container rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-on-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                    </div>
                    <div>
                      <p className="text-on-surface font-semibold text-body-md">AI Module Active</p>
                      <p className="text-on-surface-variant text-label-sm">Analyzing semester trends</p>
                    </div>
                    <div className="ml-auto w-3 h-3 bg-secondary rounded-full animate-pulse2" />
                  </div>
                </div>

                {/* Floating stat */}
                <div className="absolute -top-4 -left-4 glass-card px-4 py-3 rounded-xl shadow-lg border border-primary-fixed flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary-fixed rounded-lg flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[18px]">trending_up</span>
                  </div>
                  <span className="text-label-md font-bold text-on-surface">98% Retention</span>
                </div>

                {/* Floating stat 2 */}
                <div className="absolute -bottom-4 -right-4 glass-card px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
                  <div className="w-8 h-8 bg-secondary-container rounded-lg flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined text-[18px]">people</span>
                  </div>
                  <span className="text-label-md font-bold text-on-surface">50k+ Students</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-surface border-y border-outline-variant">
          <div className="max-w-[1440px] mx-auto px-6 md:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map(({ value, label }) => (
                <div key={label} className="text-center">
                  <p className="text-[48px] font-bold text-primary leading-none">{value}</p>
                  <p className="text-label-md text-on-surface-variant mt-2">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="py-16 px-6 md:px-8 max-w-[1440px] mx-auto">
          <div className="mb-8">
            <h2 className="text-headline-lg font-headline-lg text-on-surface">Institutional Powerhouse</h2>
            <p className="text-body-md text-on-surface-variant mt-2">The tools you need to lead the next generation of scholars.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Large card */}
            <div className="md:col-span-8 bg-white border border-outline-variant rounded-3xl p-8 hover:shadow-md transition-all group overflow-hidden relative">
              <span className="material-symbols-outlined text-primary text-5xl mb-4 block">analytics</span>
              <h3 className="text-headline-md font-headline-md text-on-surface mb-3">Predictive Attendance</h3>
              <p className="text-body-md text-on-surface-variant max-w-md">
                Our AI engine analyzes historical engagement to identify at-risk students before they fall behind.
              </p>
              <div className="absolute -bottom-8 -right-8 text-[120px] text-primary/5 leading-none select-none group-hover:text-primary/10 transition-colors">
                <span className="material-symbols-outlined" style={{ fontSize: '120px' }}>analytics</span>
              </div>
            </div>

            {/* Purple card */}
            <div className="md:col-span-4 bg-tertiary-container text-on-tertiary-container rounded-3xl p-8 flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <span className="material-symbols-outlined text-5xl mb-4 block" style={{ fontVariationSettings: "'FILL' 1" }}>security</span>
                <h3 className="text-headline-sm font-headline-sm mb-3">Secure Governance</h3>
              </div>
              <p className="text-body-sm">Enterprise-grade encryption for sensitive academic records and faculty research data.</p>
            </div>

            {/* Faculty hub */}
            <div className="md:col-span-4 bg-surface-container-low border border-outline-variant rounded-3xl p-8 hover:shadow-md transition-all">
              <span className="material-symbols-outlined text-secondary text-5xl mb-4 block" style={{ fontVariationSettings: "'FILL' 1" }}>groups_3</span>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-3">Faculty Hub</h3>
              <p className="text-body-sm text-on-surface-variant">A unified workspace for course coordination, peer review, and departmental communications.</p>
            </div>

            {/* Smart resource */}
            <div className="md:col-span-8 bg-surface-container border border-outline-variant rounded-3xl p-8 flex flex-col md:flex-row items-center gap-8 hover:shadow-md transition-all">
              <div className="flex-1">
                <span className="material-symbols-outlined text-primary text-5xl mb-4 block" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                <h3 className="text-headline-md font-headline-md text-on-surface mb-3">Smart Resource Allocator</h3>
                <p className="text-body-md text-on-surface-variant">Automated scheduling and classroom allocation based on real-time enrollment density.</p>
              </div>
              <div className="flex-shrink-0 grid grid-cols-2 gap-3">
                {['calendar_month', 'meeting_room', 'dynamic_feed', 'schedule'].map(icon => (
                  <div key={icon} className="w-20 h-20 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined text-primary">{icon}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-6 md:px-8 bg-primary">
          <div className="max-w-[1440px] mx-auto text-center">
            <h2 className="text-headline-lg font-headline-lg text-on-primary mb-4">Ready to transform your institution?</h2>
            <p className="text-body-lg text-on-primary/80 mb-8 max-w-xl mx-auto">Join 100+ universities already using UniSmart to empower their faculty and students.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/admin/login" className="bg-white text-primary font-medium px-8 py-3 rounded-xl hover:shadow-lg transition-all">
                Get Started Free
              </Link>
              <Link to="/faculty/login" className="border-2 border-white/40 text-white font-medium px-8 py-3 rounded-xl hover:bg-white/10 transition-all">
                Faculty Access
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-inverse-surface text-inverse-on-surface pt-16 pb-8">
        <div className="max-w-[1440px] mx-auto px-6 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 border-b border-outline/30 pb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
                </div>
                <span className="text-headline-md font-bold text-white">UniSmart</span>
              </div>
              <p className="text-body-sm text-outline-variant max-w-xs">
                Defining the next standard for academic management systems worldwide.
              </p>
            </div>

            {[
              {
                title: 'Platform',
                links: ['Admin Dashboard', 'Faculty Portal', 'Student Records', 'AI Insights'],
              },
              {
                title: 'Institution',
                links: ['Accreditation', 'Research Partners', 'Privacy Policy', 'System Status'],
              },
              {
                title: 'Contact',
                links: ['support@unismart.edu', 'Silicon Valley, CA'],
              },
            ].map(({ title, links }) => (
              <div key={title}>
                <h4 className="text-label-md font-label-md text-white mb-4 uppercase tracking-widest">{title}</h4>
                <ul className="space-y-3">
                  {links.map(link => (
                    <li key={link}>
                      <a href="#" className="text-body-sm text-outline-variant hover:text-white transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-label-sm text-outline-variant">© 2024 UniSmart Institutional Technologies. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-label-sm text-outline-variant hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="text-label-sm text-outline-variant hover:text-white transition-colors">Accessibility</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
