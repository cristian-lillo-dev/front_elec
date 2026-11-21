import React, { useState, useEffect } from 'react';
import DetalleUnidad from './DetalleUnidad';
import CalculadoraAlimentadores from './CalculadoraAlimentadores';
import CalculadoraPuestaTierra from './CalculadoraPuestaTierra';
import CalculadoraLeyOhm from './CalculadoraLeyOhm';
import CalculadoraFactorPotencia from './CalculadoraFactorPotencia';
import AsistenteRIC from './AsistenteRIC';
import NavbarHUD from './NavbarHUD';
import { sfx } from './soundEffects';

const API_BASE_URL = 'https://backelec1-production.up.railway.app/api';

const UTILIDADES_TALLER = [
  {
    id: 'alimentadores',
    badge: 'RIC N°03 / 04',
    title: 'Dimensionamiento Alimentadores',
    desc: 'Sección y caída de tensión reglamentaria.',
    btnText: 'ABRIR HERRAMIENTA ⚡',
    calculatorKey: 'alimentadores',
  },
  {
    id: 'puesta_tierra',
    badge: 'RIC N°01 / 06',
    title: 'Puesta a Tierra (TS / TP)',
    desc: 'Resistencia TS, tensión Vf y reporte TE1.',
    btnText: 'ABRIR VALIDADOR ⚡',
    calculatorKey: 'puesta_tierra',
  },
  {
    id: 'ley_ohm',
    badge: 'RIC N°04 • INTERACTIVA',
    title: 'Ley de Ohm & Watt',
    desc: 'Rueda de 12 fórmulas (V, I, R, P) 1Φ y 3Φ.',
    btnText: 'ABRIR CALCULADORA ⚡',
    calculatorKey: 'ley_ohm',
  },
  {
    id: 'factor_potencia',
    badge: 'RIC N°03 • BANCO FP',
    title: 'Corrector Factor Potencia',
    desc: 'Banco condensadores (kvar, μF) umbral 0.93.',
    btnText: 'ABRIR CORRECTOR ⚡',
    calculatorKey: 'factor_potencia',
  },
];

