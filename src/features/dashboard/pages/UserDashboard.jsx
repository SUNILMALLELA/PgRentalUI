// src/features/dashboard/pages/UserDashboard.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboardStats, getUserBookings } from "../services/dashboardService";
import UserBookingsTable from "../components/UserBookingsTable";
import ErrorBanner from "../../../components/ErrorBanner";

import { Line, Bar, Doughnut, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  PointElement, LineElement,
  BarElement, ArcElement,
  Title, Tooltip, Legend, Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale, LinearScale,
  PointElement, LineElement,
  BarElement, ArcElement,
  Title, Tooltip, Legend, Filler
);

/* ─── Icon helper ─────────────────────────────────────────────────────────── */
const Icon = ({ d, size = 20 }) => (
  <svg width={size} height={size} fill="none" stroke="#fff"
    strokeWidth="2" viewBox="0 0 24 24">
    <path d={d} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

/* ─── Stat Card ───────────────────────────────────────────────────────────── */
function StatCard({ label, value, sub, subUp, gradient, shadowColor, icon, loading }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 6,
      boxShadow: "0 1px 4px rgba(0,0,0,.14),0 4px 5px rgba(0,0,0,.12),0 1px 10px rgba(0,0,0,.2)",
      position: "relative",
      marginTop: 24,
      paddingTop: 6,
    }}>
      {/* Floating icon box */}
      <div style={{
        position: "absolute", top: -18, left: 14,
        width: 52, height: 52, borderRadius: 6,
        background: gradient,
        boxShadow: `0 4px 20px 0 rgba(0,0,0,.14),0 7px 10px -5px ${shadowColor}`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {icon}
      </div>

      {/* Right-aligned value */}
      <div style={{ textAlign: "right", padding: "8px 16px 0", minHeight: 52 }}>
        <p style={{
          fontSize: 11, color: "#999", fontWeight: 500,
          textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 3px",
        }}>
          {label}
        </p>
        {loading
          ? <div style={{
              height: 22, width: "55%", borderRadius: 4,
              background: "#f0f0f0", marginLeft: "auto",
              animation: "pgPulse 1.4s ease-in-out infinite",
            }}/>
          : <h3 style={{ fontSize: 24, fontWeight: 700, color: "#3c4858", margin: 0, lineHeight: 1 }}>
              {value ?? 0}
            </h3>
        }
      </div>

      <div style={{ height: 1, background: "#eee", margin: "10px 14px 0" }}/>

      <div style={{ padding: "5px 14px 10px" }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: subUp ? "#4caf50" : "#f44336" }}>
          {subUp ? "▲" : "▼"} {sub}
        </span>
      </div>
    </div>
  );
}

/* ─── Chart Card ──────────────────────────────────────────────────────────── */
function ChartCard({ title, subtitle, gradient, shadowColor, chartHeight = 150, chartContent, footer }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 6,
      boxShadow: "0 1px 4px rgba(0,0,0,.14),0 4px 5px rgba(0,0,0,.12),0 1px 10px rgba(0,0,0,.2)",
      overflow: "visible",
    }}>
      {/* Gradient chart box */}
      <div style={{
        background: gradient,
        boxShadow: `0 4px 20px 0 rgba(0,0,0,.14),0 7px 10px -5px ${shadowColor}`,
        borderRadius: 6,
        margin: "0 14px",
        marginTop: -8,
        padding: "12px 10px 10px",
        position: "relative",
        top: -8,
      }}>
        <div style={{ height: chartHeight }}>
          {chartContent}
        </div>
      </div>

      {/* White body */}
      <div style={{ padding: "6px 16px 14px" }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, color: "#3c4858", margin: "0 0 2px" }}>
          {title}
        </h4>
        <p style={{ fontSize: 11, color: "#aaa", margin: "0 0 10px" }}>{subtitle}</p>
        <div style={{ borderTop: "1px solid #eee", paddingTop: 8 }}>
          {footer}
        </div>
      </div>
    </div>
  );
}

/* ─── Skeleton ────────────────────────────────────────────────────────────── */
const ChartSkeleton = ({ h = 150 }) => (
  <div style={{
    height: h, borderRadius: 4,
    background: "rgba(255,255,255,.12)",
    animation: "pgPulse 1.4s ease-in-out infinite",
  }}/>
);

