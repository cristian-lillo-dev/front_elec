import React, { useState, useMemo } from 'react';
import NavbarHUD from './NavbarHUD';
import { sfx } from './soundEffects';

const MAGNITUDES = {
  V: {
    id: 'V',
    symbol: 'V',
    name: 'Tensión',
    unitLabel: 'voltios',
    baseUnit: 'V',
    color: '#00d4ff',
    bgCard: 'bg-[#071924]',
    borderCard: 'border-[#00d4ff]/50',
    textAccent: 'text-[#00d4ff]',
    badgeBg: 'bg-[#072636] text-[#00d4ff] border-[#00d4ff]/40',
    description: 'Diferencia de potencial eléctrico entre dos puntos del circuito.',
  },
  I: {
    id: 'I',
    symbol: 'A',
    name: 'Intensidad',
    unitLabel: 'amperios',
    baseUnit: 'A',
    color: '#ffb800',
    bgCard: 'bg-[#261f0c]',
    borderCard: 'border-[#ffb800]/50',
    textAccent: 'text-[#ffb800]',
    badgeBg: 'bg-[#261f0c] text-[#ffb800] border-[#ffb800]/40',
    description: 'Flujo de carga eléctrica que circula por un conductor por unidad de tiempo.',
  },
  R: {
    id: 'R',
    symbol: 'Ω',
    name: 'Resistencia',
    unitLabel: 'ohmios',
    baseUnit: 'Ω',
    color: '#9fef00',
    bgCard: 'bg-[#112614]',
    borderCard: 'border-[#9fef00]/50',
    textAccent: 'text-[#9fef00]',
    badgeBg: 'bg-[#112614] text-[#9fef00] border-[#9fef00]/40',
    description: 'Oposición que presenta un material o carga al paso de la corriente eléctrica.',
  },
  P: {
    id: 'P',
    symbol: 'W',
    name: 'Potencia',
    unitLabel: 'vatios',
    baseUnit: 'W',
    color: '#ff4d8d',
    bgCard: 'bg-[#260c18]',
    borderCard: 'border-[#ff4d8d]/50',
    textAccent: 'text-[#ff4d8d]',
    badgeBg: 'bg-[#260c18] text-[#ff4d8d] border-[#ff4d8d]/40',
    description: 'Cantidad de energía eléctrica entregada o absorbida por un elemento en un tiempo dado.',
  },
};

