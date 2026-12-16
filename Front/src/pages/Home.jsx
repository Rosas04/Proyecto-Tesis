import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { fetchUserRuns, fetchRunFindings } from "../services/historyService";
import {
  AreaChart, Area, BarChart, Bar, Cell, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import "./Home.css";
import { QUALITY_LEVELS, getQualityLevel, toScore } from "../utils/qualityLevel";
import { CORE_CHARACTERISTICS } from "../utils/isoCharacteristics";

const SEVERITIES = [
  { key: "Crítica", label: "Críticos", cls: "critical" },
  { key: "Alta", label: "Altos", cls: "high" },
  { key: "Media", label: "Medios", cls: "medium" },
  { key: "Baja", label: "Bajos", cls: "low" },
];

const PERIODS = [
  { value: "7", label: "Últimos 7 días" },
  { value: "30", label: "Últimos 30 días" },
  { value: "90", label: "Últimos 90 días" },
  { value: "all", label: "Todo el historial" },
];

// Hallazgos antiguos pueden traer los nombres de ISO/IEC 25010:2011.
const LEGACY_DIMENSIONS = {
  Usabilidad: "Capacidad de interacción",
  Accesibilidad: "Capacidad de interacción",
  Portabilidad: "Flexibilidad",
};
const PLACEHOLDERS = new Set([
  "No especificada",
  "Sin recomendación registrada.",
  "No se registró recomendación",
]);

const projectOf = (run) => run.projects?.project_name || "Proyecto";
const dimensionOf = (finding) => LEGACY_DIMENSIONS[finding.dimension] || finding.dimension;
const scoreOf = (run, characteristic) =>
  toScore(characteristic ? run.scores?.[characteristic] : run.global_score);
const average = (values) =>
  values.length ? Math.round(values.reduce((a, v) => a + v, 0) / values.length) : null;

const dayKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const formatDay = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  const month = new Date(y, m - 1, d).toLocaleString("es", { month: "short" }).replace(".", "");
  return `${d} ${month} ${y}`;
};

