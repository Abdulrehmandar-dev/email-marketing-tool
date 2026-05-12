import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCampaigns, deleteCampaign, sendCampaign } from "../api";
import toast from "react-hot-toast";

const statusColors = { draft: "badge-gray", scheduled: "badge-blue", sent: "badge-green", failed: "badge-red", sending: "badge-blue" };

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const navigate = useNavigate();

  const load = () => getCampaigns().then((r) => setCampaigns(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleSend = async (id) => {
    if (!window.confirm("Send this campaign now?")) return;
    try {
      await sendCampaign(id);
      toast.success("Campaign is being sent!");
      load();
    } catch (err) { toast.error(err.response?.data?.error || "Send failed"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete campaign?")) return;
    await deleteCampaign(id);
    toast.success("Deleted");
    load();
  };

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title">Campaigns</h1>
          <p className="page-subtitle">{campaigns.length} campaigns total</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/campaigns/new")}>+ New Campaign</button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {campaigns.length === 0 && (
          <div className="card" style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📨</div>
            <p>No campaigns yet. Create your first one!</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/campaigns/new")}>Create Campaign</button>
          </div>
        )}
        {campaigns.map((c) => (
          <div key={c.id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{c.title}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{c.subject}</div>
              <div style={{ marginTop: 8, display: "flex", gap: 10, alignItems: "center" }}>
                <span className={`badge ${statusColors[c.status] || "badge-gray"}`}>{c.status}</span>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Group: {c.target_group}</span>
                {c.scheduled_at && <span style={{ fontSize: 12, color: "var(--text-muted)" }}>📅 {new Date(c.scheduled_at).toLocaleString()}</span>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {c.status === "draft" && (
                <>
                  <button className="btn btn-outline" style={{ fontSize: 13 }} onClick={() => navigate(`/campaigns/${c.id}/edit`)}>Edit</button>
                  <button className="btn btn-primary" style={{ fontSize: 13 }} onClick={() => handleSend(c.id)}>Send Now</button>
                </>
              )}
              {c.status === "sent" && (
                <button className="btn btn-outline" style={{ fontSize: 13 }} onClick={() => navigate(`/analytics/${c.id}`)}>📊 Analytics</button>
              )}
              <button className="btn btn-danger" style={{ fontSize: 13 }} onClick={() => handleDelete(c.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
