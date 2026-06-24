export default function SuccessScreen({ userData, onLogout }) {
  return (
    <div className="success-wrapper">
      <div className="success-icon-container">
        <svg
          className="success-icon-svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <h2 className="success-title">Access Granted</h2>
      <p className="success-subtitle">
        You have successfully authenticated. Here are your account session details:
      </p>

      <div className="dashboard-card animate-fade-in">
        {userData.name && (
          <div className="dashboard-row">
            <span className="dashboard-label">Full Name</span>
            <span className="dashboard-value">{userData.name}</span>
          </div>
        )}

        <div className="dashboard-row">
          <span className="dashboard-label">Email Address</span>
          <span className="dashboard-value">{userData.email}</span>
        </div>

        {userData.phone && (
          <div className="dashboard-row">
            <span className="dashboard-label">Phone Number</span>
            <span className="dashboard-value">{userData.phone}</span>
          </div>
        )}

        {userData.birthdate && (
          <div className="dashboard-row">
            <span className="dashboard-label">Birth of Date</span>
            <span className="dashboard-value">{userData.birthdate}</span>
          </div>
        )}

        <div className="dashboard-row">
          <span className="dashboard-label">Auth Method</span>
          <span className="dashboard-value" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-success)',
              }}
            />
            {userData.method || 'Unknown'}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="btn-primary"
        style={{ width: '100%', background: 'var(--text-primary)', color: 'var(--bg-phone)', boxShadow: 'none' }}
        onClick={onLogout}
      >
        Sign Out
      </button>
    </div>
  );
}