const FORMULAS = [
  {
    id: 'V_RI',
    target: 'V',
    label: 'R · I',
    fullFormula: 'V = R · I',
    title: 'Ley de Ohm Clásica',
    inputs: ['R', 'I'],
    supportsThreePhase: false,
    startAngle: 90,
    endAngle: 120,
    compute: ({ R, I }) => ({
      val: R * I,
      steps: `V = ${R} Ω × ${I} A`,
    }),
  },
  {
    id: 'V_PI',
    target: 'V',
    label: 'P / I',
    fullFormula: 'V = P / I',
    title: 'Tensión por Potencia y Corriente',
    inputs: ['P', 'I'],
    supportsThreePhase: true,
    threePhaseFormula: 'V = P / (√3 · cos φ · I)',
    startAngle: 120,
    endAngle: 150,
    compute: ({ P, I }, is3F, fp) => {
      if (I === 0) return { error: 'La corriente (I) no puede ser 0.' };
      if (is3F) {
        if (fp <= 0 || fp > 1) return { error: 'El factor de potencia debe estar entre 0.01 y 1.' };
        const denom = Math.sqrt(3) * fp * I;
        return {
          val: P / denom,
          steps: `V = ${P} W / (1.732 × ${fp} × ${I} A)`,
        };
      }
      return {
        val: P / I,
        steps: `V = ${P} W / ${I} A`,
      };
    },
  },
  {
    id: 'V_PR',
    target: 'V',
    label: '√(P·R)',
    fullFormula: 'V = √(P · R)',
    title: 'Tensión por Potencia y Resistencia',
    inputs: ['P', 'R'],
    supportsThreePhase: false,
    startAngle: 150,
    endAngle: 180,
    compute: ({ P, R }) => {
      if (P * R < 0) return { error: 'El producto P · R no puede ser negativo.' };
      return {
        val: Math.sqrt(P * R),
        steps: `V = √(${P} W × ${R} Ω)`,
      };
    },
  },
  {
    id: 'P_VI',
    target: 'P',
    label: 'V · I',
    fullFormula: 'P = V · I',
    title: 'Potencia Activa Directa',
    inputs: ['V', 'I'],
    supportsThreePhase: true,
    threePhaseFormula: 'P = √3 · V · I · cos φ',
    startAngle: 180,
    endAngle: 210,
    compute: ({ V, I }, is3F, fp) => {
      if (is3F) {
        if (fp <= 0 || fp > 1) return { error: 'El factor de potencia debe estar entre 0.01 y 1.' };
        return {
          val: Math.sqrt(3) * V * I * fp,
          steps: `P = 1.732 × ${V} V × ${I} A × ${fp}`,
        };
      }
      return {
        val: V * I,
        steps: `P = ${V} V × ${I} A`,
      };
    },
  },
  {
    id: 'P_RI2',
    target: 'P',
    label: 'R · I²',
    fullFormula: 'P = R · I²',
    title: 'Potencia por Efecto Joule',
    inputs: ['R', 'I'],
    supportsThreePhase: false,
    startAngle: 210,
    endAngle: 240,
    compute: ({ R, I }) => ({
      val: R * I * I,
      steps: `P = ${R} Ω × (${I} A)²`,
    }),
  },
  {
    id: 'P_V2R',
    target: 'P',
    label: 'V² / R',
    fullFormula: 'P = V² / R',
    title: 'Potencia por Tensión y Resistencia',
    inputs: ['V', 'R'],
    supportsThreePhase: false,
    startAngle: 240,
    endAngle: 270,
    compute: ({ V, R }) => {
      if (R === 0) return { error: 'La resistencia (R) no puede ser 0.' };
      return {
        val: (V * V) / R,
        steps: `P = (${V} V)² / ${R} Ω`,
      };
    },
  },
  {
    id: 'I_VR',
    target: 'I',
    label: 'V / R',
    fullFormula: 'I = V / R',
    title: 'Corriente por Ley de Ohm',
    inputs: ['V', 'R'],
    supportsThreePhase: false,
    startAngle: 270,
    endAngle: 300,
    compute: ({ V, R }) => {
      if (R === 0) return { error: 'La resistencia (R) no puede ser 0.' };
      return {
        val: V / R,
        steps: `I = ${V} V / ${R} Ω`,
      };
    },
  },
  {
    id: 'I_PV',
    target: 'I',
    label: 'P / V',
    fullFormula: 'I = P / V',
    title: 'Corriente Nominal de Carga',
    inputs: ['P', 'V'],
    supportsThreePhase: true,
    threePhaseFormula: 'I = P / (√3 · V · cos φ)',
    startAngle: 300,
    endAngle: 330,
    compute: ({ P, V }, is3F, fp) => {
      if (V === 0) return { error: 'La tensión (V) no puede ser 0.' };
      if (is3F) {
        if (fp <= 0 || fp > 1) return { error: 'El factor de potencia debe estar entre 0.01 y 1.' };
        return {
          val: P / (Math.sqrt(3) * V * fp),
          steps: `I = ${P} W / (1.732 × ${V} V × ${fp})`,
        };
      }
      return {
        val: P / V,
        steps: `I = ${P} W / ${V} V`,
      };
    },
  },
  {
    id: 'I_PR',
    target: 'I',
    label: '√(P/R)',
    fullFormula: 'I = √(P / R)',
    title: 'Corriente por Potencia y Resistencia',
    inputs: ['P', 'R'],
    supportsThreePhase: false,
    startAngle: 330,
    endAngle: 360,
    compute: ({ P, R }) => {
      if (R === 0) return { error: 'La resistencia (R) no puede ser 0.' };
      if (P / R < 0) return { error: 'La relación P / R no puede ser negativa.' };
      return {
        val: Math.sqrt(P / R),
        steps: `I = √(${P} W / ${R} Ω)`,
      };
    },
  },
  {
    id: 'R_VI',
    target: 'R',
    label: 'V / I',
    fullFormula: 'R = V / I',
    title: 'Resistencia por Ley de Ohm',
    inputs: ['V', 'I'],
    supportsThreePhase: false,
    startAngle: 0,
    endAngle: 30,
    compute: ({ V, I }) => {
      if (I === 0) return { error: 'La corriente (I) no puede ser 0.' };
      return {
        val: V / I,
        steps: `R = ${V} V / ${I} A`,
      };
    },
  },
  {
    id: 'R_V2P',
    target: 'R',
    label: 'V² / P',
    fullFormula: 'R = V² / P',
    title: 'Resistencia por Tensión y Potencia',
    inputs: ['V', 'P'],
    supportsThreePhase: false,
    startAngle: 30,
    endAngle: 60,
    compute: ({ V, P }) => {
      if (P === 0) return { error: 'La potencia (P) no puede ser 0.' };
      return {
        val: (V * V) / P,
        steps: `R = (${V} V)² / ${P} W`,
      };
    },
  },
  {
    id: 'R_PI2',
    target: 'R',
    label: 'P / I²',
    fullFormula: 'R = P / I²',
    title: 'Resistencia por Potencia y Corriente',
    inputs: ['P', 'I'],
    supportsThreePhase: false,
    startAngle: 60,
    endAngle: 90,
    compute: ({ P, I }) => {
      if (I === 0) return { error: 'La corriente (I) no puede ser 0.' };
      return {
        val: P / (I * I),
        steps: `R = ${P} W / (${I} A)²`,
      };
    },
  },
];

