import React, { useState, useEffect } from "react";
import { api } from "../api";

const empty = { shipmentNumber: "", shipmentDate: "", shipmentStatus: "Pending", destination: "", supplierCode: "" };

export default function Shipment() {
  const [form, setForm] = useState(empty);
  const [list, setList] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const [{ data: s }, { data: sup }] = await Promise.all([
      api.get("/shipments"),
      api.get("/suppliers"),
    ]);
    setList(s);
    setSuppliers(sup);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/shipments/${editing}`, form);
        setMsg("Shipment updated");
      } else {
        await api.post("/shipments", form);
        setMsg("Shipment inserted");
      }
      setForm(empty);
      setEditing(null);
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || "Error");
    }
  };

  const edit = (s) => {
    setEditing(s.shipmentNumber);
    setForm({
      shipmentNumber: s.shipmentNumber,
      shipmentDate: s.shipmentDate?.slice(0, 10) || "",
      shipmentStatus: s.shipmentStatus,
      destination: s.destination,
      supplierCode: s.supplierCode,
    });
  };

  const remove = async (id) => {
    if (!confirm("Delete shipment " + id + "?")) return;
    await api.delete(`/shipments/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-indigo-700">Shipment Form</h2>
      <form onSubmit={submit} className="bg-white p-6 rounded-lg shadow grid md:grid-cols-2 gap-4">
        <input className="border p-2 rounded" placeholder="Shipment Number" value={form.shipmentNumber}
          onChange={(e) => setForm({ ...form, shipmentNumber: e.target.value })}
          required disabled={!!editing} />
        <input type="date" className="border p-2 rounded" value={form.shipmentDate}
          onChange={(e) => setForm({ ...form, shipmentDate: e.target.value })} required />
        <select className="border p-2 rounded" value={form.shipmentStatus}
          onChange={(e) => setForm({ ...form, shipmentStatus: e.target.value })}>
          {["Pending", "In Transit", "Delivered", "Cancelled"].map((o) => <option key={o}>{o}</option>)}
        </select>
        <input className="border p-2 rounded" placeholder="Destination" value={form.destination}
          onChange={(e) => setForm({ ...form, destination: e.target.value })} required />
        <select className="border p-2 rounded md:col-span-2" value={form.supplierCode}
          onChange={(e) => setForm({ ...form, supplierCode: e.target.value })} required>
          <option value="">-- Select Supplier --</option>
          {suppliers.map((s) => (
            <option key={s.supplierCode} value={s.supplierCode}>
              {s.supplierCode} - {s.supplierName}
            </option>
          ))}
        </select>
        <button className="md:col-span-2 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">
          {editing ? "Update Shipment" : "Insert Shipment"}
        </button>
        {msg && <p className="md:col-span-2 text-center text-green-600">{msg}</p>}
      </form>

      <div className="bg-white p-4 rounded-lg shadow overflow-x-auto">
        <h3 className="font-semibold mb-2">Shipments</h3>
        <table className="min-w-full text-sm">
          <thead className="bg-indigo-100">
            <tr>
              {["Number", "Date", "Status", "Destination", "Supplier", "Actions"].map((h) => (
                <th key={h} className="px-3 py-2 text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.shipmentNumber} className="border-b">
                <td className="px-3 py-2">{s.shipmentNumber}</td>
                <td className="px-3 py-2">{s.shipmentDate?.slice(0, 10)}</td>
                <td className="px-3 py-2">{s.shipmentStatus}</td>
                <td className="px-3 py-2">{s.destination}</td>
                <td className="px-3 py-2">{s.supplierName} ({s.supplierCode})</td>
                <td className="px-3 py-2 space-x-2">
                  <button onClick={() => edit(s)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => remove(s.shipmentNumber)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
