import React, { useMemo, useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import windSensorData from "../data/windSensorData";

import {
  Chart as ChartJS,
  ArcElement,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  PointElement
} from "chart.js";
import { Pie, Line, Bar } from "react-chartjs-2";

/* ================= REGISTER ================= */
ChartJS.register(
  ArcElement,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  PointElement
);

/* ================= HELPERS ================= */
const parseDate = (value) => {
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};

const num = (v) => (typeof v === "number" && !isNaN(v) ? v : 0);

const ClientDashboard = () => {
  /* ================= AUTH ================= */
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "client" && user.role !== "admin")
    return <Navigate to="/login" replace />;

  /* ================= NORMALIZE DATA ================= */
  const data = useMemo(() => {
    return windSensorData
      .map((row) => {
        const date = parseDate(row["Date/Time"]);
        if (!date) return null;

        return {
          date,
          sector: row.Sector || "Unknown",
          adminEnergy: num(row.admin_monthly_sending_KWh),
          usedEnergy: num(row.Monthly_Energy_Usage_kWh)
        };
      })
      .filter(Boolean);
  }, []);

  /* ================= DATE HANDLING ================= */
  const allDates = useMemo(
    () => [...new Set(data.map((d) => d.date))].sort(),
    [data]
  );

  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    if (!selectedDate && allDates.length) {
      setSelectedDate(allDates[allDates.length - 1]);
    }
  }, [allDates, selectedDate]);

  /* ================= FILTER BY DATE ================= */
  const filteredData = useMemo(
    () => data.filter((d) => d.date === selectedDate),
    [data, selectedDate]
  );

  /* ================= KPIs ================= */
  const adminTotal = useMemo(
    () => filteredData.reduce((s, d) => s + d.adminEnergy, 0),
    [filteredData]
  );

  const usedTotal = useMemo(
    () => filteredData.reduce((s, d) => s + d.usedEnergy, 0),
    [filteredData]
  );

  const sectorName = filteredData[0]?.sector || "N/A";

  /* ================= CHART DATA ================= */
  const labels = filteredData.map((d) => d.date);

  const comparisonLine = {
    labels,
    datasets: [
      {
        label: "Admin Energy (kWh)",
        data: filteredData.map((d) => d.adminEnergy),
        borderColor: "#38bdf8",
        tension: 0.4
      },
      {
        label: "Client Usage (kWh)",
        data: filteredData.map((d) => d.usedEnergy),
        borderColor: "#22c55e",
        tension: 0.4
      }
    ]
  };

  const barData = {
    labels,
    datasets: [
      {
        label: "Admin Energy",
        data: filteredData.map((d) => d.adminEnergy),
        backgroundColor: "#38bdf8"
      },
      {
        label: "Client Usage",
        data: filteredData.map((d) => d.usedEnergy),
        backgroundColor: "#22c55e"
      }
    ]
  };

  const energyPie = {
    labels: ["Admin Sent", "Client Used"],
    datasets: [
      {
        data: [adminTotal || 0.1, usedTotal || 0.1],
        backgroundColor: ["#38bdf8", "#22c55e"]
      }
    ]
  };

  /* ================= SECTOR COUNT PIE ================= */
  const sectorCounts = useMemo(() => {
    const map = {};
    data.forEach((d) => {
      map[d.sector] = (map[d.sector] || 0) + 1;
    });
    return map;
  }, [data]);

  const sectorCountPie = {
    labels: Object.keys(sectorCounts),
    datasets: [
      {
        data: Object.values(sectorCounts),
        backgroundColor: [
          "#38bdf8",
          "#22c55e",
          "#facc15",
          "#f97316",
          "#a855f7"
        ]
      }
    ]
  };

  /* ================= UI ================= */
  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Client Energy Dashboard</h2>

      <input
        type="date"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        style={styles.calendar}
      />

      {/* KPIs */}
      <div style={styles.kpiGrid}>
        <Kpi title="Admin Energy Sent" value={`${adminTotal.toFixed(2)} kWh`} />
        <Kpi title="Client Energy Used" value={`${usedTotal.toFixed(2)} kWh`} />
        <Kpi title="Sector" value={sectorName} />
      </div>

      {filteredData.length === 0 ? (
        <h3>No data available</h3>
      ) : (
        <div style={styles.grid}>
          <Panel title="Energy Comparison">
            <Line key={selectedDate} data={comparisonLine} />
          </Panel>

          <Panel title="Energy Usage">
            <Bar key={selectedDate + "-bar"} data={barData} />
          </Panel>

          <Panel title="Energy Distribution">
            <Pie key={selectedDate + "-energy"} data={energyPie} />
          </Panel>

          {/* ✅ NEW SECTOR COUNT PIE */}
          <Panel title="Sector-wise Distribution">
            <Pie data={sectorCountPie} />
          </Panel>
        </div>
      )}
    </div>
  );
};

/* ================= COMPONENTS ================= */
const Kpi = ({ title, value }) => (
  <div style={styles.kpiTile}>
    <p>{title}</p>
    <h3>{value}</h3>
  </div>
);

const Panel = ({ title, children }) => (
  <div style={styles.panel}>
    <h4>{title}</h4>
    {children}
  </div>
);

/* ================= STYLES ================= */
const styles = {
  container: {
    padding: 24,
    background: "#f8fafc",
    minHeight: "100vh"
  },
  heading: {
    fontSize: 26,
    marginBottom: 16
  },
  calendar: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
    border: "1px solid #cbd5e1"
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
    gap: 16,
    marginBottom: 30
  },
  kpiTile: {
    background: "#fff",
    padding: 16,
    borderRadius: 12,
    boxShadow: "0 6px 18px rgba(0,0,0,0.1)"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(420px,1fr))",
    gap: 20
  },
  panel: {
    background: "#fff",
    padding: 16,
    borderRadius: 14,
    boxShadow: "0 6px 18px rgba(0,0,0,0.1)"
  }
};

export default ClientDashboard;
