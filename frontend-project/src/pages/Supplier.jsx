import React, { useState, useEffect } from "react";
import { api } from "../api";

const empty = { supplierCode: "", supplierName: "", telephone: "", address: "", email: "" };

export default function Supplier() {
  const [form, setForm] = useState(empty);
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const { data } = await api.get("/suppliers");
    setList(data);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/suppliers", form);
      setMsg("Supplier added successfully");
      setForm(empty);
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || "Error");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Supplier Form</h2>
      <form onSubmit={submit} className="bg-white p-6 rounded border grid gap-4">
        {Object.keys(empty).map((k) => (
          <input
            key={k}
            className="border p-2 rounded"
            placeholder={k}
            value={form[k]}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            required={k === "supplierCode" || k === "supplierName"}
          />
        ))}
        <button className="bg-slate-800 text-white py-2 rounded">
          Add Supplier
        </button>
        {msg && <p className="text-center text-green-600">{msg}</p>}
      </form>

      <div className="bg-white p-4 rounded-lg shadow overflow-x-auto">
        <h3 className="font-semibold mb-2">Registered Suppliers</h3>
        <table className="min-w-full text-sm">
          <thead className="bg-indigo-100">
            <tr>
              {["Code", "Name", "Phone", "Address", "Email"].map((h) => (
                <th key={h} className="px-3 py-2 text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.supplierCode} className="border-b">
                <td className="px-3 py-2">{s.supplierCode}</td>
                <td className="px-3 py-2">{s.supplierName}</td>
                <td className="px-3 py-2">{s.telephone}</td>
                <td className="px-3 py-2">{s.address}</td>
                <td className="px-3 py-2">{s.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
