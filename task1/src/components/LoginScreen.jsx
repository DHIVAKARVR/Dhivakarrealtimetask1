import { useState } from 'react';
import logoImg from '../assets/Images/logo.svg';

export default function LoginScreen({ onNavigate, onSuccess, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (val) => {
    if (!val) return 'Email is required';
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
    if (!emailRegex.test(val)) return 'Email must be a valid @gmail.com address';
    return '';
  };

  const validatePassword = (val) => {
    if (!val) return 'Password is required';
    if (val.length < 8) return 'Password must be at least 8 characters';
    if (!/[0-9]/.test(val)) return 'Password must contain at least 1 number';
    if (!/[^A-Za-z0-9]/.test(val)) return 'Password must contain at least 1 special character';
    return '';
  };

  const handleBlur = (field) => {
    if (field === 'email') {
      const emailErr = validateEmail(email);
      setErrors((prev) => ({ ...prev, email: emailErr }));
    }
    if (field === 'password') {
      const passErr = validatePassword(password);
      setErrors((prev) => ({ ...prev, password: passErr }));
    }
  };

  const handleChange = (field, value) => {
    if (field === 'email') {
      setEmail(value);
      if (errors.email) {
        setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
      }
    }
    if (field === 'password') {
      setPassword(value);
      if (errors.password) {
        setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);

    if (emailErr || passErr) {
      setErrors({ email: emailErr, password: passErr });
      showToast('Please fix the errors in the form', 'error');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      showToast('Successfully logged in!', 'success');
      onSuccess({ email, name: email.split('@')[0], method: 'Credentials' });
    }, 1200);
  };

  const handleSocialLogin = (platform) => {
    showToast(`Connecting with ${platform}...`, 'info');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showToast(`Successfully logged in via ${platform}!`, 'success');
      onSuccess({
        email: `${platform.toLowerCase()}user@example.com`,
        name: `${platform} User`,
        method: platform,
      });
    }, 1000);
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter your email address to reset password', 'info');
      setErrors((prev) => ({ ...prev, email: 'Email required to reset password' }));
      return;
    }
    const emailErr = validateEmail(email);
    if (emailErr) {
      setErrors((prev) => ({ ...prev, email: emailErr }));
      showToast(emailErr, 'error');
      return;
    }
    showToast(`Password reset link sent to ${email}`, 'success');
  };

  return (
    <div className="screen-wrapper">

      <div className="logo-container">

        <img src={logoImg} className="logo-icon-svg" alt="Logo" />
        <span className="logo-text">Logoipsum</span>
      </div>

      <h2 className="screen-title">Sign in to your Account</h2>
      <p className="screen-subtitle">Enter your email and password to log in</p>

      <form onSubmit={handleSubmit} className="form-container" noValidate>

        <div className="form-group">
          <label className="input-label" htmlFor="login-email">Email</label>
          <div className="input-wrapper">
            <input
              id="login-email"
              type="email"
              className={`form-input ${errors.email ? 'has-error' : ''}`}
              placeholder="Loisbecket@gmail.com"
              value={email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              disabled={isLoading}
              required
            />
          </div>
          {errors.email && (
            <div className="error-text">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {errors.email}
            </div>
          )}
        </div>

        <div className="form-group">
          <div className="label-row">
            <label className="input-label" htmlFor="login-password">Password</label>
            <a href="#forgot" className="forgot-link" onClick={handleForgotPassword}>
              Forgot Password?
            </a>
          </div>
          <div className="input-wrapper">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input has-icon ${errors.password ? 'has-error' : ''}`}
              placeholder="********"
              value={password}
              onChange={(e) => handleChange('password', e.target.value)}
              onBlur={() => handleBlur('password')}
              disabled={isLoading}
              required
            />
            <button
              type="button"
              className="input-icon-btn"
              onClick={() => setShowPassword(!showPassword)}
              title={showPassword ? 'Hide password' : 'Show password'}
              disabled={isLoading}
            >
              {showPassword ? (

                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (

                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {errors.password && (
            <div className="error-text">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {errors.password}
            </div>
          )}
        </div>

        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading ? (
            <div className="spinner" />
          ) : (
            'Login'
          )}
        </button>
      </form>

      <div className="divider">Or</div>

      <div className="social-group">
        <button type="button" className="btn-social" onClick={() => handleSocialLogin('Google')} disabled={isLoading}>

          <svg className="social-logo" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3A11.966 11.966 0 0 0 12 0C7.309 0 3.268 2.568 1.132 6.368l4.134 3.397Z"
            />
            <path
              fill="#4285F4"
              d="M23.49 12.275c0-.825-.075-1.62-.215-2.385H12v4.51h6.46A5.523 5.523 0 0 1 16.08 18l4.08 3.16c2.39-2.2 3.77-5.435 3.77-8.885Z"
            />
            <path
              fill="#FBBC05"
              d="M5.266 14.235 1.132 17.63A11.942 11.942 0 0 0 12 24c3.24 0 5.97-1.075 7.96-2.92l-4.08-3.16a7.125 7.125 0 0 1-10.614-3.685Z"
            />
            <path
              fill="#34A853"
              d="M5.266 9.765A7.125 7.125 0 0 1 12 4.909v-4.909c-4.69 0-8.625 2.87-10.868 7.032l4.134 2.732Z"
            />
          </svg>
          Continue with Google
        </button>

        <button type="button" className="btn-social" onClick={() => handleSocialLogin('Facebook')} disabled={isLoading}>

          <svg className="social-logo" viewBox="0 0 24 24" fill="#1877F2">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          Continue with Facebook
        </button>
      </div>

      <div className="screen-footer">
        Don't have an account?
        <a href="#signup" className="footer-link" onClick={(e) => { e.preventDefault(); onNavigate('signup'); }}>
          Sign Up
        </a>
      </div>
    </div>
  );
}
