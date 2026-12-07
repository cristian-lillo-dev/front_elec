import React, { useState, useMemo } from 'react';
import NavbarHUD from './NavbarHUD';
import { sfx } from './soundEffects';

const ESCALONES_KVAR = [50, 30, 25, 20, 15, 12.5, 10, 7.5, 5, 2.5, 1.5, 1, 0.5];

function calcularEscalonesSugeridos(qcObjetivo) {
  if (!qcObjetivo || qcObjetivo <= 0) return [];
  let restante = qcObjetivo;
  const pasos = [];

  for (const escalon of ESCALONES_KVAR) {
    if (restante + 0.05 >= escalon) {
      const cantidad = Math.floor((restante + 0.05) / escalon);
      if (cantidad > 0) {
        pasos.push({ kvar: escalon, cantidad });
        restante = Math.max(0, restante - cantidad * escalon);
      }
    }
  }
  return pasos;
}

export default function CalculadoraFactorPotencia({ user, nombreUsuario, onVolver, onLogout }) {
  const [sistema, setSistema] = useState('trifasico');
  const [tension, setTension] = useState(380);
  const [frecuencia, setFrecuencia] = useState(50);
  const [modoEntrada, setModoEntrada] = useState('p_fp');

  const [potenciaP, setPotenciaP] = useState('45');
  const [fpInicial, setFpInicial] = useState('0.76');
  const [potenciaQ, setPotenciaQ] = useState('38');
  const [potenciaS, setPotenciaS] = useState('60');

  const [fpObjetivo, setFpObjetivo] = useState('0.95');
  const [conexionBanco, setConexionBanco] = useState('triangulo');

  const handleSistemaChange = (nuevoSistema) => {
    sfx.playClick();
    setSistema(nuevoSistema);
    if (nuevoSistema === 'monofasico' && (tension === 380 || tension === 400)) {
      setTension(220);
    } else if (nuevoSistema === 'trifasico' && tension === 220) {
      setTension(380);
    }
  };

  const resultados = useMemo(() => {
    const V = Math.max(1, Number(tension) || 380);
    const f = Math.max(1, Number(frecuencia) || 50);
    const fp2 = Math.min(1, Math.max(0.5, Number(fpObjetivo) || 0.95));

    let P = 0;
    let Q1 = 0;
    let S1 = 0;
    let fp1 = 0;

    if (modoEntrada === 'p_fp') {
      P = Math.max(0, Number(potenciaP) || 0);
      fp1 = Math.min(1, Math.max(0.05, Number(fpInicial) || 0.76));
      const phi1 = Math.acos(fp1);
      Q1 = P * Math.tan(phi1);
      S1 = P / fp1;
    } else if (modoEntrada === 'p_q') {
      P = Math.max(0, Number(potenciaP) || 0);
      Q1 = Math.max(0, Number(potenciaQ) || 0);
      S1 = Math.hypot(P, Q1);
      fp1 = S1 > 0 ? P / S1 : 1;
    } else {
      S1 = Math.max(0, Number(potenciaS) || 0);
      fp1 = Math.min(1, Math.max(0.05, Number(fpInicial) || 0.76));
      P = S1 * fp1;
      const phi1 = Math.acos(fp1);
      Q1 = S1 * Math.sin(phi1);
    }

    const phi1Rad = Math.acos(Math.min(1, Math.max(-1, fp1)));
    const phi1Deg = (phi1Rad * 180) / Math.PI;

    const phi2Rad = Math.acos(fp2);
    const phi2Deg = (phi2Rad * 180) / Math.PI;

    const necesitaCompensacion = fp1 < fp2 && P > 0;
    const Q2 = necesitaCompensacion ? P * Math.tan(phi2Rad) : Q1;
    const Qc = necesitaCompensacion ? Math.max(0, Q1 - Q2) : 0;
    const S2 = Math.hypot(P, Q2);
    const fpFinal = S2 > 0 ? P / S2 : 1;

    const factorV = sistema === 'trifasico' ? Math.sqrt(3) * V : V;
    const I1 = (S1 * 1000) / factorV;
    const I2 = (S2 * 1000) / factorV;
    const ahorroCorrientePct = I1 > 0 ? ((I1 - I2) / I1) * 100 : 0;
    const kvaLiberados = Math.max(0, S1 - S2);

    const QcVar = Qc * 1000;
    const omega = 2 * Math.PI * f;
    let cPorFaseUf = 0;

    if (QcVar > 0) {
      if (sistema === 'monofasico') {
        cPorFaseUf = (QcVar / (omega * V * V)) * 1e6;
      } else if (conexionBanco === 'triangulo') {
        // V_fase = V_linea -> C_delta = Qc / (3 * w * V^2)
        cPorFaseUf = (QcVar / (3 * omega * V * V)) * 1e6;
      } else {
        // V_fase = V_linea / sqrt(3) -> C_estrella = Qc / (w * V^2) = 3 * C_delta
        cPorFaseUf = (QcVar / (omega * V * V)) * 1e6;
      }
    }

    const escalones = calcularEscalonesSugeridos(Qc);
    const qcBancoComercial = escalones.reduce((acc, item) => acc + item.kvar * item.cantidad, 0);

    let estadoNormativo = 'CUMPLIMIENTO OK';
    let colorEstado = '#9fef00';
    if (fp1 < 0.93) {
      estadoNormativo = 'BAJO UMBRAL RIC (0.93) • RECARGO TARIFARIO';
      colorEstado = '#fb7185';
    } else if (fp1 > 0.99) {
      estadoNormativo = 'CERCANO A SOBRECOMPENSACIÓN';
      colorEstado = '#ffb800';
    }

    return {
      P,
      Q1,
      S1,
      fp1,
      phi1Deg,
      Q2,
      S2,
      fpFinal,
      phi2Deg,
      Qc,
      I1,
      I2,
      ahorroCorrientePct,
      kvaLiberados,
      cPorFaseUf,
      escalones,
      qcBancoComercial,
      necesitaCompensacion,
      estadoNormativo,
      colorEstado
    };
  }, [sistema, tension, frecuencia, modoEntrada, potenciaP, fpInicial, potenciaQ, potenciaS, fpObjetivo, conexionBanco]);

  const svgTriangulo = useMemo(() => {
    const maxW = 240;
    const maxH = 140;
    const pVal = Math.max(0.1, resultados.P);
    const q1Val = Math.max(0, resultados.Q1);
    const q2Val = Math.max(0, resultados.Q2);

    const escalaX = maxW / pVal;
    const escalaY = q1Val > 0 ? maxH / q1Val : escalaX;
    const escala = Math.min(escalaX, escalaY);

    const x0 = 36;
    const y0 = 175;
    const xP = x0 + pVal * escala;
    const yQ1 = y0 - q1Val * escala;
    const yQ2 = y0 - q2Val * escala;

    return { x0, y0, xP, yQ1, yQ2 };
  }, [resultados]);

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 font-mono flex flex-col justify-between selection:bg-[#9fef00] selection:text-slate-950 relative overflow-x-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#9fef0008_1px,transparent_1px),linear-gradient(to_bottom,#9fef0008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <NavbarHUD
        subtitulo="COMPENSACIÓN REACTIVA • NORMATIVA RIC"
        badgeNorma="RIC N°03 • BANCO FP"
        onLogoClick={onVolver}
        accionPrincipal={{
          label: '◀ VOLVER AL PANEL',
          variant: 'verde',
          onClick: onVolver
        }}
        onLogout={onLogout}
      />

      <main className="max-w-7xl mx-auto px-4 py-6 w-full space-y-6 flex-1 relative z-10">
        <div className="bg-gradient-to-r from-[#0a1424] to-[#050a14] border border-[#9fef00]/40 rounded-2xl p-5 md:p-6 shadow-[0_0_25px_rgba(159,239,0,0.08)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
              CORRECTOR DE FACTOR DE POTENCIA & BANCO DE CONDENSADORES
            </h1>
            <p className="text-slate-400 text-xs font-sans">
              Dimensionamiento de potencia reactiva capacitiva (kvar), capacitancia por fase (μF) y escalones comerciales bajo umbral SEC 0.93.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#0a1120] border border-[#9fef00]/30 rounded-2xl p-5 shadow-xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h2 className="text-xs font-bold text-[#9fef00] uppercase tracking-widest">
                  1. PARÁMETROS DE RED Y CARGA
                </h2>
                <span className="text-[10px] text-[#00d4ff] font-bold">{frecuencia} Hz</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                  Tipo de Sistema
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'monofasico', label: 'MONOFÁSICO (1Φ)' },
                    { id: 'trifasico', label: 'TRIFÁSICO (3Φ)' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSistemaChange(item.id)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        sistema === item.id
                          ? 'bg-[#112614] border-[#9fef00] text-[#9fef00] shadow-[0_0_12px_rgba(159,239,0,0.15)]'
                          : 'bg-[#050914] border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                    Tensión Nominal (V)
                  </label>
                  <div className="flex gap-1.5">
                    {[220, 380, 400].map((vPreset) => (
                      <button
                        key={vPreset}
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setTension(vPreset);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                          Number(tension) === vPreset
                            ? 'bg-[#072636] border-[#00d4ff] text-[#00d4ff]'
                            : 'bg-[#050914] border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {vPreset}V
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={tension}
                    onChange={(e) => setTension(e.target.value)}
                    className="w-full bg-[#050914] border border-slate-700 focus:border-[#00d4ff] rounded-xl px-3 py-2 text-sm text-white font-bold outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                    Frecuencia de Red
                  </label>
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    {[50, 60].map((hz) => (
                      <button
                        key={hz}
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setFrecuencia(hz);
                        }}
                        className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                          Number(frecuencia) === hz
                            ? 'bg-[#072636] border-[#00d4ff] text-[#00d4ff]'
                            : 'bg-[#050914] border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {hz} Hz
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500 pt-1">Chile estándar: 50 Hz</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                  Datos Conocidos de la Instalación
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'p_fp', label: 'P + FP₁' },
                    { id: 'p_q', label: 'P + Q₁' },
                    { id: 's_fp', label: 'S₁ + FP₁' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setModoEntrada(m.id);
                      }}
                      className={`py-2 rounded-xl text-[11px] font-bold border cursor-pointer ${
                        modoEntrada === m.id
                          ? 'bg-[#072636] border-[#00d4ff] text-[#00d4ff]'
                          : 'bg-[#050914] border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {modoEntrada !== 's_fp' ? (
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                      Potencia Activa P (kW)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={potenciaP}
                      onChange={(e) => setPotenciaP(e.target.value)}
                      className="w-full bg-[#050914] border border-slate-700 focus:border-[#9fef00] rounded-xl px-3 py-2 text-sm text-[#9fef00] font-bold outline-none"
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                      Potencia Aparente S₁ (kVA)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={potenciaS}
                      onChange={(e) => setPotenciaS(e.target.value)}
                      className="w-full bg-[#050914] border border-slate-700 focus:border-[#00d4ff] rounded-xl px-3 py-2 text-sm text-[#00d4ff] font-bold outline-none"
                    />
                  </div>
                )}

                {modoEntrada === 'p_q' ? (
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                      Potencia Reactiva Q₁ (kvar)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={potenciaQ}
                      onChange={(e) => setPotenciaQ(e.target.value)}
                      className="w-full bg-[#050914] border border-[#00d4ff]/50 focus:border-[#00d4ff] rounded-xl px-3 py-2 text-sm text-[#00d4ff] font-bold outline-none"
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                      FP Actual (cos φ₁)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      max="1"
                      value={fpInicial}
                      onChange={(e) => setFpInicial(e.target.value)}
                      className="w-full bg-[#050914] border border-[#00d4ff]/50 focus:border-[#00d4ff] rounded-xl px-3 py-2 text-sm text-[#00d4ff] font-bold outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wider">
                    FP Objetivo (cos φ₂)
                  </label>
                  <div className="flex gap-1.5">
                    {['0.93', '0.95', '0.98'].map((meta) => (
                      <button
                        key={meta}
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setFpObjetivo(meta);
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                          fpObjetivo === meta
                            ? 'bg-[#112614] border-[#9fef00] text-[#9fef00]'
                            : 'bg-[#050914] border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {meta}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0.90"
                    max="1.00"
                    step="0.01"
                    value={fpObjetivo}
                    onChange={(e) => setFpObjetivo(e.target.value)}
                    className="w-full accent-[#9fef00] cursor-pointer"
                  />
                  <span className="text-sm font-black text-[#9fef00] bg-[#050914] border border-[#9fef00]/40 px-2.5 py-1 rounded-lg">
                    {Number(fpObjetivo).toFixed(2)}
                  </span>
                </div>

                {sistema === 'trifasico' && (
                  <div className="space-y-1.5 pt-1">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider block">
                      Conexión Interna del Banco Trifásico
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'triangulo', label: 'TRIÁNGULO (Δ)' },
                        { id: 'estrella', label: 'ESTRELLA (Y)' }
                      ].map((con) => (
                        <button
                          key={con.id}
                          type="button"
                          onClick={() => {
                            sfx.playClick();
                            setConexionBanco(con.id);
                          }}
                          className={`py-2 rounded-xl text-[11px] font-bold border cursor-pointer ${
                            conexionBanco === con.id
                              ? 'bg-[#112614] border-[#9fef00] text-[#9fef00]'
                              : 'bg-[#050914] border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {con.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#0a1120] border-2 border-[#00d4ff] rounded-2xl p-4 shadow-[0_0_20px_rgba(0,212,255,0.12)]">
                <span className="text-[10px] text-[#00d4ff] uppercase font-bold tracking-wider">
                  BANCO REQUERIDO (Qc)
                </span>
                <p className="text-2xl md:text-3xl font-black text-white mt-1">
                  {resultados.Qc.toFixed(2)} <span className="text-sm text-[#00d4ff]">kvar</span>
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  {resultados.necesitaCompensacion
                    ? `De FP ${resultados.fp1.toFixed(2)} → ${resultados.fpFinal.toFixed(2)}`
                    : 'No requiere compensación'}
                </p>
              </div>

              <div className="bg-[#0a1120] border border-[#00d4ff]/50 rounded-2xl p-4">
                <span className="text-[10px] text-[#00d4ff] uppercase font-bold tracking-wider">
                  CAPACITANCIA ({sistema === 'trifasico' ? (conexionBanco === 'triangulo' ? 'Δ' : 'Y') : '1Φ'})
                </span>
                <p className="text-2xl md:text-3xl font-black text-white mt-1">
                  {resultados.cPorFaseUf.toFixed(1)} <span className="text-sm text-[#00d4ff]">μF</span>
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  {sistema === 'trifasico'
                    ? `Por rama (3 unidades × ${resultados.cPorFaseUf.toFixed(1)} μF)`
                    : `A ${tension} V / ${frecuencia} Hz`}
                </p>
              </div>

              <div className="bg-[#0a1120] border border-[#9fef00]/50 rounded-2xl p-4">
                <span className="text-[10px] text-[#9fef00] uppercase font-bold tracking-wider">
                  REDUCCIÓN CORRIENTE
                </span>
                <p className="text-2xl md:text-3xl font-black text-[#9fef00] mt-1">
                  -{resultados.ahorroCorrientePct.toFixed(1)}%
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  {resultados.I1.toFixed(1)} A → {resultados.I2.toFixed(1)} A ({resultados.kvaLiberados.toFixed(1)} kVA lib.)
                </p>
              </div>
            </div>

            <div className="bg-[#0a1120] border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider">
                <span className="text-slate-400">ESCALA NORMATIVA SEC RIC (UMBRAL MÍNIMO 0.93)</span>
                <span className="font-bold text-white">
                  FP ACTUAL: <strong style={{ color: resultados.colorEstado }}>{resultados.fp1.toFixed(3)}</strong>
                </span>
              </div>
              <div className="relative h-3 rounded-full overflow-hidden bg-slate-900 flex border border-slate-800">
                <div className="w-[70%] bg-rose-500/70" title="Zona de Multa (< 0.93)" />
                <div className="w-[24%] bg-[#9fef00]/80" title="Zona Óptima (0.93 - 0.99)" />
                <div className="w-[6%] bg-[#ffb800]/80" title="Riesgo Capacitivo (> 0.99)" />
                <div
                  style={{
                    left: `${Math.min(98, Math.max(2, ((resultados.fp1 - 0.5) / 0.5) * 100))}%`
                  }}
                  className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_8px_#fff]"
                />
              </div>
              <div className="flex justify-between text-[9px] text-slate-500">
                <span>0.50 (Multa)</span>
                <span className="text-[#ffb800] font-bold">▲ 0.93 Límite RIC</span>
                <span>1.00</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#0a1120] border border-[#9fef00]/30 rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
                  <span className="text-[10px] font-bold text-[#9fef00] uppercase tracking-wider">
                    TRIÁNGULO DE POTENCIAS
                  </span>
                  <span className="text-[10px] text-slate-400">
                    φ₁: {resultados.phi1Deg.toFixed(1)}° → φ₂: {resultados.phi2Deg.toFixed(1)}°
                  </span>
                </div>

                <svg viewBox="0 0 320 205" className="w-full h-48 bg-[#050914] rounded-xl border border-slate-800/80">
                  <line
                    x1={svgTriangulo.x0}
                    y1={svgTriangulo.y0}
                    x2={svgTriangulo.xP}
                    y2={svgTriangulo.y0}
                    stroke="#9fef00"
                    strokeWidth="3"
                  />
                  <line
                    x1={svgTriangulo.xP}
                    y1={svgTriangulo.y0}
                    x2={svgTriangulo.xP}
                    y2={svgTriangulo.yQ1}
                    stroke="#ffb800"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={svgTriangulo.x0}
                    y1={svgTriangulo.y0}
                    x2={svgTriangulo.xP}
                    y2={svgTriangulo.yQ1}
                    stroke="#ffb800"
                    strokeWidth="2.5"
                  />
                  {resultados.necesitaCompensacion && (
                    <>
                      <line
                        x1={svgTriangulo.x0}
                        y1={svgTriangulo.y0}
                        x2={svgTriangulo.xP}
                        y2={svgTriangulo.yQ2}
                        stroke="#00d4ff"
                        strokeWidth="2.5"
                      />
                      <line
                        x1={svgTriangulo.xP + 6}
                        y1={svgTriangulo.yQ1}
                        x2={svgTriangulo.xP + 6}
                        y2={svgTriangulo.yQ2}
                        stroke="#9fef00"
                        strokeWidth="3"
                      />
                    </>
                  )}
                  <text x={(svgTriangulo.x0 + svgTriangulo.xP) / 2} y={svgTriangulo.y0 + 16} fill="#9fef00" fontSize="10" textAnchor="middle" fontWeight="bold">
                    P = {resultados.P.toFixed(1)} kW
                  </text>
                  <text x={svgTriangulo.x0 + 10} y={svgTriangulo.yQ1 + 14} fill="#ffb800" fontSize="10" fontWeight="bold">
                    S₁ = {resultados.S1.toFixed(1)} kVA
                  </text>
                  {resultados.necesitaCompensacion && (
                    <text x={svgTriangulo.xP + 12} y={(svgTriangulo.yQ1 + svgTriangulo.yQ2) / 2} fill="#00d4ff" fontSize="10" fontWeight="bold">
                      Qc
                    </text>
                  )}
                </svg>

                <div className="flex flex-wrap gap-3 mt-2 text-[9px] text-slate-400">
                  <span className="flex items-center gap-1"><i className="w-2 h-2 bg-[#9fef00] inline-block" /> P (kW)</span>
                  <span className="flex items-center gap-1"><i className="w-2 h-2 bg-[#ffb800] inline-block" /> S₁ (kVA)</span>
                  <span className="flex items-center gap-1"><i className="w-2 h-2 bg-[#00d4ff] inline-block" /> S₂ / Qc</span>
                </div>
              </div>

              <div className="bg-[#0a1120] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
                <div className="border-b border-slate-800 pb-2 mb-2 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wider">
                    COMPARATIVA ANTES VS. DESPUÉS
                  </span>
                </div>

                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-[10px] border-b border-slate-800">
                      <th className="text-left py-1.5 text-slate-400">MAGNITUD</th>
                      <th className="text-right py-1.5 pr-3 text-[#ffb800]">ANTES</th>
                      <th className="text-right py-1.5 text-[#9fef00]">DESPUÉS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    <tr>
                      <td className="py-2 text-slate-300">Factor Potencia</td>
                      <td className="py-2 pr-3 text-right font-bold text-[#ffb800]">{resultados.fp1.toFixed(3)}</td>
                      <td className="py-2 text-right font-bold text-[#9fef00]">{resultados.fpFinal.toFixed(3)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-slate-300">Pot. Activa (P)</td>
                      <td className="py-2 pr-3 text-right font-bold text-[#ffb800]">{resultados.P.toFixed(2)} kW</td>
                      <td className="py-2 text-right font-bold text-[#9fef00]">{resultados.P.toFixed(2)} kW</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-slate-300">Pot. Reactiva (Q)</td>
                      <td className="py-2 pr-3 text-right font-bold text-[#ffb800]">{resultados.Q1.toFixed(2)} kvar</td>
                      <td className="py-2 text-right font-bold text-[#9fef00]">{resultados.Q2.toFixed(2)} kvar</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-slate-300">Pot. Aparente (S)</td>
                      <td className="py-2 pr-3 text-right font-bold text-[#ffb800]">{resultados.S1.toFixed(2)} kVA</td>
                      <td className="py-2 text-right font-bold text-[#9fef00]">{resultados.S2.toFixed(2)} kVA</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-slate-300">Corriente Línea (I)</td>
                      <td className="py-2 pr-3 text-right font-bold text-[#ffb800]">{resultados.I1.toFixed(1)} A</td>
                      <td className="py-2 text-right font-bold text-[#9fef00]">{resultados.I2.toFixed(1)} A</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-[#0a1120] border border-[#9fef00]/40 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#9fef00]/20 pb-2">
                <span className="text-[10px] font-bold text-[#9fef00] uppercase tracking-wider">
                  SUGERENCIA DE ESCALONES COMERCIALES DE CONDENSADORES
                </span>
                <span className="text-[10px] text-[#9fef00]/80">
                  Total comercial: <strong className="text-[#9fef00]">{resultados.qcBancoComercial.toFixed(2)} kvar</strong>
                </span>
              </div>

              {resultados.escalones.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {resultados.escalones.map((esc, i) => (
                    <div
                      key={i}
                      className="px-3 py-2 rounded-xl bg-[#050914] border border-[#9fef00]/50 text-xs flex items-center gap-2"
                    >
                      <span className="px-1.5 py-0.5 rounded bg-[#112614] text-[#9fef00] font-black">
                        {esc.cantidad}×
                      </span>
                      <span className="font-bold text-[#9fef00]">{esc.kvar} kvar</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#9fef00]/80 font-sans">
                  El factor de potencia actual ya cumple o supera el objetivo seleccionado; no es necesario instalar pasos capacitivos adicionales.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-[#050914] border-t border-[#9fef00]/30 py-4 px-4 sm:px-6 text-center text-[10px] text-slate-400 z-10 flex flex-col sm:flex-row justify-between items-center gap-2 max-w-7xl mx-auto w-full">
        <span className="text-[#9fef00] font-bold">NORMATIVA SEC VIGENTE • RIC N°03</span>
        <span>AreaElectrica & Tiuque-Tec • Formación que ilumina</span>
        <span>MÓDULO COMPENSACIÓN REACTIVA</span>
      </footer>
    </div>
  );
}