const UNIT_OPTIONS = {
  V: [
    { label: 'V', factor: 1 },
    { label: 'kV', factor: 1000 },
  ],
  I: [
    { label: 'A', factor: 1 },
    { label: 'mA', factor: 0.001 },
  ],
  R: [
    { label: 'Ω', factor: 1 },
    { label: 'kΩ', factor: 1000 },
  ],
  P: [
    { label: 'W', factor: 1 },
    { label: 'kW', factor: 1000 },
  ],
};

function polarToCartesian(cx, cy, r, angleInDegrees) {
  const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function createDonutSlicePath(cx, cy, rInner, rOuter, startAngle, endAngle) {
  const startOuter = polarToCartesian(cx, cy, rOuter, endAngle);
  const endOuter = polarToCartesian(cx, cy, rOuter, startAngle);
  const startInner = polarToCartesian(cx, cy, rInner, endAngle);
  const endInner = polarToCartesian(cx, cy, rInner, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M', startOuter.x, startOuter.y,
    'A', rOuter, rOuter, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
    'L', endInner.x, endInner.y,
    'A', rInner, rInner, 0, largeArcFlag, 1, startInner.x, startInner.y,
    'Z',
  ].join(' ');
}

export default function CalculadoraLeyOhm({ onVolver, onLogout }) {
  const [selectedFormulaId, setSelectedFormulaId] = useState('V_RI');
  const [values, setValues] = useState({ V: '', I: '', R: '', P: '' });
  const [units, setUnits] = useState({ V: 'V', I: 'A', R: 'Ω', P: 'W' });
  const [isThreePhase, setIsThreePhase] = useState(false);
  const [cosPhi, setCosPhi] = useState('0.93');
  const [historial, setHistorial] = useState([]);
  const [copiado, setCopiado] = useState(false);

  const activeFormula = useMemo(
    () => FORMULAS.find((f) => f.id === selectedFormulaId) || FORMULAS[0],
    [selectedFormulaId]
  );

  const activeMagnitude = MAGNITUDES[activeFormula.target];
  const effectiveThreePhase = activeFormula.supportsThreePhase && isThreePhase;

  const handleSelectFormula = (formulaId) => {
    sfx.playClick();
    setSelectedFormulaId(formulaId);
  };

  const handleSelectTarget = (targetKey) => {
    sfx.playOpenNode();
    const firstOfTarget = FORMULAS.find((f) => f.target === targetKey);
    if (firstOfTarget) {
      setSelectedFormulaId(firstOfTarget.id);
    }
  };

  const handleInputChange = (magKey, rawVal) => {
    setValues((prev) => ({ ...prev, [magKey]: rawVal }));
  };

  const handleUnitChange = (magKey, newUnit) => {
    sfx.playClick();
    setUnits((prev) => ({ ...prev, [magKey]: newUnit }));
  };

  const handleLimpiar = () => {
    sfx.playClick();
    setValues({ V: '', I: '', R: '', P: '' });
    setCosPhi('0.93');
  };

  const calculation = useMemo(() => {
    const [in1, in2] = activeFormula.inputs;
    const raw1 = parseFloat(values[in1]);
    const raw2 = parseFloat(values[in2]);

    if (isNaN(raw1) || isNaN(raw2)) {
      return { status: 'empty' };
    }

    const factor1 = UNIT_OPTIONS[in1].find((u) => u.label === units[in1])?.factor || 1;
    const factor2 = UNIT_OPTIONS[in2].find((u) => u.label === units[in2])?.factor || 1;

    const normalizedInputs = {
      [in1]: raw1 * factor1,
      [in2]: raw2 * factor2,
    };

    const fpNum = parseFloat(cosPhi);
    const res = activeFormula.compute(normalizedInputs, effectiveThreePhase, fpNum);

    if (res.error) {
      return { status: 'error', message: res.error };
    }

    const val = res.val;
    let secondaryText = null;
    if (Math.abs(val) >= 1000) {
      secondaryText = `${(val / 1000).toLocaleString('es-CL', { maximumFractionDigits: 4 })} k${activeMagnitude.baseUnit}`;
    } else if (Math.abs(val) > 0 && Math.abs(val) < 1) {
      secondaryText = `${(val * 1000).toLocaleString('es-CL', { maximumFractionDigits: 3 })} m${activeMagnitude.baseUnit}`;
    }

    return {
      status: 'ready',
      value: val,
      formattedValue: Number.isInteger(val)
        ? val.toString()
        : val.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 4 }),
      secondaryText,
      steps: res.steps,
    };
  }, [activeFormula, values, units, effectiveThreePhase, cosPhi, activeMagnitude]);

  const handleGuardarHistorial = () => {
    if (calculation.status !== 'ready') return;
    sfx.playOpenNode();
    const registro = {
      id: Date.now(),
      formula: effectiveThreePhase ? activeFormula.threePhaseFormula : activeFormula.fullFormula,
      resultado: `${calculation.formattedValue} ${activeMagnitude.baseUnit}`,
      detalle: calculation.steps,
      color: activeMagnitude.color,
      hora: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }),
    };
    setHistorial((prev) => [registro, ...prev.slice(0, 5)]);
  };

  const handleCopiar = () => {
    if (calculation.status !== 'ready') return;
    sfx.playClick();
    navigator.clipboard?.writeText(`${calculation.formattedValue} ${activeMagnitude.baseUnit}`);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1800);
  };

  const cx = 210;
  const cy = 210;

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 font-mono flex flex-col justify-between selection:bg-[#9fef00] selection:text-slate-950 relative overflow-x-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#9fef0008_1px,transparent_1px),linear-gradient(to_bottom,#9fef0008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <NavbarHUD
        subtitulo="LEY DE OHM & WATT • RUEDA INTERACTIVA"
        badgeNorma="RIC N° 04"
        onLogoClick={onVolver}
        accionPrincipal={{
          label: '◀ VOLVER AL PANEL',
          variant: 'verde',
          onClick: onVolver
        }}
        onLogout={onLogout}
      />

      <main className="max-w-6xl mx-auto px-4 py-8 w-full flex-1 relative z-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* COLUMNA IZQUIERDA: Rueda Interactiva HUD */}
          <div className="lg:col-span-5 bg-[#0a1120] border border-[#9fef00]/30 rounded-2xl p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9fef00]">
                ⚡ SELECCIONA MAGNITUD O FÓRMULA
              </span>
              <span className="text-[10px] text-slate-400">12 ECUACIONES</span>
            </div>

            <div className="relative flex items-center justify-center my-1">
              <svg
                viewBox="0 0 420 420"
                className="w-full max-w-[360px] h-auto select-none drop-shadow-[0_0_20px_rgba(0,0,0,0.6)]"
              >
                {[
                  { target: 'R', start: 0, end: 90, labelAngle: 45, text: 'RESISTENCIA' },
                  { target: 'V', start: 90, end: 180, labelAngle: 135, text: 'TENSIÓN' },
                  { target: 'P', start: 180, end: 270, labelAngle: 225, text: 'POTENCIA' },
                  { target: 'I', start: 270, end: 360, labelAngle: 315, text: 'INTENSIDAD' },
                ].map((quad) => {
                  const mag = MAGNITUDES[quad.target];
                  const isTargetActive = activeFormula.target === quad.target;
                  const labelPos = polarToCartesian(cx, cy, 184, quad.labelAngle);
                  let rotate = quad.labelAngle + 90;
                  if (quad.labelAngle > 0 && quad.labelAngle < 180) {
                    rotate = quad.labelAngle - 90;
                  }

                  return (
                    <g
                      key={quad.target}
                      onClick={() => handleSelectTarget(quad.target)}
                      className="cursor-pointer group"
                    >
                      <path
                        d={createDonutSlicePath(cx, cy, 166, 202, quad.start, quad.end)}
                        fill={isTargetActive ? mag.color : '#0d162c'}
                        fillOpacity={isTargetActive ? 0.25 : 0.95}
                        stroke={isTargetActive ? mag.color : '#1e293b'}
                        strokeWidth="2"
                        className="transition-all duration-200"
                      />
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        transform={`rotate(${rotate}, ${labelPos.x}, ${labelPos.y})`}
                        fill={isTargetActive ? mag.color : '#94a3b8'}
                        className="text-[11px] font-black tracking-widest pointer-events-none"
                      >
                        {quad.text}
                      </text>
                    </g>
                  );
                })}

                {FORMULAS.map((f) => {
                  const mag = MAGNITUDES[f.target];
                  const isSelected = f.id === selectedFormulaId;
                  const midAngle = (f.startAngle + f.endAngle) / 2;
                  const textPos = polarToCartesian(cx, cy, 122, midAngle);

                  return (
                    <g
                      key={f.id}
                      onClick={() => handleSelectFormula(f.id)}
                      onMouseEnter={() => sfx.playHover()}
                      className="cursor-pointer"
                    >
                      <path
                        d={createDonutSlicePath(cx, cy, 78, 166, f.startAngle, f.endAngle)}
                        fill={isSelected ? mag.color : '#080e1c'}
                        fillOpacity={isSelected ? 0.95 : 0.9}
                        stroke={isSelected ? '#ffffff' : '#1e293b'}
                        strokeWidth={isSelected ? '2.5' : '1.5'}
                        className="transition-all duration-150 hover:opacity-80"
                      />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={isSelected ? '#050914' : '#e2e8f0'}
                        className="text-[13px] font-black pointer-events-none"
                      >
                        {f.label}
                      </text>
                    </g>
                  );
                })}

                {[
                  { target: 'R', start: 0, end: 90, angle: 45 },
                  { target: 'V', start: 90, end: 180, angle: 135 },
                  { target: 'P', start: 180, end: 270, angle: 225 },
                  { target: 'I', start: 270, end: 360, angle: 315 },
                ].map((core) => {
                  const mag = MAGNITUDES[core.target];
                  const isTargetActive = activeFormula.target === core.target;
                  const symPos = polarToCartesian(cx, cy, 42, core.angle);

                  return (
                    <g
                      key={core.target}
                      onClick={() => handleSelectTarget(core.target)}
                      className="cursor-pointer"
                    >
                      <path
                        d={createDonutSlicePath(cx, cy, 0, 78, core.start, core.end)}
                        fill={isTargetActive ? mag.color : '#0d162c'}
                        fillOpacity={isTargetActive ? 0.3 : 1}
                        stroke={mag.color}
                        strokeWidth={isTargetActive ? '2.5' : '1.5'}
                        className="transition-all"
                      />
                      <text
                        x={symPos.x}
                        y={symPos.y - 4}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={mag.color}
                        className="text-[22px] font-black pointer-events-none"
                      >
                        {mag.symbol}
                      </text>
                      <text
                        x={symPos.x}
                        y={symPos.y + 13}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#94a3b8"
                        className="text-[8px] uppercase tracking-wider font-bold pointer-events-none"
                      >
                        {mag.unitLabel}
                      </text>
                    </g>
                  );
                })}

                <line x1={cx - 202} y1={cy} x2={cx + 202} y2={cy} stroke="#9fef00" strokeOpacity="0.4" strokeWidth="2" className="pointer-events-none" />
                <line x1={cx} y1={cy - 202} x2={cx} y2={cy + 202} stroke="#9fef00" strokeOpacity="0.4" strokeWidth="2" className="pointer-events-none" />
                <circle cx={cx} cy={cy} r="202" fill="none" stroke="#9fef00" strokeOpacity="0.35" strokeWidth="2" className="pointer-events-none" />
              </svg>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-3">
              {Object.values(MAGNITUDES).map((mag) => {
                const active = activeFormula.target === mag.id;
                return (
                  <button
                    key={mag.id}
                    type="button"
                    onClick={() => handleSelectTarget(mag.id)}
                    style={{
                      borderColor: active ? mag.color : 'rgba(51, 65, 85, 0.8)',
                      color: active ? mag.color : '#94a3b8',
                    }}
                    className={`py-2 px-1 rounded-xl border text-[11px] font-bold transition cursor-pointer flex flex-col items-center justify-center bg-[#050914] ${
                      active ? 'shadow-md' : 'hover:text-white'
                    }`}
                  >
                    <span className="text-sm font-black">{mag.symbol}</span>
                    <span className="text-[9px] uppercase tracking-wider">{mag.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* COLUMNA DERECHA: Panel de Cálculo e Inputs */}
          <div className="lg:col-span-7 space-y-5">
            <div
              style={{ borderColor: `${activeMagnitude.color}66` }}
              className="bg-[#0a1120] border rounded-2xl p-6 shadow-xl space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded border uppercase tracking-widest ${activeMagnitude.badgeBg}`}>
                      INCÓGNITA: {activeMagnitude.name} ({activeMagnitude.baseUnit})
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-white pt-1">{activeFormula.title}</h2>
                  <p className="text-xs text-slate-400 font-sans">{activeMagnitude.description}</p>
                </div>

                <div className="bg-[#050914] border border-slate-800 px-4 py-2.5 rounded-xl text-right shrink-0">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest block">
                    ECUACIÓN ACTIVA
                  </span>
                  <span
                    style={{ color: activeMagnitude.color }}
                    className="text-base sm:text-lg font-black tracking-wide"
                  >
                    {effectiveThreePhase ? activeFormula.threePhaseFormula : activeFormula.fullFormula}
                  </span>
                </div>
              </div>

              {activeFormula.supportsThreePhase && (
                <div className="bg-[#050914] border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-200 uppercase">
                      Sistema Trifásico Equilibrado (√3 · cos φ)
                    </p>
                    <p className="text-[11px] text-slate-400 font-sans">
                      Activa el factor de potencia según Pliego Técnico RIC N° 04.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setIsThreePhase((prev) => !prev);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer border ${
                      isThreePhase
                        ? 'bg-[#9fef00] text-slate-950 border-[#9fef00]'
                        : 'bg-[#0d162c] text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {isThreePhase ? 'TRIFÁSICO: ON' : 'MONOFÁSICO'}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeFormula.inputs.map((magKey) => {
                  const mag = MAGNITUDES[magKey];
                  const unitList = UNIT_OPTIONS[magKey];

                  return (
                    <div
                      key={magKey}
                      className="bg-[#050914] border border-slate-800 focus-within:border-[#9fef00] rounded-xl p-4 transition"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-slate-200">
                          <span
                            style={{ backgroundColor: mag.color }}
                            className="w-2.5 h-2.5 rounded-full inline-block"
                          />
                          {mag.name} ({magKey})
                        </label>

                        <div className="flex bg-[#0a1120] border border-slate-800 rounded-lg p-0.5">
                          {unitList.map((u) => (
                            <button
                              key={u.label}
                              type="button"
                              onClick={() => handleUnitChange(magKey, u.label)}
                              className={`px-2 py-0.5 text-[10px] font-bold rounded transition cursor-pointer ${
                                units[magKey] === u.label
                                  ? 'bg-[#9fef00] text-slate-950'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {u.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <input
                        type="number"
                        step="any"
                        inputMode="decimal"
                        value={values[magKey]}
                        onChange={(e) => handleInputChange(magKey, e.target.value)}
                        placeholder={`Ej: ${magKey === 'V' ? '220' : magKey === 'I' ? '10' : magKey === 'R' ? '22' : '2200'}`}
                        className="w-full bg-transparent text-xl font-black text-white placeholder-slate-600 focus:outline-none"
                      />
                    </div>
                  );
                })}

                {effectiveThreePhase && (
                  <div className="sm:col-span-2 bg-[#050914] border border-[#ffb800]/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[#ffb800] block">
                        Factor de Potencia (cos φ)
                      </label>
                      <span className="text-[10px] text-slate-400 font-sans">
                        Valor normativo referencial SEC: 0.93
                      </span>
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      max="1"
                      value={cosPhi}
                      onChange={(e) => setCosPhi(e.target.value)}
                      className="w-full sm:w-32 bg-[#0a1120] border border-slate-700 focus:border-[#ffb800] rounded-lg px-3 py-2 text-base font-black text-white text-right focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div
                style={{ borderColor: `${activeMagnitude.color}80` }}
                className="bg-[#050914] border-2 rounded-2xl p-5 relative overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block">
                      RESULTADO CALCULADO
                    </span>

                    {calculation.status === 'empty' && (
                      <p className="text-sm text-slate-500 py-2">
                        Ingresa los valores de entrada para obtener {activeMagnitude.name.toLowerCase()}...
                      </p>
                    )}

                    {calculation.status === 'error' && (
                      <p className="text-sm font-bold text-rose-400 py-2">
                        ⚠ {calculation.message}
                      </p>
                    )}

                    {calculation.status === 'ready' && (
                      <div>
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span
                            style={{ color: activeMagnitude.color }}
                            className="text-3xl sm:text-4xl font-black tracking-tight"
                          >
                            {calculation.formattedValue}
                          </span>
                          <span className="text-lg font-bold text-slate-300">
                            {activeMagnitude.baseUnit}
                          </span>
                          {calculation.secondaryText && (
                            <span className="text-xs text-slate-400 bg-[#0a1120] border border-slate-800 px-2 py-0.5 rounded-md">
                              ≈ {calculation.secondaryText}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1.5">
                          Desglose: <span className="text-slate-200">{calculation.steps}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleLimpiar}
                      className="px-3 py-2 rounded-xl bg-[#0a1120] hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold uppercase cursor-pointer transition"
                    >
                      LIMPIAR
                    </button>

                    {calculation.status === 'ready' && (
                      <>
                        <button
                          type="button"
                          onClick={handleCopiar}
                          className="px-3 py-2 rounded-xl bg-[#0a1120] hover:bg-[#112614] border border-[#9fef00]/40 text-[#9fef00] text-xs font-bold uppercase cursor-pointer transition"
                        >
                          {copiado ? '✓ COPIADO' : 'COPIAR'}
                        </button>
                        <button
                          type="button"
                          onClick={handleGuardarHistorial}
                          className="px-3 py-2 rounded-xl bg-[#ffb800] hover:bg-[#e0a100] text-slate-950 text-xs font-black uppercase cursor-pointer transition"
                        >
                          GUARDAR
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {historial.length > 0 && (
              <div className="bg-[#0a1120] border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-bold text-[#ffb800] uppercase tracking-widest">
                    📋 BITÁCORA DE CÁLCULOS DE SESIÓN
                  </span>
                  <button
                    type="button"
                    onClick={() => setHistorial([])}
                    className="text-[10px] text-slate-400 hover:text-rose-400 uppercase cursor-pointer"
                  >
                    BORRAR HISTORIAL
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {historial.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#050914] border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-500 block">{item.formula}</span>
                        <span className="text-[11px] text-slate-400 truncate block">{item.detalle}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          style={{ color: item.color }}
                          className="text-sm font-black block"
                        >
                          {item.resultado}
                        </span>
                        <span className="text-[9px] text-slate-500">{item.hora}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-[#050914] border-t border-[#9fef00]/30 py-4 px-4 sm:px-6 text-center text-[10px] text-slate-400 z-10 flex flex-col sm:flex-row justify-between items-center gap-2 max-w-7xl mx-auto w-full">
        <span className="text-[#9fef00] font-bold">NORMATIVA SEC VIGENTE</span>
        <span>AreaElectrica & Tiuque-Tec • Módulo Ley de Ohm & Watt</span>
        <span>SISTEMA EN LÍNEA</span>
      </footer>
    </div>
  );
}