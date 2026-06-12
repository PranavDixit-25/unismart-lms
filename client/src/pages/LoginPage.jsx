import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import OTPInput from '../components/ui/OTPInput';
import Button from '../components/ui/Button';

const LoginPage = ({ role = 'super_admin' }) => {
  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(59);
  const [canResend, setCanResend] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const isAdmin = role === 'super_admin';

  // Redirect if already logged in
  useEffect(() => {
    if (user) navigate(isAdmin ? '/admin/dashboard' : '/faculty/dashboard');
  }, [user]);

  // Countdown timer
  useEffect(() => {
    if (step !== 'otp') return;
    setTimer(59);
    setCanResend(false);
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError('');
    try {
      const res = await authService.requestOTP(email, role);
      toast.success('OTP sent successfully.');
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter the complete 6-digit code.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await authService.verifyOTP(email, otp, role);
      login(res.data.user, res.data.token);
      navigate(isAdmin ? '/admin/dashboard' : '/faculty/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    setOtp('');
    setError('');
    try {
      const res = await authService.requestOTP(email, role);
      toast.success('OTP sent successfully.');
      setCanResend(false);
    } catch {
      setError('Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      {/* Background blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-24 w-80 h-80 bg-secondary/5 rounded-full blur-3xl floating-element" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-64 h-64 bg-tertiary/3 rounded-full blur-3xl" />
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-8 relative z-10">
        <div className="w-full max-w-[480px]">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8 text-center">
            <Link to="/" className="group">
              <div className="w-16 h-16 bg-primary-container rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-white text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
              </div>
            </Link>
            <h1 className="text-headline-md font-headline-md text-on-surface mb-1">UniSmart</h1>
            <p className="text-label-md text-outline tracking-widest uppercase">Academic Excellence</p>
            <div className="mt-3 inline-flex items-center gap-2 bg-primary-fixed/60 text-on-primary-fixed px-3 py-1 rounded-full text-label-sm">
              <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                {isAdmin ? 'admin_panel_settings' : 'supervisor_account'}
              </span>
              {isAdmin ? 'Super Admin Portal' : 'Faculty Portal'}
            </div>
          </div>

          {/* Main Card */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 md:p-8 shadow-sm">
            {step === 'email' ? (
              <>
                <div className="mb-6 text-center">
                  <h2 className="text-headline-sm font-headline-sm text-on-surface mb-2">Sign In</h2>
                  <p className="text-body-md text-on-surface-variant">
                    Enter your university email to receive a secure one-time code.
                  </p>
                </div>

                <form onSubmit={handleRequestOTP} className="space-y-4">
                  <div>
                    <label className="text-label-md font-medium text-on-surface-variant block mb-2">University Email</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">mail</span>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder={isAdmin ? 'admin@university.edu' : 'faculty@university.edu'}
                        required
                        className="input-field pl-10"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 bg-error-container text-on-error-container px-4 py-3 rounded-lg text-body-sm">
                      <span className="material-symbols-outlined text-[18px]">error</span>
                      {error}
                    </div>
                  )}

                  <Button type="submit" loading={loading} className="w-full" iconEnd="arrow_forward">
                    Send OTP Code
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  <p className="text-body-sm text-on-surface-variant">
                    {isAdmin ? 'Are you faculty?' : 'Are you an admin?'}{' '}
                    <Link
                      to={isAdmin ? '/faculty/login' : '/admin/login'}
                      className="text-primary hover:underline font-medium"
                    >
                      {isAdmin ? 'Faculty Login' : 'Admin Login'}
                    </Link>
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="mb-6 text-center">
                  <div className="w-12 h-12 bg-secondary-container rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-on-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>mark_email_read</span>
                  </div>
                  <h2 className="text-headline-sm font-headline-sm text-on-surface mb-2">Verify Your Identity</h2>
                  <p className="text-body-md text-on-surface-variant">
                    We sent a 6-digit code to <strong>{email}</strong>
                  </p>
                  <button
                    onClick={() => { setStep('email'); setError(''); }}
                    className="text-primary text-label-sm hover:underline mt-1"
                  >
                    Change email
                  </button>
                </div>



                <form onSubmit={handleVerifyOTP} className="space-y-6">
                  <OTPInput length={6} value={otp} onChange={setOtp} disabled={loading} />

                  {error && (
                    <div className="flex items-center gap-2 bg-error-container text-on-error-container px-4 py-3 rounded-lg text-body-sm">
                      <span className="material-symbols-outlined text-[18px]">error</span>
                      {error}
                    </div>
                  )}

                  <Button type="submit" loading={loading} className="w-full h-12" iconEnd="arrow_forward">
                    Verify & Continue
                  </Button>
                </form>

                <div className="mt-6 flex flex-col items-center gap-3">
                  {!canResend ? (
                    <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      Resend code in{' '}
                      <span className="font-bold text-primary">
                        00:{String(timer).padStart(2, '0')}
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={handleResend}
                      disabled={loading}
                      className="text-label-md text-primary hover:underline font-medium"
                    >
                      Resend OTP
                    </button>
                  )}
                  <a href="mailto:support@unismart.edu" className="text-body-sm text-outline hover:text-on-surface transition-colors flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">help_outline</span>
                    Having trouble? Contact support
                  </a>
                </div>
              </>
            )}
          </div>

          {/* Trust badges */}
          <div className="mt-6 flex justify-center items-center gap-6 opacity-60">
            <div className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              Secure 256-bit SSL
            </div>
            <div className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px]">verified_user</span>
              Privacy Protected
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center relative z-10">
        <p className="text-label-sm text-outline">© 2024 UniSmart Academic Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LoginPage;
