import React, { useEffect, useState, useRef } from "react";
import { getContacts, createContact, deleteContact, importContacts } from "../api";
import toast from "react-hot-toast";

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", group: "General" });
  const [search, setSearch] = useState("");
  const fileRef = useRef();

  const load = () => getContacts().then((r) => setContacts(r.data)).catch(() => {});

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createContact(form);
      toast.success("Contact added!");
      setShowModal(false);
      setForm({ name: "", email: "", phone: "", group: "General" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || "Error adding contact");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this contact?")) return;
    await deleteContact(id);
    toast.success("Deleted");
    load();
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const res = await importContacts(file);
      toast.success(`Imported ${res.data.imported}, skipped ${res.data.skipped}`);
      load();
    } catch { toast.error("Import failed"); }
  };

  const filtered = contacts.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title">Contacts</h1>
          <p className="page-subtitle">{contacts.length} total contacts</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-outline" onClick={() => fileRef.current.click()}>📁 Import CSV</button>
          <input type="file" accept=".csv" ref={fileRef} style={{ display: "none" }} onChange={handleImport} />
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Contact</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <input className="form-input" placeholder="Search contacts..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 340 }} />
      </div>

      <div className="card">
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)", color: "var(--text-muted)" }}>
              {["Name", "Email", "Phone", "Group", "Status", ""].map((h) => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "12px 14px", fontWeight: 600 }}>{c.name}</td>
                <td style={{ padding: "12px 14px", color: "var(--text-muted)" }}>{c.email}</td>
                <td style={{ padding: "12px 14px", color: "var(--text-muted)" }}>{c.phone || "—"}</td>
                <td style={{ padding: "12px 14px" }}><span className="badge badge-blue">{c.group}</span></td>
                <td style={{ padding: "12px 14px" }}>
                  <span className={`badge ${c.status === "subscribed" ? "badge-green" : "badge-red"}`}>{c.status}</span>
                </td>
                <td style={{ padding: "12px 14px" }}>
                  <button className="btn btn-danger" style={{ padding: "4px 12px", fontSize: 12 }} onClick={() => handleDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>No contacts found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div className="card" style={{ width: 420, padding: 32 }}>
            <h2 style={{ marginBottom: 24, fontSize: 18 }}>Add Contact</h2>
            <form onSubmit={handleCreate}>
              {[["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["group", "Group"]].map(([k, l]) => (
                <div className="form-group" key={k}>
                  <label className="form-label">{l}</label>
                  <input className="form-input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required={k !== "phone"} />
                </div>
              ))}
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button className="btn btn-primary" type="submit">Save</button>
                <button className="btn btn-outline" type="button" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
