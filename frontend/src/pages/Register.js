import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../api";
import toast from "react-hot-toast";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await register(form);
      localStorage.setItem("token", res.data.token);
      toast.success("Account created!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="card" style={{ width: 380, padding: 40 }}>
        <div className="text-center mb-4">
          <div style={{ fontSize: 36, marginBottom: 8 }}>✉</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "var(--accent)" }}>Create Account</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14, marginTop: 4 }}>Get started with MailFlow</p>
        </div>
        <form onSubmit={handleSubmit}>
          {["name", "email", "password"].map((field) => (
            <div className="form-group" key={field}>
              <label className="form-label">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input
                name={field}
                className="form-input"
                type={field === "password" ? "password" : field === "email" ? "email" : "text"}
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                required
              />
            </div>
          ))}
          <button name="submit" className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", marginTop: 8, padding: 12 }}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
        <p className="text-center mt-3" style={{ fontSize: 14, color: "var(--text-muted)" }}>
          Already have an account? <Link to="/login" style={{ color: "var(--accent)" }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
