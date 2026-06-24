import { useState } from 'react';
import LoginScreen from './components/LoginScreen';
import SignUpScreen from './components/SignUpScreen';
import SuccessScreen from './components/SuccessScreen';
import Toast from './components/Toast';
import './App.css';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    birthdate: '',
    method: '',
  });

  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleNavigate = (screen) => {
    setCurrentScreen(screen);
  };

  const handleAuthSuccess = (data) => {
    setUserData(data);
    setCurrentScreen('success');
  };

  const handleLogout = () => {
    setUserData({ name: '', email: '', phone: '', birthdate: '', method: '' });
    setCurrentScreen('login');
    showToast('Signed out successfully', 'info');
  };

  return (
    <div className="app-container">
      <div className="toast-container">
        {toasts.map((t) => (
          <Toast
            key={t.id}
            message={t.message}
            type={t.type}
            onClose={() => removeToast(t.id)}
          />
        ))}
      </div>

      <div className="screen-card">
        {currentScreen === 'login' && (
          <LoginScreen
            onNavigate={handleNavigate}
            onSuccess={handleAuthSuccess}
            showToast={showToast}
          />
        )}
        {currentScreen === 'signup' && (
          <SignUpScreen
            onNavigate={handleNavigate}
            onSuccess={handleAuthSuccess}
            showToast={showToast}
          />
        )}
        {currentScreen === 'success' && (
          <SuccessScreen userData={userData} onLogout={handleLogout} />
        )}
      </div>
    </div>
  );
}