export default function Dashboard({ user, onLogout, accionesSecundarias = [] }) {
  const [temas, setTemas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [temaExpandido, setTemaExpandido] = useState(null);
  const [unidadesMap, setUnidadesMap] = useState({});
  const [cargandoUnidadesId, setCargandoUnidadesId] = useState(null);
  const [calculadoraActiva, setCalculadoraActiva] = useState(null);

  const [unidadSeleccionada, setUnidadSeleccionada] = useState(null);
  const [leccionActiva, setLeccionActiva] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [calculadoraActiva, unidadSeleccionada]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/temas/?ordering=orden`)
      .then((res) => res.json())
      .then((data) => {
        const listaTemas = Array.isArray(data) ? data : (data.results || []);
        setTemas(listaTemas);
        setCargando(false);
      })
      .catch((err) => {
        console.warn('Usando temas de respaldo:', err);
        setTemas([
          {
            id: 1,
            orden: 1,
            nombre: 'Pliegos RIC: Normativa y Aplicación',
            descripcion: 'Estudio de los pliegos técnicos normativos de la Superintendencia de Electricidad y Combustibles (SEC).',
          },
          {
            id: 2,
            orden: 2,
            nombre: 'Seguridad Eléctrica en el Trabajo',
            descripcion: 'Protocolos de prevención de riesgos, uso de EPP y normativa de bloqueo.',
          },
          {
            id: 3,
            orden: 3,
            nombre: 'Electricidad Básica y Circuitos',
            descripcion: 'Fundamentos de corriente alterna, continua, ley de Ohm y cálculo básico.',
          },
        ]);
        setCargando(false);
      });
  }, []);

  const handleToggleTema = async (tema) => {
    if (temaExpandido === tema.id) {
      sfx.playClick();
      setTemaExpandido(null);
      return;
    }
    sfx.playOpenNode();
    setTemaExpandido(tema.id);

    if (!unidadesMap[tema.id]) {
      setCargandoUnidadesId(tema.id);
      try {
        const res = await fetch(`${API_BASE_URL}/unidades/?tema=${tema.id}`);
        const data = await res.json();
        const lista = Array.isArray(data) ? data : (data.results || []);

        const unidadesFiltradas = lista
          .filter((u) => {
            const temaIdUnidad =
              typeof u.tema === 'object' && u.tema !== null
                ? u.tema.id
                : (u.tema ?? u.tema_id);
            return Number(temaIdUnidad) === Number(tema.id);
          })
          .sort((a, b) => (a.numero_unidad || a.orden || 0) - (b.numero_unidad || b.orden || 0));

        setUnidadesMap((prev) => ({ ...prev, [tema.id]: unidadesFiltradas }));
      } catch (err) {
        console.warn('Usando unidades de respaldo:', err);
        setUnidadesMap((prev) => ({
          ...prev,
          [tema.id]: [
            { id: 101, tema: tema.id, numero_unidad: 1, nombre: 'Unidad 1: Empalmes y Acometidas', descripcion: 'Normativa RIC N° 01 sobre acometidas.' },
            { id: 102, tema: tema.id, numero_unidad: 2, nombre: 'Unidad 2: Tableros de Distribución', descripcion: 'Exigencias reglamentarias para gabinetes.' },
          ],
        }));
      } finally {
        setCargandoUnidadesId(null);
      }
    }
  };

  const nombreUsuario =
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    user?.name ||
    user?.username ||
    'Operador SEC';

  const handleIrPanel = () => {
    sfx.playClick();
    setCalculadoraActiva(null);
    setUnidadSeleccionada(null);
  };

  const handleAbrirCalculadora = (key) => {
    sfx.playOpenNode();
    setUnidadSeleccionada(null);
    setCalculadoraActiva(key);
  };

  const handleIrCalculadora = () => handleAbrirCalculadora('alimentadores');
  const handleIrCalculadoraPuestaTierra = () => handleAbrirCalculadora('puesta_tierra');
  const handleIrCalculadoraLeyOhm = () => handleAbrirCalculadora('ley_ohm');
  const handleIrCalculadoraFactorPotencia = () => handleAbrirCalculadora('factor_potencia');

  if (calculadoraActiva === 'alimentadores') {
    return (
      <>
        <CalculadoraAlimentadores
          user={user}
          nombreUsuario={nombreUsuario}
          onVolver={handleIrPanel}
          onLogout={onLogout}
        />
        <AsistenteRIC />
      </>
    );
  }

  if (calculadoraActiva === 'puesta_tierra') {
    return (
      <>
        <CalculadoraPuestaTierra
          user={user}
          nombreUsuario={nombreUsuario}
          onVolver={handleIrPanel}
          onLogout={onLogout}
        />
        <AsistenteRIC />
      </>
    );
  }

  if (calculadoraActiva === 'ley_ohm') {
    return (
      <>
        <CalculadoraLeyOhm
          user={user}
          nombreUsuario={nombreUsuario}
          onVolver={handleIrPanel}
          onLogout={onLogout}
        />
        <AsistenteRIC />
      </>
    );
  }

  if (calculadoraActiva === 'factor_potencia') {
    return (
      <>
        <CalculadoraFactorPotencia
          user={user}
          nombreUsuario={nombreUsuario}
          onVolver={handleIrPanel}
          onLogout={onLogout}
        />
        <AsistenteRIC />
      </>
    );
  }

  if (unidadSeleccionada) {
    return (
      <>
        <DetalleUnidad
          user={user}
          nombreUsuario={nombreUsuario}
          unidad={unidadSeleccionada}
          usuarioId={user?.id}
          onVolver={handleIrPanel}
          onIrCalculadora={handleIrCalculadora}
          onLogout={onLogout}
          onSelectLeccion={(leccion) => setLeccionActiva(leccion)}
        />
        <AsistenteRIC />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 font-mono flex flex-col justify-between selection:bg-[#9fef00] selection:text-slate-950 relative overflow-x-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#9fef0008_1px,transparent_1px),linear-gradient(to_bottom,#9fef0008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <NavbarHUD
        subtitulo="SISTEMA NORMATIVO SEC RIC"
        onLogoClick={handleIrPanel}
        onLogout={onLogout}
        accionesSecundarias={accionesSecundarias}
        accionesExtraMovil={[
          { label: '📊 CALCULADORA ALIMENTADORES', onClick: handleIrCalculadora },
          { label: '⚡ VALIDADOR PUESTA A TIERRA (TS/TP)', onClick: handleIrCalculadoraPuestaTierra },
          { label: '🔌 CALCULADORA LEY DE OHM & WATT', onClick: handleIrCalculadoraLeyOhm },
          { label: '🔋 CORRECTOR FACTOR DE POTENCIA (cos φ)', onClick: handleIrCalculadoraFactorPotencia },
        ]}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-8 flex-1 relative z-10">
        <div className="bg-gradient-to-r from-[#0a1424] to-[#050a14] border border-[#9fef00]/40 rounded-2xl p-6 md:p-8 shadow-[0_0_30px_rgba(159,239,0,0.1)] flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#9fef00]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-2 z-10">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-[#112614] text-[#9fef00] border border-[#9fef00]/50 uppercase tracking-widest">
                ACCESO AUTORIZADO • {user?.categoria || 'ESTUDIANTE SEC'}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white">
              BIENVENIDO, <span className="text-[#ffb800]">{nombreUsuario.toUpperCase()}</span>
            </h1>
            <p className="text-slate-300 text-xs md:text-sm font-sans max-w-lg">
              Selecciona un vector de estudio normativo y haz clic en una unidad para desplegar su mapa de lecciones interactivo o utiliza las herramientas de taller.
            </p>
          </div>

          <div className="bg-[#050914] border border-[#ffb800]/40 px-6 py-4 rounded-xl text-center z-10 shadow-inner shrink-0 w-full md:w-auto">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">EXPERIENCIA TOTAL</p>
            <p className="text-xl md:text-2xl font-black text-[#ffb800]">2,450 XP</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <h2 className="text-sm font-bold text-slate-200 tracking-wider flex items-center gap-2 uppercase">
              <span className="text-[#9fef00]">⚡</span> Vectores de Estudio (Normativa SEC RIC)
            </h2>
            <span className="text-[10px] text-[#9fef00] uppercase tracking-wider">
              Selecciona una unidad para abrir el mapa
            </span>
          </div>

          {cargando ? (
            <div className="text-center py-16 text-[#9fef00] text-xs animate-pulse">
              SINCRONIZANDO MÓDULOS NORMATIVOS...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative">
              {temas.map((tema, idx) => {
                const estaExpandido = temaExpandido === tema.id;
                const unidadesDelTema = unidadesMap[tema.id] || [];

                return (
                  <div key={tema.id || idx} className="flex flex-col">
                    <div
                      onMouseEnter={() => sfx.playHover()}
                      onClick={() => handleToggleTema(tema)}
                      className={`bg-[#0a1120] border rounded-2xl p-6 shadow-xl transition-all cursor-pointer relative group flex flex-col justify-between overflow-hidden ${
                        estaExpandido
                          ? 'border-[#ffb800] shadow-[0_0_20px_rgba(255,184,0,0.2)]'
                          : 'border-[#9fef00]/30 hover:border-[#9fef00]'
                      }`}
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-[#9fef00]/5 rounded-full blur-xl group-hover:bg-[#9fef00]/10 transition" />

                      <div className="z-10">
                        <span className="text-[10px] text-[#9fef00] font-bold tracking-widest uppercase">
                          VECTOR 0{idx + 1}
                        </span>
                        <h3 className="text-base font-bold text-white mt-1 group-hover:text-[#ffb800] transition-colors font-sans">
                          {tema.nombre}
                        </h3>
                      </div>

                      <div className="mt-6 flex items-center justify-between z-10">
                        <span className="text-[11px] text-slate-400">
                          {estaExpandido ? '▲ OCULTAR UNIDADES' : '▼ DESPLEGAR UNIDADES'}
                        </span>
                        <span className="text-[#ffb800] font-bold text-xs">⚡</span>
                      </div>
                    </div>

                    {estaExpandido && (
                      <div className="mt-3 bg-[#050914] border border-[#ffb800]/40 rounded-2xl p-4 space-y-2.5 shadow-inner">
                        <div className="text-[10px] text-[#ffb800] uppercase tracking-widest pb-1 border-b border-slate-800 flex justify-between font-bold">
                          <span>UNIDADES DISPONIBLES</span>
                          <span>
                            {unidadesDelTema.length} {unidadesDelTema.length === 1 ? 'NODO' : 'NODOS'}
                          </span>
                        </div>

                        {cargandoUnidadesId === tema.id ? (
                          <div className="text-center py-4 text-[#9fef00] text-xs animate-pulse">
                            CARGANDO UNIDADES...
                          </div>
                        ) : unidadesDelTema.length === 0 ? (
                          <div className="text-center py-3 text-slate-500 text-xs">
                            No hay unidades registradas en este vector.
                          </div>
                        ) : (
                          unidadesDelTema.map((unidad, uIdx) => (
                            <div
                              key={unidad.id || uIdx}
                              onMouseEnter={() => sfx.playHover()}
                              onClick={(e) => {
                                e.stopPropagation();
                                sfx.playOpenNode();
                                setUnidadSeleccionada(unidad);
                              }}
                              className="bg-[#0a1120] hover:bg-[#101c33] border border-[#9fef00]/30 hover:border-[#9fef00] p-3 rounded-xl flex items-center justify-between cursor-pointer transition group"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="w-6 h-6 rounded-lg bg-[#112614] border border-[#9fef00]/50 flex items-center justify-center text-[10px] text-[#9fef00] font-bold shrink-0">
                                  {unidad.numero_unidad || uIdx + 1}
                                </span>
                                <div className="min-w-0">
                                  <h4 className="text-xs font-bold text-white group-hover:text-[#9fef00] transition-colors truncate">
                                    {unidad.nombre}
                                  </h4>
                                  <p className="text-[10px] text-slate-400 truncate max-w-[220px] font-sans">
                                    {unidad.descripcion}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs font-bold text-[#ffb800] shrink-0 ml-2">MAPA ➔</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-3 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <h2 className="text-sm font-bold text-slate-200 tracking-wider flex items-center gap-2 uppercase">
              <span className="text-[#9fef00]">⚡</span> Utilidades de Taller (Cálculo Eléctrico)
            </h2>
            <span className="text-[10px] text-[#9fef00] uppercase tracking-wider">4 MÓDULOS ACTIVOS</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {UTILIDADES_TALLER.map((tool) => (
              <div
                key={tool.id}
                onMouseEnter={() => sfx.playHover()}
                className="bg-[#0a1120] border border-[#9fef00]/80 hover:border-[#9fef00] p-3.5 rounded-xl flex flex-col justify-between transition group shadow-[0_0_12px_rgba(159,239,0,0.1)]"
              >
                <div>
                  <span className="text-[8px] bg-[#112614] text-[#9fef00] px-1.5 py-0.5 rounded border border-[#9fef00]/40 uppercase font-bold tracking-wider">
                    {tool.badge}
                  </span>
                  <h4 className="font-bold text-[11px] text-white group-hover:text-[#9fef00] uppercase tracking-wide mt-1.5 mb-0.5 leading-snug">
                    {tool.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 leading-tight font-sans">
                    {tool.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleAbrirCalculadora(tool.calculatorKey)}
                  className="mt-3 w-full py-1.5 text-[10px] font-black rounded-lg transition uppercase tracking-wider cursor-pointer bg-[#9fef00] hover:bg-[#8cd400] text-slate-950 shadow-sm"
                >
                  {tool.btnText}
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>

      <AsistenteRIC />

      <footer className="bg-[#050914] border-t border-[#9fef00]/30 py-4 px-4 sm:px-6 text-center text-[10px] text-slate-400 z-10 flex flex-col sm:flex-row justify-between items-center gap-2 max-w-7xl mx-auto w-full">
        <span className="text-[#9fef00] font-bold">NORMATIVA SEC VIGENTE</span>
        <span>AreaElectrica & Tiuque-Tec • Formación que ilumina</span>
        <span>SISTEMA EN LÍNEA</span>
      </footer>
    </div>
  );
}