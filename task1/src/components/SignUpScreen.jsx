import { useState, useMemo, useRef } from 'react';

const COUNTRIES = [
  { name: 'Denmark', code: '+45', flag: '🇩🇰', placeholder: '41 726-0592', pattern: /^\d{2}\s\d{3}-\d{4}$/, digits: 9 },
  { name: 'India', code: '+91', flag: '🇮🇳', placeholder: '98765 43210', pattern: /^\d{5}\s\d{5}$/, digits: 10 },
  { name: 'United States', code: '+1', flag: '🇺🇸', placeholder: '201 555-0123', pattern: /^\d{3}\s\d{3}-\d{4}$/, digits: 10 },
  { name: 'United Kingdom', code: '+44', flag: '🇬🇧', placeholder: '7911 123456', pattern: /^\d{4}\s\d{6}$/, digits: 10 },
  { name: 'Germany', code: '+49', flag: '🇩🇪', placeholder: '151 23456789', pattern: /^\d{3}\s\d{8}$/, digits: 11 },
  { name: 'Canada', code: '+1', flag: '🇨🇦', placeholder: '416 555-0199', pattern: /^\d{3}\s\d{3}-\d{4}$/, digits: 10 },
  { name: 'Australia', code: '+61', flag: '🇦🇺', placeholder: '412 345 678', pattern: /^\d{3}\s\d{3}\s\d{3}$/, digits: 9 },
];