/* ─── Main Dashboard ──────────────────────────────────────────────────────── */
export default function UserDashboard() {
  const [stats, setStats] = useState({
    totalBookings: 0, approved: 0, rejected: 0,
    pending: 0, savedPgs: 0, monthlyBookings: [],
  });
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [tick,     setTick]     = useState(0);
  const navigate = useNavigate();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true); setError(null);
    try {
      const [sRes, bRes] = await Promise.all([
        getDashboardStats(),
        getUserBookings(),
      ]);
      setStats(sRes.data);
      setBookings(bRes.data || []);
      setTick((t) => t + 1);
    } catch {
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Monthly chart labels ── */
  const ALL_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthMap = {};
  (stats.monthlyBookings || []).forEach((m) => {
    if (m.month) monthMap[m.month.slice(0, 3)] = Number(m.count);
  });
  const now = new Date();
  const chartLabels = [];
  const chartCounts = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const lbl = ALL_MONTHS[d.getMonth()];
    chartLabels.push(lbl);
    chartCounts.push(monthMap[lbl] ?? 0);
  }

  /* ── Chart 1: Blue Line ── */
  const lineData = {
    labels: chartLabels,
    datasets: [{
      label: "Bookings",
      data: chartCounts,
      borderColor: "#fff",
      borderWidth: 2,
      pointBackgroundColor: "#fff",
      pointRadius: 2.5,
      pointHoverRadius: 4,
      fill: true,
      backgroundColor: "rgba(255,255,255,.15)",
      tension: 0.42,
    }],
  };
  const lineOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(0,0,0,.75)", padding: 6, cornerRadius: 4,
        titleColor: "#fff", bodyColor: "#eee",
      },
    },
    scales: {
      x: {
        grid: { display: false }, border: { display: false },
        ticks: { color: "rgba(255,255,255,.75)", font: { size: 9 }, maxRotation: 0 },
      },
      y: {
        beginAtZero: true, border: { display: false },
        grid: { color: "rgba(255,255,255,.15)" },
        ticks: { color: "rgba(255,255,255,.75)", font: { size: 9 }, stepSize: 1, maxTicksLimit: 5 },
      },
    },
  };

  /* ── Chart 2: Green Bar ── */
  const barData = {
    labels: ["Approved", "Rejected", "Pending"],
    datasets: [{
      label: "Count",
      data: [stats.approved, stats.rejected, stats.pending],
      backgroundColor: "rgba(255,255,255,.85)",
      hoverBackgroundColor: "#fff",
      borderRadius: 4,
      borderSkipped: false,
      barPercentage: 0.45,
    }],
  };
  const barOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: "rgba(0,0,0,.75)", padding: 6, cornerRadius: 4 },
    },
    scales: {
      x: {
        grid: { display: false }, border: { display: false },
        ticks: { color: "rgba(255,255,255,.85)", font: { size: 10 } },
      },
      y: {
        beginAtZero: true, border: { display: false },
        grid: { color: "rgba(255,255,255,.15)" },
        ticks: { color: "rgba(255,255,255,.75)", font: { size: 9 }, stepSize: 1, maxTicksLimit: 5 },
      },
    },
  };

  /* ── Chart 3: Dark Doughnut (per PG) ── */
  const PG_COLORS = [
    "#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6",
    "#06b6d4","#f97316","#ec4899","#14b8a6","#6366f1",
  ];

  const pgMap = {};
  bookings.forEach((b) => {
    const key = b.pgTitle || "Unknown";
    pgMap[key] = (pgMap[key] || 0) + 1;
  });
  const pgLabels = Object.keys(pgMap);
  const pgCounts = Object.values(pgMap);
  const pgColors = pgLabels.map((_, i) => PG_COLORS[i % PG_COLORS.length]);

  const donutData = {
    labels: pgLabels,
    datasets: [{
      data: pgCounts,
      backgroundColor: pgColors,
      borderColor: "rgba(255,255,255,.3)",
      borderWidth: 2,
      hoverOffset: 6,
    }],
  };
  const donutOpts = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(0,0,0,.78)",
        padding: 8, cornerRadius: 5,
        titleColor: "#fff", bodyColor: "#eee",
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.parsed} booking${ctx.parsed > 1 ? "s" : ""}`,
        },
      },
    },
  };

  /* ── Chart 4: Dark Pie — Bookings Overview ── */
  const PIE_COLORS = ["#4caf50", "#ff9800", "#f44336"];
  const pieData = {
    labels: ["Approved", "Pending", "Rejected"],
    datasets: [{
      data: [stats.approved, stats.pending, stats.rejected],
      backgroundColor: PIE_COLORS,
      borderColor: "rgba(255,255,255,.25)",
      borderWidth: 2,
      hoverOffset: 6,
    }],
  };
  const pieOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(0,0,0,.78)",
        padding: 8, cornerRadius: 5,
        titleColor: "#fff", bodyColor: "#eee",
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.parsed} booking${ctx.parsed > 1 ? "s" : ""}`,
        },
      },
    },
  };

  const approvalRate = stats.totalBookings > 0
    ? Math.round((stats.approved / stats.totalBookings) * 100)
    : 0;

  const PIE_LEGEND = [
    { l: "Approved", c: "#4caf50", v: stats.approved },
    { l: "Pending",  c: "#ff9800", v: stats.pending  },
    { l: "Rejected", c: "#f44336", v: stats.rejected },
  ];

  const DONUT_H = 185;

  return (
    <div style={P.page}>
      <style>{`
        @keyframes pgPulse { 0%,100%{opacity:1} 50%{opacity:.45} }
        * { box-sizing: border-box; }
      `}</style>

      {error && (
        <div style={{ margin: "12px 0" }}>
          <ErrorBanner message={error} onRetry={fetchAll}/>
        </div>
      )}

      {/* ── 4 Stat Cards ─────────────────────────────────────────────────── */}
      <div style={P.statsGrid}>
        <StatCard
          label="Total Bookings" value={stats.totalBookings}
          sub="all time" subUp loading={loading}
          gradient="linear-gradient(195deg,#42424a,#191919)"
          shadowColor="rgba(66,66,74,.4)"
          icon={<Icon d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>}
        />
        <StatCard
          label="Approved Visits" value={stats.approved}
          sub="confirmed bookings" subUp loading={loading}
          gradient="linear-gradient(195deg,#66bb6a,#43a047)"
          shadowColor="rgba(76,175,80,.4)"
          icon={<Icon d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>}
        />
        <StatCard
          label="Pending Requests" value={stats.pending}
          sub="awaiting response" subUp={false} loading={loading}
          gradient="linear-gradient(195deg,#ffa726,#fb8c00)"
          shadowColor="rgba(251,140,0,.4)"
          icon={<Icon d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>}
        />
        <StatCard
          label="Saved PGs" value={stats.savedPgs}
          sub="in your list" subUp loading={loading}
          gradient="linear-gradient(195deg,#ef5350,#e53935)"
          shadowColor="rgba(229,57,53,.4)"
          icon={<Icon d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>}
        />
      </div>

      {/* ── ROW 1: Blue Line + Green Bar ─────────────────────────────────── */}
      <div style={P.twoColGrid}>

        <ChartCard
          title="Monthly Bookings"
          subtitle="Last 12 months performance"
          gradient="linear-gradient(195deg,#1e88e5,#1565c0)"
          shadowColor="rgba(21,101,192,.4)"
          chartHeight={150}
          chartContent={loading ? <ChartSkeleton h={150}/> : <Line data={lineData} options={lineOpts}/>}
          footer={
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                stroke="#4caf50" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
              </svg>
              <span style={{ fontSize: 11, color: "#999" }}>Updated just now</span>
            </div>
          }
        />

        <ChartCard
          title="Booking Status"
          subtitle="Distribution overview"
          gradient="linear-gradient(195deg,#66bb6a,#43a047)"
          shadowColor="rgba(76,175,80,.4)"
          chartHeight={150}
          chartContent={loading ? <ChartSkeleton h={150}/> : <Bar data={barData} options={barOpts}/>}
          footer={
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {[
                { l: "Approved", c: "#4caf50", v: stats.approved },
                { l: "Rejected", c: "#f44336", v: stats.rejected },
                { l: "Pending",  c: "#ff9800", v: stats.pending  },
              ].map(({ l, c, v }) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: c }}/>
                  <span style={{ fontSize: 11, color: "#777" }}>
                    {l}: <strong style={{ color: "#3c4858" }}>{v}</strong>
                  </span>
                </div>
              ))}
            </div>
          }
        />
      </div>

      {/* ── ROW 2: Dark Doughnut + Dark Pie ──────────────────────────────── */}
      <div style={P.twoColGrid}>

        {/* Doughnut — Booking Outcomes */}
        <ChartCard
          title="Booking Outcomes"
          subtitle="Bookings per PG with individual colours"
          gradient="linear-gradient(195deg,#42424a,#191919)"
          shadowColor="rgba(66,66,74,.4)"
          chartHeight={DONUT_H}
          chartContent={
            loading || pgLabels.length === 0
              ? (
                <div style={{
                  height: DONUT_H, display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: 8,
                }}>
                  {loading
                    ? <ChartSkeleton h={DONUT_H}/>
                    : <>
                        <div style={{ fontSize: 24, opacity: 0.3 }}>🏠</div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,.5)" }}>No bookings yet</div>
                      </>
                  }
                </div>
              )
              : (
                <div style={{ display: "flex", alignItems: "center", gap: 14, height: DONUT_H }}>
                  <div style={{ position: "relative", width: 130, height: 130, flexShrink: 0 }}>
                    <Doughnut data={donutData} options={donutOpts}/>
                    <div style={{
                      position: "absolute", inset: 0,
                      display: "flex", flexDirection: "column",
                      alignItems: "center", justifyContent: "center",
                      pointerEvents: "none",
                    }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>
                        {stats.totalBookings}
                      </div>
                      <div style={{ fontSize: 9, color: "rgba(255,255,255,.6)" }}>total</div>
                    </div>
                  </div>

                  <div style={{
                    flex: 1, overflowY: "auto", maxHeight: DONUT_H - 10,
                    display: "flex", flexDirection: "column", gap: 7,
                  }}>
                    {pgLabels.map((pg, i) => (
                      <div key={pg} style={{
                        display: "flex", alignItems: "center",
                        justifyContent: "space-between", gap: 8,
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                          <div style={{
                            width: 8, height: 8, borderRadius: "50%",
                            background: pgColors[i], flexShrink: 0,
                          }}/>
                          <span style={{
                            fontSize: 11, color: "rgba(255,255,255,.85)",
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                          }}>
                            {pg}
                          </span>
                        </div>
                        <span style={{
                          fontSize: 10, fontWeight: 700,
                          background: pgColors[i] + "33",
                          color: pgColors[i],
                          padding: "1px 6px", borderRadius: 99, flexShrink: 0,
                        }}>
                          {pgCounts[i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )
          }
          footer={
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                stroke="#4caf50" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span style={{ fontSize: 11, color: "#999" }}>
                {stats.approved} approved · {approvalRate}% approval rate
              </span>
            </div>
          }
        />

        {/* Pie — Bookings Overview */}
        <ChartCard
          title="Bookings Overview"
          subtitle="Status breakdown across all bookings"
          gradient="linear-gradient(195deg,#42424a,#191919)"
          shadowColor="rgba(66,66,74,.4)"
          chartHeight={DONUT_H}
          chartContent={
            loading || stats.totalBookings === 0
              ? (
                <div style={{
                  height: DONUT_H, display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: 8,
                }}>
                  {loading
                    ? <ChartSkeleton h={DONUT_H}/>
                    : <>
                        <div style={{ fontSize: 24, opacity: 0.3 }}>📋</div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,.5)" }}>No bookings yet</div>
                      </>
                  }
                </div>
              )
              : (
                <div style={{ display: "flex", alignItems: "center", gap: 14, height: DONUT_H }}>
                  <div style={{ width: 130, height: 130, flexShrink: 0 }}>
                    <Pie data={pieData} options={pieOpts}/>
                  </div>

                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                    {PIE_LEGEND.map(({ l, c, v }) => (
                      <div key={l} style={{
                        display: "flex", alignItems: "center",
                        justifyContent: "space-between", gap: 8,
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{
                            width: 8, height: 8, borderRadius: "50%",
                            background: c, flexShrink: 0,
                          }}/>
                          <span style={{ fontSize: 11, color: "rgba(255,255,255,.85)" }}>{l}</span>
                        </div>
                        <span style={{
                          fontSize: 10, fontWeight: 700,
                          background: c + "33", color: c,
                          padding: "1px 6px", borderRadius: 99, flexShrink: 0,
                        }}>
                          {v}
                        </span>
                      </div>
                    ))}

                    
                  </div>
                </div>
              )
          }
          footer={
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                stroke="#aaa" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
              </svg>
              <span style={{ fontSize: 11, color: "#999" }}>
                {stats.totalBookings} total · {stats.pending} pending review
              </span>
            </div>
          }
        />
      </div>

      {/* ── Full-width Bookings Table ─────────────────────────────────────── */}
      <div style={{
        background: "#fff",
        borderRadius: 6,
        boxShadow: "0 1px 4px rgba(0,0,0,.14),0 4px 5px rgba(0,0,0,.12),0 1px 10px rgba(0,0,0,.2)",
        overflow: "hidden",
      }}>
        <UserBookingsTable key={tick}/>
      </div>

    </div>
  );
}

/* ─── Styles ──────────────────────────────────────────────────────────────── */
const P = {
  page: {
    padding: "0 20px 40px",
    maxWidth: 1280,
    margin: "0 auto",
    fontFamily: "'Roboto','DM Sans',system-ui,sans-serif",
    background: "#f5f5f5",
    minHeight: "100vh",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 18,
    margin: "16px 0 32px",
  },
  twoColGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 18,
    marginBottom: 40,
  },
};
