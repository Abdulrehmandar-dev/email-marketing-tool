import React from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import "./Layout.css";

const navItems = [
  { to: "/", label: "Dashboard", icon: "📊" },
  { to: "/contacts", label: "Contacts", icon: "👥" },
  { to: "/campaigns", label: "Campaigns", icon: "📨" },
];

export default function Layout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">✉</span>
          <span className="brand-name">MailFlow</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="logout-btn" onClick={logout}>
          🚪 Logout
        </button>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
