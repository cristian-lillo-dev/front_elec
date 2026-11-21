import React, { useState, useEffect } from 'react';
import logoImg from './assets/logo_s.png';
import { sfx } from './soundEffects';

export default function NavbarHUD({
  subtitulo = 'SISTEMA NORMATIVO SEC RIC',
  onLogoClick,
  accionPrincipal = null, // { label: '...', onClick: fn, variant: 'verde' | 'oscuro' | 'ambar' }
  accionesSecundarias = [], // [{ label: '...', onClick: fn, variant: 'verde' | 'oscuro' | 'ambar' }]
  accionesExtraMovil = [], // [{ label: '...', onClick: fn, variant?: 'verde' | 'oscuro' }]
  onLogout = null,
  mostrarSfx = true,
  noPrint = false,
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [sonidoMuteado, setSonidoMuteado] = useState(() =>
    typeof sfx?.isMuted === 'function' ? sfx.isMuted() : false
  );

  useEffect(() => {
    const cerrarMenu = () => setMenuAbierto(false);
    window.addEventListener('hashchange', cerrarMenu);
    return () => window.removeEventListener('hashchange', cerrarMenu);
  }, []);

  const handleToggleMute = () => {
    if (typeof sfx?.toggleMute === 'function') {
      const nuevoEstado = sfx.toggleMute();
      setSonidoMuteado(nuevoEstado);
    }
  };

  const handleLogo = () => {
    setMenuAbierto(false);
    if (typeof sfx?.playClick === 'function') sfx.playClick();
    if (onLogoClick) onLogoClick();
  };

  const handleSalir = () => {
    setMenuAbierto(false);
    if (typeof sfx?.playClick === 'function') sfx.playClick();
    if (onLogout) onLogout();
  };

  const getButtonClasses = (variant = 'oscuro', esMovil = false) => {
    const baseSize = esMovil
      ? 'w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-center'
      : 'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider';

    if (variant === 'verde') {
      return `${baseSize} bg-[#112614] hover:bg-[#9fef00] text-[#9fef00] hover:text-slate-950 border border-[#9fef00]/50 shadow-md transition cursor-pointer shrink-0`;
    }
    if (variant === 'ambar') {
      return `${baseSize} bg-[#ffb800] hover:bg-[#e0a100] text-slate-950 font-black shadow-[0_0_20px_rgba(255,184,0,0.3)] transition cursor-pointer shrink-0`;
    }
    return `${baseSize} bg-[#0d1527] hover:bg-[#112614] text-[#9fef00] border border-[#9fef00]/40 transition cursor-pointer shrink-0`;
  };

  const renderBotonAccion = (accion, esMovil = false) => {
    if (!accion) return null;
    return (
      <button
        key={accion.label}
        type="button"
        onMouseEnter={() => typeof sfx?.playHover === 'function' && sfx.playHover()}
        onClick={() => {
          setMenuAbierto(false);
          if (typeof sfx?.playClick === 'function') sfx.playClick();
          accion.onClick();
        }}
        className={getButtonClasses(accion.variant, esMovil)}
      >
        {accion.label}
      </button>
    );
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-[#080d1a]/95 backdrop-blur-xl border-b border-[#9fef00]/30 shadow-[0_0_20px_rgba(159,239,0,0.1)] ${
        noPrint ? 'no-print' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex justify-between items-center gap-3">
        {/* Marca / Logo + Subtítulo (siempre igual en estructura) */}
        <div
          onClick={handleLogo}
          className="flex items-center space-x-3 cursor-pointer group min-w-0"
        >
          <img
            src={logoImg}
            alt="AreaElectrica Logo"
            className="w-9 h-9 object-contain rounded-xl group-hover:scale-105 transition border border-[#9fef00]/40 shadow-[0_0_12px_rgba(159,239,0,0.2)] shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-sm sm:text-base font-black tracking-wider text-white uppercase truncate">
              AREA<span className="text-[#9fef00]">ELECTRICA</span>
            </span>
            <span className="text-[10px] text-slate-400 tracking-widest uppercase block truncate">
              {subtitulo}
            </span>
          </div>
        </div>

        {/* Acciones Escritorio */}
        <div className="hidden md:flex items-center space-x-2.5">
          {mostrarSfx && (
            <button
              type="button"
              onClick={handleToggleMute}
              title={sonidoMuteado ? 'Activar efectos de sonido' : 'Silenciar efectos de sonido'}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center gap-1 shrink-0 ${
                sonidoMuteado
                  ? 'bg-[#0d1527] border-slate-700 text-slate-400 hover:text-white'
                  : 'bg-[#112614] border-[#9fef00]/40 text-[#9fef00]'
              }`}
            >
              <span>{sonidoMuteado ? '🔇' : '🔊'}</span>
              <span className="text-[10px]">{sonidoMuteado ? 'MUTE' : 'SFX'}</span>
            </button>
          )}

          {accionesSecundarias.map((acc) => renderBotonAccion(acc, false))}
          {renderBotonAccion(accionPrincipal, false)}

          {onLogout && (
            <button
              type="button"
              onMouseEnter={() => typeof sfx?.playHover === 'function' && sfx.playHover()}
              onClick={handleSalir}
              className="px-3 py-1.5 rounded-xl bg-[#0d1527] hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/60 flex items-center justify-center text-slate-300 hover:text-rose-400 text-xs font-bold transition-all cursor-pointer shrink-0"
              title="Cerrar Sesión"
            >
              SALIR
            </button>
          )}
        </div>

        {/* Botón Hamburguesa Móvil */}
        <button
          type="button"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto((prev) => !prev)}
          className="md:hidden w-10 h-10 rounded-xl bg-[#0d1527] border border-[#9fef00]/40 text-[#9fef00] flex items-center justify-center text-lg font-bold cursor-pointer hover:bg-[#112614] transition shrink-0"
        >
          {menuAbierto ? '✕' : '☰'}
        </button>
      </div>

      {/* Desplegable Móvil */}
      {menuAbierto && (
        <div className="md:hidden bg-[#080d1a] border-t border-[#9fef00]/20 px-4 py-4 flex flex-col gap-3">
          {accionesExtraMovil.map((extra) => renderBotonAccion(extra, true))}
          {accionesSecundarias.map((acc) => renderBotonAccion(acc, true))}
          {renderBotonAccion(accionPrincipal, true)}

          {mostrarSfx && (
            <button
              type="button"
              onClick={handleToggleMute}
              className={`w-full py-3 rounded-xl border text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 ${
                sonidoMuteado
                  ? 'bg-[#0d1527] border-slate-700 text-slate-400'
                  : 'bg-[#112614] border-[#9fef00]/40 text-[#9fef00]'
              }`}
            >
              <span>{sonidoMuteado ? '🔇' : '🔊'}</span>
              <span>{sonidoMuteado ? 'SONIDO SILENCIADO (MUTE)' : 'SONIDO ACTIVO (SFX)'}</span>
            </button>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={handleSalir}
              className="w-full py-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              SALIR DE LA SESIÓN
            </button>
          )}
        </div>
      )}
    </header>
  );
}