export default function SignUpScreen({ onNavigate, onSuccess, showToast }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const nativeDateRef = useRef(null);

  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter((c) =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.code.includes(countrySearch)
    );
  }, [countrySearch]);

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, text: 'None', color: '#e2e8f0' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { score: 1, text: 'Weak ⚠️', color: '#ef4444' };
    if (score <= 3) return { score: 2, text: 'Medium ⚡', color: '#f59e0b' };
    return { score: 3, text: 'Strong 💪', color: '#10b981' };
  }, [password]);

  const handleBirthdateChange = (e) => {
    let value = e.target.value.replace(/\D/g, ''); 
    if (value.length > 8) value = value.substring(0, 8);

    let formatted = '';
    if (value.length > 0) {
      formatted += value.substring(0, 2);
    }
    if (value.length > 2) {
      formatted += '/' + value.substring(2, 4);
    }
    if (value.length > 4) {
      formatted += '/' + value.substring(4, 8);
    }

    setBirthdate(formatted);

    if (errors.birthdate) {
      setErrors((prev) => ({ ...prev, birthdate: validateBirthdate(formatted) }));
    }
  };

  const handleNativeDateChange = (e) => {
    const rawVal = e.target.value; 
    if (!rawVal) return;
    const [year, month, day] = rawVal.split('-');
    const formatted = `${day}/${month}/${year}`;
    setBirthdate(formatted);
    if (errors.birthdate) {
      setErrors((prev) => ({ ...prev, birthdate: '' }));
    }
  };

  const handlePhoneChange = (e) => {
    const rawDigits = e.target.value.replace(/\D/g, '');
    const maxDigits = selectedCountry.digits;
    let trimmed = rawDigits.substring(0, maxDigits);

    let formatted = trimmed;
    if (selectedCountry.name === 'Denmark' && trimmed.length > 2) {
      formatted = `${trimmed.substring(0, 2)} ${trimmed.substring(2, 5)}`;
      if (trimmed.length > 5) {
        formatted += `-${trimmed.substring(5, 9)}`;
      }
    } else if ((selectedCountry.name === 'United States' || selectedCountry.name === 'Canada') && trimmed.length > 3) {
      formatted = `${trimmed.substring(0, 3)} ${trimmed.substring(3, 6)}`;
      if (trimmed.length > 6) {
        formatted += `-${trimmed.substring(6, 10)}`;
      }
    } else if (selectedCountry.name === 'India' && trimmed.length > 5) {
      formatted = `${trimmed.substring(0, 5)} ${trimmed.substring(5, 10)}`;
    } else if (selectedCountry.name === 'United Kingdom' && trimmed.length > 4) {
      formatted = `${trimmed.substring(0, 4)} ${trimmed.substring(4, 10)}`;
    } else if (selectedCountry.name === 'Germany' && trimmed.length > 3) {
      formatted = `${trimmed.substring(0, 3)} ${trimmed.substring(3, 11)}`;
    } else if (selectedCountry.name === 'Australia' && trimmed.length > 3) {
      formatted = `${trimmed.substring(0, 3)} ${trimmed.substring(3, 6)}`;
      if (trimmed.length > 6) {
        formatted += ` ${trimmed.substring(6, 9)}`;
      }
    }

    setPhone(formatted);
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: validatePhone(formatted) }));
    }
  };

  const validateName = (val) => {
    if (!val.trim()) return 'Full name is required';
    if (val.trim().length < 3) return 'Name must be at least 3 characters';
    return '';
  };

  const validateEmail = (val) => {
    if (!val) return 'Email is required';
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
    if (!emailRegex.test(val)) return 'Email must be a valid @gmail.com address';
    return '';
  };

  const validateBirthdate = (val) => {
    if (!val) return 'Birthdate is required';
    if (val.length < 10) return 'Format must be DD/MM/YYYY';

    const parts = val.split('/');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; 
    const year = parseInt(parts[2], 10);

    const date = new Date(year, month, day);
    const today = new Date();

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return 'Please enter a valid calendar date';
    }

    if (date > today) {
      return 'Birthdate cannot be in the future';
    }

    const age = today.getFullYear() - year;
    if (age > 120 || age < 13) {
      return 'Age must be between 13 and 120 years';
    }

    return '';
  };

  const validatePhone = (val) => {
    const rawDigits = val.replace(/\D/g, '');
    if (!rawDigits) return 'Phone number is required';
    if (rawDigits.length < selectedCountry.digits) {
      return `Phone number must be ${selectedCountry.digits} digits`;
    }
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
    let err = '';
    switch (field) {
      case 'name':
        err = validateName(fullName);
        break;
      case 'email':
        err = validateEmail(email);
        break;
      case 'birthdate':
        err = validateBirthdate(birthdate);
        break;
      case 'phone':
        err = validatePhone(phone);
        break;
      case 'password':
        err = validatePassword(password);
        break;
      default:
        break;
    }
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    setPhone(''); 
    setErrors((prev) => ({ ...prev, phone: '' }));
    setShowCountryModal(false);
    setCountrySearch('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nameErr = validateName(fullName);
    const emailErr = validateEmail(email);
    const birthErr = validateBirthdate(birthdate);
    const phoneErr = validatePhone(phone);
    const passErr = validatePassword(password);

    if (nameErr || emailErr || birthErr || phoneErr || passErr) {
      setErrors({
        name: nameErr,
        email: emailErr,
        birthdate: birthErr,
        phone: phoneErr,
        password: passErr,
      });
      showToast('Please fix validation errors before registering', 'error');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showToast('Registration successful!', 'success');
      onSuccess({
        name: fullName,
        email,
        birthdate,
        phone: `${selectedCountry.code} ${phone}`,
        method: 'Registration',
      });
    }, 1500);
  };

  return (
    <div className="screen-wrapper">

      <div className="nav-header">
        <button
          type="button"
          className="back-btn"
          onClick={() => onNavigate('login')}
          title="Back to login"
          aria-label="Back to login"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
      </div>

      <h2 className="screen-title">Sign up</h2>
      <p className="screen-subtitle">Create an account to continue</p>

      <form onSubmit={handleSubmit} className="form-container" noValidate>

        <div className="form-group">
          <label className="input-label" htmlFor="register-name">Full Name</label>
          <div className="input-wrapper">
            <input
              id="register-name"
              type="text"
              className={`form-input ${errors.name ? 'has-error' : ''}`}
              placeholder="Lois Becket"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: validateName(e.target.value) }));
                }
              }}
              onBlur={() => handleBlur('name')}
              disabled={isLoading}
              required
            />
          </div>
          {errors.name && (
            <div className="error-text">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {errors.name}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="input-label" htmlFor="register-email">Email</label>
          <div className="input-wrapper">
            <input
              id="register-email"
              type="email"
              className={`form-input ${errors.email ? 'has-error' : ''}`}
              placeholder="Loisbecket@gmail.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: validateEmail(e.target.value) }));
                }
              }}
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
          <label className="input-label" htmlFor="register-birthdate">Birth of date</label>
          <div className="input-wrapper">
            <input
              id="register-birthdate"
              type="text"
              className={`form-input has-icon ${errors.birthdate ? 'has-error' : ''}`}
              placeholder="18/08/2024"
              value={birthdate}
              onChange={handleBirthdateChange}
              onBlur={() => handleBlur('birthdate')}
              disabled={isLoading}
              required
            />

            <input
              type="date"
              ref={nativeDateRef}
              onChange={handleNativeDateChange}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'pointer',
                pointerEvents: 'none',
              }}
              disabled={isLoading}
            />
            <button
              type="button"
              className="input-icon-btn"
              onClick={() => nativeDateRef.current && nativeDateRef.current.showPicker()}
              title="Open calendar picker"
              disabled={isLoading}
              style={{ pointerEvents: 'auto' }}
            >

              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>
          </div>
          {errors.birthdate && (
            <div className="error-text">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {errors.birthdate}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="input-label" htmlFor="register-phone">Phone Number</label>
          <div className="phone-input-wrapper">
            <button
              type="button"
              className="country-select-btn"
              onClick={() => setShowCountryModal(true)}
              title="Select country code"
              disabled={isLoading}
            >
              <span className="country-flag">{selectedCountry.flag}</span>
              <span className="country-code">{selectedCountry.code}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <input
              id="register-phone"
              type="tel"
              className={`form-input phone-number-input ${errors.phone ? 'has-error' : ''}`}
              placeholder={selectedCountry.placeholder}
              value={phone}
              onChange={handlePhoneChange}
              onBlur={() => handleBlur('phone')}
              disabled={isLoading}
              required
            />
          </div>
          {errors.phone && (
            <div className="error-text">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {errors.phone}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="input-label" htmlFor="register-password">Set Password</label>
          <div className="input-wrapper">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input has-icon ${errors.password ? 'has-error' : ''}`}
              placeholder="********"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: validatePassword(e.target.value) }));
                }
              }}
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

          {password && (
            <div className="strength-indicator">
              <div className="strength-bar-container">
                <div
                  className="strength-bar"
                  style={{
                    backgroundColor: passwordStrength.score >= 1 ? passwordStrength.color : '',
                  }}
                />
                <div
                  className="strength-bar"
                  style={{
                    backgroundColor: passwordStrength.score >= 2 ? passwordStrength.color : '',
                  }}
                />
                <div
                  className="strength-bar"
                  style={{
                    backgroundColor: passwordStrength.score >= 3 ? passwordStrength.color : '',
                  }}
                />
              </div>
              <div className="strength-text" style={{ color: passwordStrength.color }}>
                <span>Strength:</span>
                <span>{passwordStrength.text}</span>
              </div>
            </div>
          )}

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

        <button type="submit" className="btn-primary" style={{ marginTop: '16px' }} disabled={isLoading}>
          {isLoading ? <div className="spinner" /> : 'Register'}
        </button>
      </form>

      <div className="screen-footer" style={{ paddingTop: '32px' }}>
        Already have an account?
        <a href="#login" className="footer-link" onClick={(e) => { e.preventDefault(); onNavigate('login'); }}>
          Login
        </a>
      </div>

      {showCountryModal && (
        <div className="country-overlay" onClick={() => setShowCountryModal(false)}>
          <div className="country-modal" onClick={(e) => e.stopPropagation()}>
            <div className="country-modal-header">
              <span className="country-modal-title">Select Country</span>
              <button
                type="button"
                className="country-close-btn"
                onClick={() => setShowCountryModal(false)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="country-search-wrapper">
              <svg className="country-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="country-search-input"
                placeholder="Search country name or code..."
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                autoFocus
              />
            </div>

            <div className="country-list custom-scrollbar">
              {filteredCountries.length > 0 ? (
                filteredCountries.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className="country-item"
                    onClick={() => handleCountrySelect(c)}
                  >
                    <div className="country-item-left">
                      <span className="country-flag">{c.flag}</span>
                      <span className="country-item-name">{c.name}</span>
                    </div>
                    <span className="country-item-code">{c.code}</span>
                  </button>
                ))
              ) : (
                <div style={{ padding: '16px', textAlign: 'center', fontSize: '13px', color: 'var(--text-tertiary)' }}>
                  No countries match your search
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
