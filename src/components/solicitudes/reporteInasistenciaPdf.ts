import type {
  SolicitudDia,
  SolicitudPermiso,
} from "../../services/solicitudPermisoService";
import { TIPO_LABEL, formatFecha } from "./solicitudesUi";

export type ReporteInasistenciaInput = {
  solicitud: SolicitudPermiso;
  dias: SolicitudDia[];
  supervisorNombre: string;
  /** Descripción vigente (puede diferir del comentario guardado si el supervisor la editó). */
  descripcion?: string | null;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function textoOGuion(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? escapeHtml(trimmed) : "—";
}

function nombreCompleto(
  persona: { nombre: string; apellido: string | null } | null | undefined
): string {
  if (!persona) return "—";
  return [persona.nombre, persona.apellido].filter(Boolean).join(" ").trim() || "—";
}

function detalleDia(dia: SolicitudDia): string {
  return dia.comentarioHorario?.trim() ? dia.comentarioHorario : "Día completo";
}

const DIA_CORTO = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"] as const;

function diaSemanaCorto(ymd: string): string {
  const [y, m, d] = ymd.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "—";
  return DIA_CORTO[new Date(y, m - 1, d).getDay()] ?? "—";
}

function celdaFecha(ymd: string): string {
  return `<span class="dia-badge">${escapeHtml(diaSemanaCorto(ymd))}</span>
    <span class="dia-num">${escapeHtml(formatFecha(ymd))}</span>`;
}

/** Filas de 2 días por línea: Fecha | Detalle | Fecha | Detalle */
function buildDiasRowsTwoColumns(dias: SolicitudDia[]): string {
  if (dias.length === 0) {
    return `<tr><td colspan="4" class="empty">Sin días registrados</td></tr>`;
  }

  const rows: string[] = [];
  for (let i = 0; i < dias.length; i += 2) {
    const left = dias[i];
    const right = dias[i + 1];
    rows.push(`
      <tr>
        <td class="col-fecha">${celdaFecha(left.fecha)}</td>
        <td class="col-detalle">${textoOGuion(detalleDia(left))}</td>
        ${
          right
            ? `<td class="col-fecha">${celdaFecha(right.fecha)}</td>
               <td class="col-detalle">${textoOGuion(detalleDia(right))}</td>`
            : `<td class="col-fecha empty-cell"></td><td class="col-detalle empty-cell"></td>`
        }
      </tr>`);
  }
  return rows.join("");
}

export function openReporteInasistenciaPdf(input: ReporteInasistenciaInput): void {
  const { solicitud, dias, supervisorNombre } = input;
  const descripcion =
    input.descripcion !== undefined
      ? input.descripcion
      : solicitud.comentario;
  const empleado = solicitud.empleado;
  const empresa = empleado.empresa || "—";
  const nombre = nombreCompleto(empleado);
  const codigo = empleado.codigo?.trim() || "—";
  const departamento = empleado.departamento?.trim() || "—";
  const tipo = TIPO_LABEL[solicitud.tipo];
  const fechaDocumento = new Date().toLocaleDateString("es-HN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const totalDias =
    solicitud.totalDias === 1
      ? "1 día"
      : `${solicitud.totalDias || dias.length} días`;

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    throw new Error("Permita ventanas emergentes para imprimir el PDF");
  }

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Reporte de Inasistencias — ${escapeHtml(nombre)}</title>
  <style>
    :root {
      --ink: #1c2434;
      --muted: #5b6577;
      --line: #d7dde8;
      --soft: #f4f7fb;
      --accent: #1a4f8b;
      --accent-soft: #e8f1fa;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: var(--ink);
      background: #e9eef5;
      font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.45;
    }
    .page {
      width: 210mm;
      min-height: 297mm;
      margin: 16px auto;
      padding: 18mm 16mm 16mm;
      background: #fff;
      box-shadow: 0 10px 40px rgba(28, 36, 52, 0.12);
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 2;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 10px 16px;
      background: rgba(255,255,255,0.92);
      backdrop-filter: blur(6px);
      border-bottom: 1px solid var(--line);
    }
    .toolbar button {
      border: 0;
      border-radius: 999px;
      padding: 10px 16px;
      background: var(--accent);
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
    .brand {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 18px;
      padding-bottom: 14px;
      border-bottom: 2px solid var(--accent);
    }
    .brand-left h1 {
      margin: 0 0 4px;
      font-size: 13pt;
      letter-spacing: 0.02em;
      color: var(--accent);
      text-transform: uppercase;
    }
    .brand-left h2 {
      margin: 0;
      font-size: 16pt;
      font-weight: 700;
      line-height: 1.25;
      max-width: 28ch;
    }
    .brand-meta {
      text-align: right;
      color: var(--muted);
      font-size: 9.5pt;
    }
    .brand-meta strong {
      display: block;
      color: var(--ink);
      font-size: 11pt;
      margin-bottom: 4px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px 18px;
      margin: 18px 0 20px;
      padding: 14px;
      background: var(--soft);
      border: 1px solid var(--line);
      border-radius: 12px;
    }
    .field label {
      display: block;
      font-size: 8.5pt;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      margin-bottom: 2px;
    }
    .field div {
      font-weight: 600;
      color: var(--ink);
      word-break: break-word;
    }
    .field.wide { grid-column: 1 / -1; }
    .section-title {
      margin: 0 0 8px;
      font-size: 11pt;
      color: var(--accent);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    table {
      width: 100%;
      table-layout: fixed;
      border-collapse: collapse;
      margin-bottom: 28px;
      overflow: hidden;
      border-radius: 10px;
      border: 1px solid var(--line);
    }
    thead th {
      background: var(--accent);
      color: #fff;
      text-align: left;
      padding: 8px 10px;
      font-size: 9pt;
      font-weight: 600;
    }
    tbody td {
      padding: 8px 10px;
      border-top: 1px solid var(--line);
      vertical-align: top;
      font-size: 9.5pt;
    }
    col.fecha { width: 16%; }
    col.detalle { width: 34%; }
    td.col-fecha, th.col-fecha {
      width: 16%;
      white-space: nowrap;
      vertical-align: middle;
    }
    td.col-detalle, th.col-detalle {
      width: 34%;
      word-break: break-word;
    }
    .dia-badge {
      display: inline-block;
      min-width: 1.8em;
      padding: 2px 7px;
      margin-right: 6px;
      border-radius: 999px;
      background: var(--accent);
      color: #fff;
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 0.02em;
      text-align: center;
      line-height: 1.35;
      vertical-align: middle;
    }
    .dia-num {
      display: inline-block;
      font-size: 9pt;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      vertical-align: middle;
    }
    tbody tr:nth-child(even) { background: var(--accent-soft); }
    td.empty {
      text-align: center;
      color: var(--muted);
      font-style: italic;
    }
    td.empty-cell {
      background: #fff;
      border-top-color: transparent;
    }
    .comentario-rrhh {
      margin: 8px 0 8px;
      padding: 12px 14px 48px;
      border: 1px dashed var(--line);
      border-radius: 12px;
      background: #fafcfe;
      min-height: 72px;
    }
    .comentario-rrhh .rrhh-label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 8.5pt;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      margin-bottom: 8px;
    }
    .comentario-rrhh .rrhh-label svg {
      width: 14px;
      height: 14px;
      fill: var(--accent);
      flex-shrink: 0;
    }
    .firmas {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
      margin-top: 36px;
    }
    .firma {
      text-align: center;
      padding-top: 48px;
    }
    .firma .line {
      border-top: 1.5px solid var(--ink);
      margin: 0 auto 8px;
      width: 90%;
    }
    .firma strong {
      display: block;
      font-size: 10pt;
    }
    .firma small {
      color: var(--muted);
      font-size: 8.5pt;
    }
    .footer {
      margin-top: 28px;
      padding-top: 10px;
      border-top: 1px dashed var(--line);
      color: var(--muted);
      font-size: 8.5pt;
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
    @media print {
      body { background: #fff; }
      .toolbar { display: none !important; }
      .page {
        margin: 0;
        width: auto;
        min-height: auto;
        box-shadow: none;
        padding: 10mm 12mm;
      }
      @page { margin: 10mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button type="button" onclick="window.print()">Imprimir PDF</button>
  </div>
  <div class="page">
    <header class="brand">
      <div class="brand-left">
        <h1>${escapeHtml(empresa)}</h1>
        <h2>Reporte de Inasistencias</h2>
      </div>
      <div class="brand-meta">
        <strong>Fecha del documento</strong>
        ${escapeHtml(fechaDocumento)}
      </div>
    </header>

    <section class="grid">
      <div class="field">
        <label>Nombre del colaborador</label>
        <div>${escapeHtml(nombre)}</div>
      </div>
      <div class="field">
        <label>Código de empleado</label>
        <div>${escapeHtml(codigo)}</div>
      </div>
      <div class="field">
        <label>Departamento</label>
        <div>${escapeHtml(departamento)}</div>
      </div>
      <div class="field">
        <label>Supervisor (quien aprueba)</label>
        <div>${escapeHtml(supervisorNombre || "—")}</div>
      </div>
      <div class="field">
        <label>Tipo de inasistencia</label>
        <div>${escapeHtml(tipo)}</div>
      </div>
      <div class="field">
        <label>Total días</label>
        <div>${escapeHtml(totalDias)}</div>
      </div>
      <div class="field wide">
        <label>Descripción</label>
        <div>${textoOGuion(descripcion)}</div>
      </div>
    </section>

    <h3 class="section-title">Días de la inasistencia</h3>
    <table>
      <colgroup>
        <col class="fecha" />
        <col class="detalle" />
        <col class="fecha" />
        <col class="detalle" />
      </colgroup>
      <thead>
        <tr>
          <th class="col-fecha">Fecha</th>
          <th class="col-detalle">Detalle / horario</th>
          <th class="col-fecha">Fecha</th>
          <th class="col-detalle">Detalle / horario</th>
        </tr>
      </thead>
      <tbody>
        ${buildDiasRowsTwoColumns(dias)}
      </tbody>
    </table>

    <div class="comentario-rrhh">
      <div class="rrhh-label">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
        </svg>
        Comentario RRHH
      </div>
    </div>

    <section class="firmas">
      <div class="firma">
        <div class="line"></div>
        <strong>Colaborador</strong>
        <small>${escapeHtml(nombre)}</small>
      </div>
      <div class="firma">
        <div class="line"></div>
        <strong>Supervisor</strong>
        <small>${escapeHtml(supervisorNombre || "—")}</small>
      </div>
      <div class="firma">
        <div class="line"></div>
        <strong>Gerente del área</strong>
        <small>Nombre y firma</small>
      </div>
    </section>

    <footer class="footer">
      <span>Documento generado desde Planillero</span>
      <span>Conserve este reporte con las firmas correspondientes</span>
    </footer>
  </div>
</body>
</html>`;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 300);
}
