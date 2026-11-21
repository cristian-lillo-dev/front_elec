import React, { useState, useEffect } from 'react';
import Auth from './Auth';
import Dashboard from './Dashboard';
import PliegosRIC from './PliegosRIC';

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [vistaActual, setVistaActual] = useState('dashboard');

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [usuario, vistaActual]);

  const handleLoginExitoso = (datosUsuario) => {
    setUsuario(datosUsuario);
    setVistaActual('dashboard');
  };

  const handleLogout = () => {
    setUsuario(null);
    setVistaActual('dashboard');
    localStorage.removeItem('token');
  };

  const accionesDashboardNavbar = [
    {
      label: '⚡ PLIEGOS RIC',
      variant: 'oscuro',
      onClick: () => setVistaActual('pliegos'),
    },
  ];

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 font-mono selection:bg-[#9fef00] selection:text-slate-950">
      {!usuario ? (
        <Auth onLoginExitoso={handleLoginExitoso} />
      ) : vistaActual === 'pliegos' ? (
        <PliegosRIC
          user={usuario}
          onLogout={handleLogout}
          onVolver={() => setVistaActual('dashboard')}
        />
      ) : (
        <Dashboard
          user={usuario}
          onLogout={handleLogout}
          accionesSecundarias={accionesDashboardNavbar}
        />
      )}
    </div>
  );
}