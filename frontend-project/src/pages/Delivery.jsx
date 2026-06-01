import React, { useState, useEffect } from "react";
import { api } from "../api";

const empty = { deliveryCode: "", deliveryDate: "", quantityDelivered: "", deliveryStatus: "Pending", shipmentNumber: "" };

export default function Delivery() {
  const [form, setForm] = useState(empty);
  const [list, setList] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const [{ data: d }, { data: s }] = await Promise.all([
      api.get("/deliveries"),
      api.get("/shipments"),
    ]);
    setList(d);
    setShipments(s);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/deliveries/${editing}`, form);
        setMsg("Delivery updated");
      } else {
        await api.post("/deliveries", form);
        setMsg("Delivery inserted");
      }
      setForm(empty);
      setEditing(null);
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || "Error");
    }
  };

  const edit = (d) => {
    setEditing(d.deliveryCode);
    setForm({
      deliveryCode: d.deliveryCode,
      deliveryDate: d.deliveryDate?.slice(0, 10) || "",
      quantityDelivered: d.quantityDelivered,
      deliveryStatus: d.deliveryStatus,
      shipmentNumber: d.shipmentNumber,
    });
  };

  const remove = async (id) => {
    if (!confirm("Delete delivery " + id + "?")) return;
    await api.delete(`/deliveries/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-indigo-700">Delivery Form</h2>
      <form onSubmit={submit} className="bg-white p-6 rounded-lg shadow grid md:grid-cols-2 gap-4">
        <input className="border p-2 rounded" placeholder="Delivery Code" value={form.deliveryCode}
          onChange={(e) => setForm({ ...form, deliveryCode: e.target.value })} required disabled={!!editing} />
        <input type="date" className="border p-2 rounded" value={form.deliveryDate}
          onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} required />
        <input type="number" min="1" className="border p-2 rounded" placeholder="Quantity Delivered"
          value={form.quantityDelivered}
          onChange={(e) => setForm({ ...form, quantityDelivered: e.target.value })} required />
        <select className="border p-2 rounded" value={form.deliveryStatus}
          onChange={(e) => setForm({ ...form, deliveryStatus: e.target.value })}>
          {["Pending", "Delivered", "Returned", "Failed"].map((o) => <option key={o}>{o}</option>)}
        </select>
        <select className="border p-2 rounded md:col-span-2" value={form.shipmentNumber}
          onChange={(e) => setForm({ ...form, shipmentNumber: e.target.value })} required>
          <option value="">-- Select Shipment --</option>
          {shipments.map((s) => (
            <option key={s.shipmentNumber} value={s.shipmentNumber}>
              {s.shipmentNumber} → {s.destination}
            </option>
          ))}
        </select>
        <button className="md:col-span-2 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">
          {editing ? "Update Delivery" : "Insert Delivery"}
        </button>
        {msg && <p className="md:col-span-2 text-center text-green-600">{msg}</p>}
      </form>

      <div className="bg-white p-4 rounded-lg shadow overflow-x-auto">
        <h3 className="font-semibold mb-2">Deliveries</h3>
        <table className="min-w-full text-sm">
          <thead className="bg-indigo-100">
            <tr>
              {["Code", "Date", "Quantity", "Status", "Shipment", "Actions"].map((h) => (
                <th key={h} className="px-3 py-2 text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.deliveryCode} className="border-b">
                <td className="px-3 py-2">{d.deliveryCode}</td>
                <td className="px-3 py-2">{d.deliveryDate?.slice(0, 10)}</td>
                <td className="px-3 py-2">{d.quantityDelivered}</td>
                <td className="px-3 py-2">{d.deliveryStatus}</td>
                <td className="px-3 py-2">{d.shipmentNumber}</td>
                <td className="px-3 py-2 space-x-2">
                  <button onClick={() => edit(d)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => remove(d.deliveryCode)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
