import React, { useState, useEffect } from 'react';
import NavbarHUD from './NavbarHUD';
import AsistenteRIC from './AsistenteRIC';
import { PLIEGOS_RIC } from './data/pliegosRic';
import { sfx } from './soundEffects';

export default function PliegosRIC({
  onVolver,
  onLogout,
  accionesSecundarias = [],
}) {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('TODAS');
  const [pliegoSeleccionado, setPliegoSeleccionado] = useState(PLIEGOS_RIC[0]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const categorias = ['TODAS', ...new Set(PLIEGOS_RIC.map((p) => p.categoria))];

  const pliegosFiltrados = PLIEGOS_RIC.filter((pliego) => {
    const texto = busqueda.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      pliego.codigo.toLowerCase().includes(texto) ||
      pliego.titulo.toLowerCase().includes(texto) ||
      pliego.categoria.toLowerCase().includes(texto);
    const coincideCategoria =
      categoriaActiva === 'TODAS' || pliego.categoria === categoriaActiva;
    return coincideTexto && coincideCategoria;
  });

  const seleccionarPliego = (pliego) => {
    if (typeof sfx?.playClick === 'function') sfx.playClick();
    setPliegoSeleccionado(pliego);
  };

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 font-mono flex flex-col justify-between selection:bg-[#9fef00] selection:text-slate-950 relative overflow-x-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#9fef0008_1px,transparent_1px),linear-gradient(to_bottom,#9fef0008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <NavbarHUD
        subtitulo="BIBLIOTECA NORMATIVA SEC RIC"
        onLogoClick={onVolver}
        onLogout={onLogout}
        accionesSecundarias={accionesSecundarias}
        accionPrincipal={
          onVolver
            ? {
                label: '◀ VOLVER AL PANEL',
                onClick: onVolver,
                variant: 'verde',
              }
            : null
        }
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 w-full flex-1 relative z-10 space-y-6">
        <div className="bg-gradient-to-r from-[#0a1424] to-[#050a14] border border-[#9fef00]/40 rounded-2xl p-5 sm:p-6 shadow-[0_0_25px_rgba(159,239,0,0.08)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#9fef00] bg-[#112614] px-2.5 py-1 rounded border border-[#9fef00]/40 inline-block">
              REGLAMENTO DE INSTALACIONES DE CONSUMO • SEC CHILE
            </span>
            <h1 className="text-xl sm:text-3xl font-black tracking-wide text-white uppercase mt-2">
              PLIEGOS TÉCNICOS <span className="text-[#9fef00]">RIC (01 – 19)</span>
            </h1>
          </div>

          <div className="bg-[#050914] border border-[#ffb800]/40 px-4 py-2.5 rounded-xl text-right shrink-0">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest block">
              DOCUMENTOS VISIBLES
            </span>
            <span className="text-base font-black text-[#ffb800]">
              {pliegosFiltrados.length} / {PLIEGOS_RIC.length}
            </span>
          </div>
        </div>

        {/* Buscador y Filtros */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por código (RIC N°06) o tema (Tierra, Tableros, Empalmes)..."
            className="w-full lg:w-96 px-4 py-2.5 rounded-xl bg-[#0a1120] border border-[#9fef00]/30 focus:border-[#9fef00] focus:outline-none text-xs sm:text-sm text-white placeholder-slate-500"
          />

          <div className="flex flex-wrap gap-2">
            {categorias.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  if (typeof sfx?.playClick === 'function') sfx.playClick();
                  setCategoriaActiva(cat);
                }}
                className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition cursor-pointer border ${
                  categoriaActiva === cat
                    ? 'bg-[#9fef00] text-slate-950 border-[#9fef00]'
                    : 'bg-[#0a1120] text-slate-300 border-slate-800 hover:border-[#9fef00]/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Listado + Visor PDF */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 flex flex-col gap-2.5 max-h-[72vh] overflow-y-auto pr-1">
            {pliegosFiltrados.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#0a1120] border border-slate-800 text-center text-slate-400 text-xs">
                No se encontraron pliegos con "{busqueda}".
              </div>
            ) : (
              pliegosFiltrados.map((pliego) => {
                const activo = pliegoSeleccionado?.id === pliego.id;
                return (
                  <div
                    key={pliego.id}
                    onMouseEnter={() => typeof sfx?.playHover === 'function' && sfx.playHover()}
                    onClick={() => seleccionarPliego(pliego)}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                      activo
                        ? 'bg-[#112614] border-[#9fef00] shadow-[0_0_15px_rgba(159,239,0,0.15)]'
                        : 'bg-[#0a1120] border-slate-800 hover:border-[#9fef00]/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#9fef00]/15 text-[#9fef00] text-[10px] font-black tracking-wider border border-[#9fef00]/30">
                          {pliego.codigo}
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
                          {pliego.categoria}
                        </span>
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-white mt-1.5 leading-snug font-sans">
                        {pliego.titulo}
                      </h3>
                    </div>

                    <a
                      href={pliego.pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title="Abrir PDF en nueva pestaña"
                      className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#050914] hover:bg-[#9fef00] text-[#9fef00] hover:text-slate-950 border border-[#9fef00]/40 text-[10px] font-bold uppercase transition"
                    >
                      PDF ↗
                    </a>
                  </div>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7 bg-[#0a1120] border border-[#9fef00]/30 rounded-2xl overflow-hidden flex flex-col min-h-[540px] lg:h-[72vh] shadow-xl">
            {pliegoSeleccionado && (
              <>
                <div className="px-4 py-3 bg-[#050914] border-b border-[#9fef00]/20 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-black text-[#9fef00] mr-2">
                      {pliegoSeleccionado.codigo}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-white font-sans">
                      {pliegoSeleccionado.titulo}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={pliegoSeleccionado.pdf}
                      download={`${pliegoSeleccionado.codigo.replace(/\s+/g, '-')}-${pliegoSeleccionado.titulo}.pdf`}
                      className="px-3 py-1.5 rounded-lg bg-[#112614] hover:bg-[#9fef00] text-[#9fef00] hover:text-slate-950 border border-[#9fef00]/40 text-[10px] font-bold uppercase transition"
                    >
                      Descargar
                    </a>
                    <a
                      href={pliegoSeleccionado.pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#ffb800] hover:bg-[#e0a100] text-slate-950 text-[10px] font-black uppercase transition"
                    >
                      Abrir PDF
                    </a>
                  </div>
                </div>

                <iframe
                  key={pliegoSeleccionado.id}
                  src={pliegoSeleccionado.pdf}
                  title={`${pliegoSeleccionado.codigo} - ${pliegoSeleccionado.titulo}`}
                  className="w-full flex-1 bg-slate-950"
                />
              </>
            )}
          </div>
        </div>
      </main>

      <AsistenteRIC />

      <footer className="bg-[#050914] border-t border-[#9fef00]/30 py-4 px-4 sm:px-6 text-center text-[10px] text-slate-400 z-10 flex flex-col sm:flex-row justify-between items-center gap-2 max-w-7xl mx-auto w-full">
        <span className="text-[#9fef00] font-bold">NORMATIVA SEC VIGENTE</span>
        <span>AreaElectrica & Tiuque-Tec • Biblioteca Pliegos RIC</span>
        <span>19 DOCUMENTOS CARGADOS</span>
      </footer>
    </div>
  );
}