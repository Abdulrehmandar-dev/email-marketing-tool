import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createCampaign, updateCampaign, getCampaign, getGroups, scheduleCampaign } from "../api";
import toast from "react-hot-toast";

const TEMPLATES = [
  { id: "newsletter", label: "📰 Newsletter", content: "<h2>Monthly Newsletter</h2><p>Hi {{name}},</p><p>Here are this month's updates...</p>" },
  { id: "promo", label: "🎉 Promotion", content: "<h2>Special Offer Just for You!</h2><p>Hi {{name}},</p><p>Don't miss our exclusive deal...</p>" },
  { id: "welcome", label: "👋 Welcome", content: "<h2>Welcome to our community!</h2><p>Hi {{name}},</p><p>We're thrilled to have you on board...</p>" },
  { id: "blank", label: "📄 Blank", content: "" },
];

export default function CampaignEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({ title: "", subject: "", content: "", target_group: "All" });
  const [groups, setGroups] = useState(["All"]);
  const [scheduleDate, setScheduleDate] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getGroups().then((r) => setGroups(["All", ...r.data])).catch(() => {});
    if (isEdit) getCampaign(id).then((r) => setForm(r.data)).catch(() => {});
  }, [id, isEdit]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await updateCampaign(id, form);
        toast.success("Campaign updated!");
      } else {
        const res = await createCampaign(form);
        if (scheduleDate) {
          await scheduleCampaign(res.data.id, { scheduled_at: new Date(scheduleDate).toISOString() });
          toast.success("Campaign saved & scheduled!");
        } else {
          toast.success("Campaign saved as draft!");
        }
      }
      navigate("/campaigns");
    } catch (err) {
      toast.error(err.response?.data?.error || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{isEdit ? "Edit Campaign" : "New Campaign"}</h1>
        <p className="page-subtitle">Craft your message and reach your audience</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
        <form onSubmit={handleSave}>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Campaign Details</h3>
            <div className="form-group">
              <label className="form-label">Campaign Title</label>
              <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email Subject Line</label>
              <input className="form-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Target Group</label>
              <select className="form-input" value={form.target_group} onChange={(e) => setForm({ ...form, target_group: e.target.value })}>
                {groups.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Email Content</h3>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 12 }}>
              Use <code style={{ background: "var(--bg)", padding: "2px 6px", borderRadius: 4 }}>{"{{name}}"}</code> and <code style={{ background: "var(--bg)", padding: "2px 6px", borderRadius: 4 }}>{"{{email}}"}</code> for personalization.
            </p>
            <textarea
              className="form-input"
              style={{ minHeight: 260, resize: "vertical", fontFamily: "monospace", fontSize: 13 }}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>⏰ Schedule (Optional)</h3>
            <div className="form-group">
              <label className="form-label">Send At</label>
              <input className="form-input" type="datetime-local" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? "Saving..." : "Save Campaign"}</button>
            <button className="btn btn-outline" type="button" onClick={() => navigate("/campaigns")}>Cancel</button>
          </div>
        </form>

        <div>
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📝 Templates</h3>
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                className="btn btn-outline"
                style={{ width: "100%", textAlign: "left", marginBottom: 8, padding: "10px 14px" }}
                onClick={() => setForm({ ...form, content: t.content })}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>💡 Tips</h3>
            <ul style={{ fontSize: 13, color: "var(--text-muted)", paddingLeft: 18, lineHeight: 1.8 }}>
              <li>Keep subject lines under 60 chars</li>
              <li>Personalize with {"{{name}}"}</li>
              <li>Include a clear call-to-action</li>
              <li>Test before sending to all</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