const Icon = ({ children }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const LayersIcon = () => (
  <Icon><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></Icon>
);
const ClipboardIcon = () => (
  <Icon><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4V3h6v1" /><polyline points="9 13 11 15 15 11" /></Icon>
);
const AwardIcon = () => (
  <Icon><circle cx="12" cy="9" r="6" /><polyline points="8.2 13.8 7 22 12 19 17 22 15.8 13.8" /></Icon>
);
const AlertIcon = () => (
  <Icon><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></Icon>
);
const InfoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

function Note({ children }) {
  return (
    <p className="dash-note">
      <InfoIcon /> {children}
    </p>
  );
}

function KpiCard({ icon, title, value, suffix, sub }) {
  return (
    <div className="kpi-card">
      <span className="kpi-icon">{icon}</span>
      <div className="kpi-body">
        <span className="kpi-title">{title}</span>
        <span className="kpi-value">
          {value ?? "N/D"}
          {suffix && value !== null && <small>{suffix}</small>}
        </span>
        {sub && <span className="kpi-sub">{sub}</span>}
      </div>
    </div>
  );
}

// Eje X de la evolución: fecha y, debajo, el número de evaluaciones de ese día.
function EvolutionTick({ x, y, payload, data }) {
  return (
    <text x={x} y={y + 12} textAnchor="middle" fill="#334155" fontSize={11}>
      <tspan x={x}>{payload.value}</tspan>
      <tspan x={x} dy={14} fill="#64748b">(n={data[payload.index]?.n})</tspan>
    </text>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [runs, setRuns] = useState([]);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState("all");
  const [period, setPeriod] = useState("30");
  const [characteristic, setCharacteristic] = useState("");
  const [now] = useState(() => Date.now());

  useEffect(() => {
    if (!user) return;
    fetchUserRuns(user.id)
      .then((data) => setRuns(data || []))
      .catch((err) => console.error("No se pudo cargar el historial de análisis:", err))
      .finally(() => setLoading(false));
  }, [user]);

  const projects = useMemo(
    () => [...new Set(runs.map(projectOf))].sort((a, b) => a.localeCompare(b, "es")),
    [runs]
  );

  const periodRuns = useMemo(() => {
    const since = period === "all" ? 0 : now - Number(period) * 864e5;
    return runs.filter(
      (r) => (scope === "all" || projectOf(r) === scope) && new Date(r.created_at).getTime() >= since
    );
  }, [runs, scope, period, now]);

  // runs llega del más reciente al más antiguo: el primero de cada proyecto es su última evaluación.
  const latestRuns = useMemo(() => {
    const byProject = new Map();
    periodRuns.forEach((r) => {
      if (!byProject.has(projectOf(r))) byProject.set(projectOf(r), r);
    });
    return [...byProject.values()];
  }, [periodRuns]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(latestRuns.map((r) => fetchRunFindings(r.id)))
      .then((lists) => !cancelled && setFindings(lists.flat()))
      .catch((err) => console.error("No se pudieron cargar los hallazgos:", err));
    return () => {
      cancelled = true;
    };
  }, [latestRuns]);

  const characteristicLabel = CORE_CHARACTERISTICS.find((c) => c.key === characteristic)?.label;

  const visibleFindings = useMemo(
    () => (characteristicLabel ? findings.filter((f) => dimensionOf(f) === characteristicLabel) : findings),
    [findings, characteristicLabel]
  );

  const globalAverage = useMemo(
    () => average(latestRuns.map((r) => scoreOf(r, characteristic)).filter((s) => s !== null)),
    [latestRuns, characteristic]
  );

  const characteristicAverages = useMemo(
    () =>
      CORE_CHARACTERISTICS.filter((c) => !characteristic || c.key === characteristic)
        .map((c) => {
          const values = latestRuns.map((r) => toScore(r.scores?.[c.key])).filter((v) => v !== null);
          return values.length ? { ...c, value: average(values), n: values.length } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.value - a.value),
    [latestRuns, characteristic]
  );

  const distribution = useMemo(
    () =>
      QUALITY_LEVELS.map((level) => ({
        label: level.label,
        color: level.color,
        count: latestRuns.filter((r) => getQualityLevel(scoreOf(r, characteristic)).label === level.label).length,
      })),
    [latestRuns, characteristic]
  );

  const evolution = useMemo(() => {
    const byDay = new Map();
    periodRuns.forEach((r) => {
      const s = scoreOf(r, characteristic);
      if (s === null) return;
      const key = dayKey(r.created_at);
      byDay.set(key, [...(byDay.get(key) || []), s]);
    });
    return [...byDay.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-10)
      .map(([key, scores]) => ({ day: formatDay(key), n: scores.length, score: average(scores) }));
  }, [periodRuns, characteristic]);

  const severityCounts = useMemo(() => {
    const counts = Object.fromEntries(SEVERITIES.map((s) => [s.key, 0]));
    visibleFindings.forEach((f) => {
      if (f.severity in counts) counts[f.severity]++;
    });
    return counts;
  }, [visibleFindings]);

  // Por característica: la recomendación que más se repite en las últimas evaluaciones.
  const frequentProblems = useMemo(() => {
    const groups = new Map();
    visibleFindings.forEach((f) => {
      const dim = dimensionOf(f);
      if (!dim || PLACEHOLDERS.has(dim) || !f.recommendation || PLACEHOLDERS.has(f.recommendation)) return;
      const group = groups.get(dim) || { total: 0, recs: new Map() };
      group.total++;
      group.recs.set(f.recommendation, (group.recs.get(f.recommendation) || 0) + 1);
      groups.set(dim, group);
    });
    return [...groups.entries()]
      .sort(([, a], [, b]) => b.total - a.total)
      .slice(0, 3)
      .map(([dimension, { recs }]) => ({
        dimension,
        recommendation: [...recs.entries()].sort(([, a], [, b]) => b - a)[0][0],
      }));
  }, [visibleFindings]);

  const totalFindings = SEVERITIES.reduce((sum, s) => sum + severityCounts[s.key], 0);
  const projectCount = latestRuns.length;
  const projectWord = projectCount === 1 ? "proyecto" : "proyectos";
  const yMin = evolution.length ? Math.max(0, Math.floor((Math.min(...evolution.map((e) => e.score)) - 5) / 5) * 5) : 0;

  return (
    <div className="home-layout">
      <Sidebar />
      <main className="home-main">
        <div className="dashboard-header">
          <h1>Panel de evaluaciones</h1>
          <p>Resumen global de la calidad de todos tus proyectos</p>
        </div>

        <div className="filter-bar">
          <label className="filter-field">
            <span>Alcance</span>
            <select value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="all">Todos los proyectos</option>
              {projects.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="filter-field">
            <span>Periodo</span>
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </label>
          <label className="filter-field">
            <span>Característica <em>(opcional)</em></span>
            <select value={characteristic} onChange={(e) => setCharacteristic(e.target.value)}>
              <option value="">Todas las características</option>
              {CORE_CHARACTERISTICS.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </label>
          <Link to="/input" className="dash-start-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polygon points="6 3 20 12 6 21 6 3" />
            </svg>
            Iniciar análisis
          </Link>
        </div>

        {loading ? (
          <div className="empty-state">Cargando métricas...</div>
        ) : runs.length === 0 ? (
          <div className="dash-card empty-onboarding">
            <h3>Aún no tienes evaluaciones</h3>
            <p>Analiza la URL de tu sitio para obtener su puntaje de calidad, hallazgos y recomendaciones.</p>
            <Link to="/input" className="dash-start-btn">Iniciar primer análisis</Link>
          </div>
        ) : periodRuns.length === 0 ? (
          <div className="dash-card empty-state">
            No hay evaluaciones en el periodo seleccionado. Prueba con un periodo más amplio.
          </div>
        ) : (
          <>
            <div className="kpi-grid">
              <KpiCard icon={<LayersIcon />} title="Proyectos evaluados" value={projectCount} sub="URLs distintas" />
              <KpiCard icon={<ClipboardIcon />} title="Evaluaciones realizadas" value={periodRuns.length} />
              <KpiCard
                icon={<AwardIcon />}
                title={characteristicLabel ? `Promedio · ${characteristicLabel}` : "Promedio global"}
                value={globalAverage}
                suffix="/100"
                sub={`Promedio de la evaluación más reciente de cada proyecto; ${projectCount} ${projectWord}.`}
              />
              <KpiCard
                icon={<AlertIcon />}
                title="Hallazgos en últimas evaluaciones"
                value={totalFindings}
                sub="Suma de hallazgos de la evaluación más reciente por proyecto."
              />
            </div>

            <div className="dashboard-row">
              <section className="dash-card">
                <h3>Calidad por característica · promedio de todos los proyectos</h3>
                <p className="dash-card-sub">Promedio del puntaje por característica en el conjunto de proyectos evaluados.</p>
                {characteristicAverages.length === 0 ? (
                  <div className="empty-state">Las evaluaciones aún no registran puntajes por característica.</div>
                ) : (
                  <div className="criteria-list">
                    {characteristicAverages.map((c) => (
                      <div className="criteria-item" key={c.key}>
                        <div className="criteria-label">
                          {c.label} <span className="criteria-n">(N={c.n})</span>
                        </div>
                        <div className="criteria-bar-bg">
                          <div className="criteria-bar-fill" style={{ width: `${c.value}%` }} />
                        </div>
                        <div className="criteria-score">{c.value}</div>
                      </div>
                    ))}
                  </div>
                )}
                <Note>Calculado con las evaluaciones más recientes disponibles; N={projectCount} {projectWord}.</Note>
              </section>

              <section className="dash-card">
                <h3>Distribución de calidad por proyecto</h3>
                <p className="dash-card-sub">Cantidad de proyectos según el resultado de su última evaluación.</p>
                <div className="chart-box">
                  <ResponsiveContainer>
                    <BarChart data={distribution} margin={{ top: 22, right: 8, bottom: 0, left: -18 }}>
                      <CartesianGrid vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} />
                      <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }}
                        label={{ value: "Proyectos", angle: -90, position: "insideLeft", offset: 24, fill: "#64748b", fontSize: 11 }} />
                      <Tooltip cursor={{ fill: "#f1f5f9" }} formatter={(v) => [v, "Proyectos"]}
                        contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={90}>
                        {distribution.map((d) => (
                          <Cell key={d.label} fill={d.color} />
                        ))}
                        <LabelList dataKey="count" position="top" fill="#0f172a" fontSize={13} fontWeight={700} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <Note>Se cuentan proyectos (no evaluaciones). Se usa la última evaluación de cada proyecto.</Note>
              </section>
            </div>

            <div className="dashboard-row dashboard-row--bottom">
              <section className="dash-card">
                <h3>Evolución del promedio {characteristicLabel ? `· ${characteristicLabel}` : "global"}</h3>
                <p className="dash-card-sub">Tendencia del puntaje promedio de las evaluaciones en el periodo seleccionado.</p>
                {evolution.length === 0 ? (
                  <div className="empty-state">No hay puntajes en el periodo seleccionado.</div>
                ) : (
                  <div className="chart-box chart-box--tall">
                    <ResponsiveContainer>
                      <AreaChart data={evolution} margin={{ top: 24, right: 24, bottom: 8, left: -8 }}>
                        <defs>
                          <linearGradient id="evolutionFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#16a34a" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="#16a34a" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="day" axisLine={{ stroke: "#cbd5e1" }} tickLine={false} interval={0} height={44}
                          tick={<EvolutionTick data={evolution} />} />
                        <YAxis domain={[yMin, 100]} axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }}
                          label={{ value: "Puntaje promedio", angle: -90, position: "insideLeft", offset: 18, fill: "#64748b", fontSize: 11 }} />
                        <Tooltip formatter={(v) => [`${v} / 100`, "Promedio"]}
                          contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
                        <Area type="monotone" dataKey="score" stroke="#16a34a" strokeWidth={2.5} fill="url(#evolutionFill)"
                          dot={{ r: 4, fill: "white", stroke: "#16a34a", strokeWidth: 2 }} activeDot={{ r: 5 }}>
                          <LabelList dataKey="score" position="top" offset={10} fill="#0f172a" fontSize={13} fontWeight={700} />
                        </Area>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <Note>Puede incluir varios proyectos por fecha; n indica evaluaciones.</Note>
              </section>

              <section className="dash-card">
                <h3>Hallazgos por prioridad · últimas evaluaciones de cada proyecto</h3>
                <p className="dash-card-sub">
                  Cantidad de hallazgos agrupados por prioridad, considerando la evaluación más reciente de cada proyecto.
                </p>
                <div className="severity-strip">
                  {SEVERITIES.map((s) => (
                    <div key={s.key} className={`severity-chip sev-${s.cls}`}>
                      <span className="severity-count">{severityCounts[s.key]}</span>
                      <span>{s.label}</span>
                    </div>
                  ))}
                </div>

                <h4 className="problems-title">Problemas frecuentes por característica</h4>
                <p className="dash-card-sub">Principales tipos de hallazgos detectados de forma transversal en el conjunto de proyectos.</p>
                {frequentProblems.length === 0 ? (
                  <div className="empty-state">Las últimas evaluaciones no registran hallazgos.</div>
                ) : (
                  <ul className="problems-list">
                    {frequentProblems.map((p) => (
                      <li key={p.dimension} className="problem-item">
                        <span className="problem-tag">{p.dimension}</span>
                        <span className="problem-text">{p.recommendation}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
