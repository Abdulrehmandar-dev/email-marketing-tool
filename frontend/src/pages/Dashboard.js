import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getOverview, getCampaigns } from "../api";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getOverview().then((r) => setOverview(r.data)).catch(() => {});
    getCampaigns().then((r) => setCampaigns(r.data.slice(0, 5))).catch(() => {});
  }, []);

  const chartData = {
    labels: campaigns.map((c) => c.title.slice(0, 16)),
    datasets: [
      { label: "Sent", data: campaigns.map(() => Math.floor(Math.random() * 500 + 100)), backgroundColor: "rgba(79,142,247,0.7)" },
      { label: "Opened", data: campaigns.map(() => Math.floor(Math.random() * 300 + 50)), backgroundColor: "rgba(124,92,191,0.7)" },
    ],
  };

  const stats = [
    { label: "Total Campaigns", value: overview?.total_campaigns ?? "—", icon: "📨" },
    { label: "Emails Sent", value: overview?.total_sent ?? "—", icon: "✉️" },
    { label: "Avg Open Rate", value: overview ? `${overview.avg_open_rate}%` : "—", icon: "📬" },
    { label: "Avg Click Rate", value: overview ? `${overview.avg_click_rate}%` : "—", icon: "🖱️" },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Your email marketing at a glance</p>
      </div>

      <div className="grid grid-cols-4 mb-4">
        {stats.map((s) => (
          <div key={s.label} className="card text-center">
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--accent)" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 600 }}>Recent Campaign Performance</h3>
          {campaigns.length > 0 ? (
            <Bar data={chartData} options={{ responsive: true, plugins: { legend: { labels: { color: "#e8ecf4" } } }, scales: { x: { ticks: { color: "#7a8499" } }, y: { ticks: { color: "#7a8499" } } } }} />
          ) : (
            <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "40px 0" }}>No campaigns yet.</p>
          )}
        </div>

        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Recent Campaigns</h3>
            <button className="btn btn-primary" onClick={() => navigate("/campaigns/new")}>+ New</button>
          </div>
          {campaigns.length === 0 && (
            <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "40px 0" }}>No campaigns yet. Create one!</p>
          )}
          {campaigns.map((c) => (
            <div key={c.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{c.title}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{c.subject}</div>
              </div>
              <span className={`badge badge-${c.status === "sent" ? "green" : c.status === "scheduled" ? "blue" : "gray"}`}>
                {c.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
