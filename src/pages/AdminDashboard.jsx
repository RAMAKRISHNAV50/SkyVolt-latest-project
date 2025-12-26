import React, { useState, useMemo } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import windSensorData from "../data/windSensorData";

import {
  Chart as ChartJS,
  LineElement,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  PointElement
} from "chart.js";
import { Line, Bar, Pie } from "react-chartjs-2";

/* ================= REGISTER ================= */
ChartJS.register(
  LineElement,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  PointElement
);

/* ================= HELPERS ================= */
const safe = (v) => (typeof v === "number" && !isNaN(v) ? v : 0);

const parseDateSafe = (value) => {
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
};

const COLORS = ["#22c55e", "#38bdf8", "#facc15", "#f87171", "#a855f7"];

const AdminDashboard = () => {
  /* ================= AUTH ================= */
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin")
    return <Navigate to="/client-dashboard" replace />;

  /* ================= NORMALIZE DATA ================= */
  const data = useMemo(() => {
    return windSensorData
      .map((row) => {
        const d = parseDateSafe(row["Date/Time"]);
        if (!d) return null;

        return {
          state: row.State || "Unknown State",
          plant: row.Plant_Name || "Unknown Plant",
          time: d.toLocaleString(),
          wind: safe(row["Wind Speed (m/s)"]),
          power: safe(row["LV ActivePower (kW)"]),
          energy: safe(row.Monthly_Energy_Usage_kWh),
          temp: safe(row.Ambient_Temperature_C),
          humidity: safe(row.Humidity_Percent),
          rpm: safe(row.Generator_Speed_RPM),
          windingTemp: safe(row.Generator_Winding_Temperature_C)
        };
      })
      .filter(Boolean);
  }, []);

  /* ================= DROPDOWNS ================= */
  const states = ["All States", ...new Set(data.map((d) => d.state))];
  const plants = ["All Plants", ...new Set(data.map((d) => d.plant))];

  const [selectedState, setSelectedState] = useState("All States");
  const [selectedPlant, setSelectedPlant] = useState("All Plants");

  /* ================= FILTER DATA ================= */
  const filteredData = useMemo(() => {
    return data.filter((d) => {
      if (selectedState !== "All States" && d.state !== selectedState)
        return false;
      if (selectedPlant !== "All Plants" && d.plant !== selectedPlant)
        return false;
      return true;
    });
  }, [data, selectedState, selectedPlant]);

  if (!filteredData.length) {
    return <h2 style={{ padding: 24 }}>No data available 📭</h2>;
  }

  const latest = filteredData[filteredData.length - 1];

  /* ================= CHARTS ================= */
  const powerChart = {
    labels: filteredData.map((d) => d.time),
    datasets: [
      {
        label: "Active Power (kW)",
        data: filteredData.map((d) => d.power),
        borderColor: "#22c55e",
        tension: 0.4
      }
    ]
  };

  const windChart = {
    labels: filteredData.map((d) => d.time),
    datasets: [
      {
        label: "Wind Speed (m/s)",
        data: filteredData.map((d) => d.wind),
        borderColor: "#38bdf8",
        tension: 0.4
      }
    ]
  };

  const rpmChart = {
    labels: filteredData.slice(-10).map((d) => d.time),
    datasets: [
      {
        label: "Generator RPM",
        data: filteredData.slice(-10).map((d) => d.rpm),
        backgroundColor: "#a855f7"
      }
    ]
  };

  const energyPie = {
    labels: filteredData.slice(-5).map((d) => d.time),
    datasets: [
      {
        data: filteredData.slice(-5).map((d) => d.energy),
        backgroundColor: COLORS
      }
    ]
  };

  /* ================= UI ================= */
  return (
    <div style={{ padding: 24, background: "#f8fafc", minHeight: "100vh" }}>
      <h2>Wind Energy Admin Dashboard</h2>

      {/* CONTROLS */}
      <div style={{ display: "flex", gap: 12, margin: "16px 0", flexWrap: "wrap" }}>
        <select value={selectedState} onChange={(e) => setSelectedState(e.target.value)}>
          {states.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>

        <select value={selectedPlant} onChange={(e) => setSelectedPlant(e.target.value)}>
          {plants.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <Kpi title="Wind Speed" value={`${latest.wind} m/s`} />
        <Kpi title="Active Power" value={`${latest.power} kW`} />
        <Kpi title="RPM" value={latest.rpm} />
        <Kpi title="Winding Temp" value={`${latest.windingTemp} °C`} />
      </div>

      {/* CHARTS */}
      <div className="grid-2">
        <Panel title="Power Trend"><Line data={powerChart} /></Panel>
        <Panel title="Wind Trend"><Line data={windChart} /></Panel>
      </div>

      <div className="grid-3">
        <Panel title="Generator Health"><Bar data={rpmChart} /></Panel>
        <Panel title="Energy Distribution"><Pie data={energyPie} /></Panel>
        <Panel title="Environment">
          <p>🌡 {latest.temp} °C</p>
          <p>💧 {latest.humidity}%</p>

          <p style={{ marginTop: 8, fontSize: 14, color: "#475569" }}>
            Environmental conditions play a crucial role in wind energy generation.
            Temperature and humidity directly impact turbine efficiency, air density,
            and overall power output across wind plants.
          </p>
        </Panel>
      </div>
    </div>
  );
};

/* ================= SMALL COMPONENTS ================= */
const Kpi = ({ title, value }) => (
  <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
    <p>{title}</p>
    <h3>{value}</h3>
  </div>
);

const Panel = ({ title, children }) => (
  <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
    <h4>{title}</h4>
    {children}
  </div>
);

export default AdminDashboard;


// import React, { useMemo, useState } from "react";
// import { Navigate } from "react-router-dom";
// import { useAuth } from "../auth/AuthContext";
// import windSensorData from "../data/windSensorData";
// import {
//   Chart as ChartJS,
//   LineElement,
//   BarElement,
//   ArcElement,
//   CategoryScale,
//   LinearScale,
//   Tooltip,
//   Legend,
//   PointElement
// } from "chart.js";
// import { Line, Bar, Pie } from "react-chartjs-2";

// /* ================= REGISTER ================= */
// ChartJS.register(
//   LineElement,
//   BarElement,
//   ArcElement,
//   CategoryScale,
//   LinearScale,
//   Tooltip,
//   Legend,
//   PointElement
// );

// /* ================= HELPERS ================= */
// const safe = (v) => (typeof v === "number" && !isNaN(v) ? v : 0);
// const parseDate = (v) => {
//   const d = new Date(v);
//   return isNaN(d.getTime()) ? null : d;
// };

// /* ================= MAIN ================= */
// const AdminDashboard = () => {
//   const { user } = useAuth();
//   if (!user) return <Navigate to="/login" replace />;
//   if (user.role !== "admin") return <Navigate to="/client-dashboard" replace />;

//   /* ---------- NORMALIZE DATA ---------- */
//   const data = useMemo(() => {
//     return windSensorData
//       .map((r) => {
//         const d = parseDate(r["Date/Time"]);
//         if (!d) return null;

//         return {
//           state: r.State || r.state || "Unknown",
//           plant: r.Plant_Name || "Main Plant",
//           date: d.toISOString().slice(0, 10),
//           month: d.toISOString().slice(0, 7),
//           year: d.getFullYear(),
//           quarter: `Q${Math.floor(d.getMonth() / 3) + 1}-${d.getFullYear()}`,
//           wind: safe(r["Wind Speed (m/s)"]),
//           temp: safe(r.Ambient_Temperature_C),
//           humidity: safe(r.Humidity_Percent),
//           rpm: safe(r.Generator_Speed_RPM),
//           adminVolt: safe(r.admin_monthly_sending_volt),
//           theoretical: safe(r["Theoretical_Power_Curve (KWh)"])
//         };
//       })
//       .filter(Boolean);
//   }, []);

//   /* ---------- FILTER VALUES ---------- */
//   const states = ["All", ...new Set(data.map((d) => d.state))];
//   const plants = ["All", ...new Set(data.map((d) => d.plant))];
//   const dates = [...new Set(data.map((d) => d.date))].sort();

//   /* ---------- USER FILTER STATE ---------- */
//   const [stateFilter, setStateFilter] = useState("All");
//   const [plantFilter, setPlantFilter] = useState("All");
//   const [dateFilter, setDateFilter] = useState("");
//   const [lineMode, setLineMode] = useState("month"); // date | month | quarter | year

//   /* ---------- APPLY FILTERS (CRITICAL FIX) ---------- */
//   const filtered = useMemo(() => {
//     return data.filter((d) => {
//       if (stateFilter !== "All" && d.state !== stateFilter) return false;
//       if (plantFilter !== "All" && d.plant !== plantFilter) return false;

//       // ✅ APPLY DATE FILTER ONLY FOR DAILY MODE
//       if (lineMode === "date" && dateFilter && d.date !== dateFilter) return false;

//       return true;
//     });
//   }, [data, stateFilter, plantFilter, dateFilter, lineMode]);

//   /* ================= LINE CHART AGGREGATION ================= */
//   const groupKey = (d) =>
//     lineMode === "date"
//       ? d.date
//       : lineMode === "month"
//       ? d.month
//       : lineMode === "quarter"
//       ? d.quarter
//       : d.year;

//   const grouped = useMemo(() => {
//     const map = {};
//     filtered.forEach((d) => {
//       const k = groupKey(d);
//       if (!map[k]) map[k] = [];
//       map[k].push(d);
//     });
//     return map;
//   }, [filtered, lineMode]);

//   const labels = Object.keys(grouped).sort();

//   const tempLine = {
//     labels,
//     datasets: [
//       {
//         label: "Avg Ambient Temperature (°C)",
//         data: labels.map(
//           (k) =>
//             grouped[k].reduce((s, d) => s + d.temp, 0) /
//             grouped[k].length
//         ),
//         borderColor: "#ef4444",
//         tension: 0.4
//       }
//     ]
//   };

//   /* ================= BAR CHART ================= */
//   const ranges = { "0-5": [], "5-10": [], "10-15": [], "15+": [] };

//   filtered.forEach((d) => {
//     if (d.wind < 5) ranges["0-5"].push(d);
//     else if (d.wind < 10) ranges["5-10"].push(d);
//     else if (d.wind < 15) ranges["10-15"].push(d);
//     else ranges["15+"].push(d);
//   });

//   const humidityBar = {
//     labels: Object.keys(ranges),
//     datasets: [
//       {
//         label: "Avg Humidity (%)",
//         data: Object.values(ranges).map((arr) =>
//           arr.length
//             ? arr.reduce((s, d) => s + d.humidity, 0) / arr.length
//             : 0
//         ),
//         backgroundColor: "#38bdf8"
//       }
//     ]
//   };

//   /* ================= PIE CHARTS ================= */
//   const pieAdminVolt = {
//     labels: ["Admin Monthly Sending Volt"],
//     datasets: [
//       {
//         data: [filtered.reduce((s, d) => s + d.adminVolt, 0)],
//         backgroundColor: ["#22c55e"]
//       }
//     ]
//   };

//   const pieRPM = {
//     labels: ["Generator Speed RPM"],
//     datasets: [
//       {
//         data: [filtered.reduce((s, d) => s + d.rpm, 0)],
//         backgroundColor: ["#a855f7"]
//       }
//     ]
//   };

//   /* ================= KPI ================= */
//   const avg = (key) =>
//     (
//       filtered.reduce((s, d) => s + d[key], 0) / filtered.length || 0
//     ).toFixed(2);

//   return (
//     <div style={{ padding: 24 }}>
//       <h2>Wind Energy Admin Dashboard</h2>

//       {/* 🔝 FILTER BAR */}
//       <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
//         <input
//           type="date"
//           value={dateFilter}
//           onChange={(e) => setDateFilter(e.target.value)}
//         />

//         <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
//           {states.map((s) => (
//             <option key={s}>{s}</option>
//           ))}
//         </select>

//         <select value={plantFilter} onChange={(e) => setPlantFilter(e.target.value)}>
//           {plants.map((p) => (
//             <option key={p}>{p}</option>
//           ))}
//         </select>
//       </div>

//       {/* KPI */}
//       <div className="kpi-grid">
//         <Kpi title="Theoretical Power Curve" value={`${avg("theoretical")} kWh`} />
//         <Kpi title="Avg Temperature" value={`${avg("temp")} °C`} />
//         <Kpi title="Avg Humidity" value={`${avg("humidity")} %`} />
//         <Kpi title="Avg Wind Speed" value={`${avg("wind")} m/s`} />
//       </div>

//       <div className="grid-2">
//         <Panel title="Average Ambient Temperature">
//           <select value={lineMode} onChange={(e) => setLineMode(e.target.value)}>
//             <option value="date">Daily</option>
//             <option value="month">Monthly</option>
//             <option value="quarter">Quarterly</option>
//             <option value="year">Yearly</option>
//           </select>

//           <Line key={lineMode + dateFilter + stateFilter + plantFilter} data={tempLine} />
//         </Panel>

//         <Panel title="Wind Speed vs Humidity">
//           <Bar key={stateFilter + plantFilter + lineMode} data={humidityBar} />
//         </Panel>
//       </div>

//       <div className="grid-2">
//         <Panel title="Admin Monthly Sending Volt">
//           <Pie data={pieAdminVolt} />
//         </Panel>

//         <Panel title="Generator Speed RPM">
//           <Pie data={pieRPM} />
//         </Panel>
//       </div>
//     </div>
//   );
// };

// /* ================= UI ================= */
// const Kpi = ({ title, value }) => (
//   <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
//     <p>{title}</p>
//     <h3>{value}</h3>
//   </div>
// );

// const Panel = ({ title, children }) => (
//   <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
//     <h4>{title}</h4>
//     {children}
//   </div>
// );

// export default AdminDashboard;
