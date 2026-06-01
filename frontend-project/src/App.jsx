import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, NavLink, useNavigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Supplier from "./pages/Supplier.jsx";
import Shipment from "./pages/Shipment.jsx";
import Delivery from "./pages/Delivery.jsx";
import Reports from "./pages/Reports.jsx";

function Layout({ children, onLogout }) {
  const link = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? "bg-white text-indigo-700" : "text-white hover:bg-indigo-500"
    }`;
  return (
    <div className="min-h-screen">
      <nav className="bg-indigo-700 shadow">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-white font-bold text-lg">SCMS</h1>
          <div className="flex flex-wrap gap-2">
            <NavLink to="/supplier" className={link}>Supplier</NavLink>
            <NavLink to="/shipment" className={link}>Shipment</NavLink>
            <NavLink to="/delivery" className={link}>Delivery</NavLink>
            <NavLink to="/reports" className={link}>Reports</NavLink>
            <button
              onClick={onLogout}
              className="px-3 py-2 rounded-md text-sm font-medium bg-red-500 text-white hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto p-4">{children}</main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("scms_user") || "null")
  );
  const navigate = useNavigate();

  useEffect(() => {
    if (user) localStorage.setItem("scms_user", JSON.stringify(user));
    else localStorage.removeItem("scms_user");
  }, [user]);

  const handleLogout = () => {
    setUser(null);
    navigate("/login");
  };

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <Layout onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<Navigate to="/supplier" />} />
        <Route path="/supplier" element={<Supplier />} />
        <Route path="/shipment" element={<Shipment />} />
        <Route path="/delivery" element={<Delivery />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="*" element={<Navigate to="/supplier" />} />
      </Routes>
    </Layout>
  );
}
