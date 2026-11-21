const pdfModules = import.meta.glob('./*.pdf', {
  eager: true,
  import: 'default',
});

const getPdfPorPrefijo = (prefijo) => {
  const entrada = Object.entries(pdfModules).find(([ruta]) =>
    ruta.toLowerCase().includes(prefijo.toLowerCase())
  );
  return entrada ? entrada[1] : '';
};

export const PLIEGOS_RIC = [
  { id: 1, codigo: 'RIC N°01', titulo: 'Empalmes', categoria: 'Infraestructura', pdf: getPdfPorPrefijo('RIC-N01') },
  { id: 2, codigo: 'RIC N°02', titulo: 'Tableros Eléctricos', categoria: 'Infraestructura', pdf: getPdfPorPrefijo('RIC-N02') },
  { id: 3, codigo: 'RIC N°03', titulo: 'Alimentadores y Demanda de una Instalación', categoria: 'Cálculo y Diseño', pdf: getPdfPorPrefijo('RIC-N03') },
  { id: 4, codigo: 'RIC N°04', titulo: 'Conductores y Canalizaciones', categoria: 'Cálculo y Diseño', pdf: getPdfPorPrefijo('RIC-N04') },
  { id: 5, codigo: 'RIC N°05', titulo: 'Medidas de Protección Contra Tensiones Peligrosas', categoria: 'Seguridad', pdf: getPdfPorPrefijo('RIC-N05') },
  { id: 6, codigo: 'RIC N°06', titulo: 'Puesta a Tierra', categoria: 'Seguridad', pdf: getPdfPorPrefijo('RIC-N06') },
  { id: 7, codigo: 'RIC N°07', titulo: 'Instalaciones de Equipos', categoria: 'Instalaciones', pdf: getPdfPorPrefijo('RIC-N07') },
  { id: 8, codigo: 'RIC N°08', titulo: 'Sistemas de Emergencia', categoria: 'Seguridad', pdf: getPdfPorPrefijo('RIC-N08') },
  { id: 9, codigo: 'RIC N°09', titulo: 'Sistemas de Autogeneración', categoria: 'Energía y Distribución', pdf: getPdfPorPrefijo('RIC-N09') },
  { id: 10, codigo: 'RIC N°10', titulo: 'Instalaciones de Uso General', categoria: 'Instalaciones', pdf: getPdfPorPrefijo('RIC-N10') },
  { id: 11, codigo: 'RIC N°11', titulo: 'Instalaciones Especiales', categoria: 'Instalaciones', pdf: getPdfPorPrefijo('RIC-N11') },
  { id: 12, codigo: 'RIC N°12', titulo: 'Instalaciones en Ambientes Explosivos', categoria: 'Seguridad', pdf: getPdfPorPrefijo('RIC-N12') },
  { id: 13, codigo: 'RIC N°13', titulo: 'Subestaciones y Salas Eléctricas', categoria: 'Energía y Distribución', pdf: getPdfPorPrefijo('RIC-N13') },
  { id: 14, codigo: 'RIC N°14', titulo: 'Exigencias de Eficiencia Energética para Edificios', categoria: 'Energía y Distribución', pdf: getPdfPorPrefijo('RIC-N14') },
  { id: 15, codigo: 'RIC N°15', titulo: 'Infraestructura para la Recarga de Vehículos Eléctricos (v.2024)', categoria: 'Energía y Distribución', pdf: getPdfPorPrefijo('RIC-N15') },
  { id: 16, codigo: 'RIC N°16', titulo: 'Subsistemas de Distribución', categoria: 'Energía y Distribución', pdf: getPdfPorPrefijo('RIC-N16') },
  { id: 17, codigo: 'RIC N°17', titulo: 'Operación y Mantenimiento', categoria: 'Gestión y Puesta en Marcha', pdf: getPdfPorPrefijo('RIC-N17') },
  { id: 18, codigo: 'RIC N°18', titulo: 'Presentación de Proyectos', categoria: 'Gestión y Puesta en Marcha', pdf: getPdfPorPrefijo('RIC-N18') },
  { id: 19, codigo: 'RIC N°19', titulo: 'Puesta en Servicio', categoria: 'Gestión y Puesta en Marcha', pdf: getPdfPorPrefijo('RIC-N19') },
];