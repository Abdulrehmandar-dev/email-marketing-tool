import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCampaignAnalytics, getCampaign } from "../api";
import { Doughnut, Bar } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Analytics() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [campaign, setCampaign] = useState(null);

  useEffect(() => {
    getCampaign(id).then((r) => setCampaign(r.data)).catch(() => {});
    getCampaignAnalytics(id).then((r) => setAnalytics(r.data)).catch(() => {});
  }, [id]);

  if (!analytics) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
        <p>No analytics data available for this campaign yet.</p>
        <button className="btn btn-outline" style={{ marginTop: 16 }} onClick={() => navigate("/campaigns")}>← Back</button>
      </div>
    );
  }

  const doughnutData = {
    labels: ["Opened", "Not Opened"],
    datasets: [{ data: [analytics.open_count, analytics.total_sent - analytics.open_count], backgroundColor: ["#4f8ef7", "#2a3147"] }],
  };

  const barData = {
    labels: ["Total Sent", "Opened", "Clicked", "Bounced", "Unsubscribed"],
    datasets: [{
      label: "Count",
      data: [analytics.total_sent, analytics.open_count, analytics.click_count, analytics.bounce_count, analytics.unsubscribe_count],
      backgroundColor: ["#4f8ef7", "#22c55e", "#7c5cbf", "#ef4444", "#f59e0b"],
      borderRadius: 6,
    }],
  };

  const stats = [
    { label: "Total Sent", value: analytics.total_sent, icon: "✉️" },
    { label: "Opens", value: analytics.open_count, icon: "📬" },
    { label: "Open Rate", value: `${analytics.open_rate}%`, icon: "📊" },
    { label: "Clicks", value: analytics.click_count, icon: "🖱️" },
    { label: "Click Rate", value: `${analytics.click_rate}%`, icon: "🎯" },
    { label: "Bounces", value: analytics.bounce_count, icon: "↩️" },
  ];

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline" style={{ marginBottom: 12, fontSize: 13 }} onClick={() => navigate("/campaigns")}>← Campaigns</button>
        <h1 className="page-title">Campaign Analytics</h1>
        {campaign && <p className="page-subtitle">{campaign.title} — {campaign.subject}</p>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        {stats.map((s) => (
          <div key={s.label} className="card" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 26, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--accent)" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Open Rate Distribution</h3>
          <Doughnut data={doughnutData} options={{ plugins: { legend: { labels: { color: "#e8ecf4" } } } }} />
        </div>
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Campaign Overview</h3>
          <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: "#7a8499" } }, y: { ticks: { color: "#7a8499" } } } }} />
        </div>
      </div>
    </div>
  );
}
