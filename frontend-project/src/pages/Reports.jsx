import React, { useState, useEffect } from "react";
import { api } from "../api";

export default function Reports() {
  const [period, setPeriod] = useState("daily");
  const [data, setData] = useState({ suppliers: [], shipments: [], deliveries: [] });

  const load = async (p) => {
    const { data } = await api.get(`/reports/${p}`);
    setData(data);
  };
  useEffect(() => { load(period); }, [period]);

  const Section = ({ title, rows, cols }) => (
    <div className="bg-white p-4 rounded-lg shadow overflow-x-auto">
      <h3 className="font-semibold mb-2">{title} ({rows.length})</h3>
      <table className="min-w-full text-sm">
        <thead className="bg-indigo-100">
          <tr>{cols.map((c) => <th key={c} className="px-3 py-2 text-left">{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b">
              {cols.map((c) => (
                <td key={c} className="px-3 py-2">
                  {String(r[c] ?? "").slice(0, 30)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-indigo-700">Reports</h2>
        <div className="flex gap-2">
          {["daily", "weekly", "monthly"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded ${
                period === p ? "bg-indigo-600 text-white" : "bg-white border"
              }`}
            >
              {p[0].toUpperCase() + p.slice(1)}
            </button>
          ))}
          <button onClick={() => window.print()} className="px-4 py-2 rounded bg-green-600 text-white">
            Print
          </button>
        </div>
      </div>

      <Section title="Suppliers" rows={data.suppliers}
        cols={["supplierCode", "supplierName", "telephone", "address", "email"]} />
      <Section title={`Shipments (${period})`} rows={data.shipments}
        cols={["shipmentNumber", "shipmentDate", "shipmentStatus", "destination", "supplierName"]} />
      <Section title={`Deliveries (${period})`} rows={data.deliveries}
        cols={["deliveryCode", "deliveryDate", "quantityDelivered", "deliveryStatus", "shipmentNumber"]} />
    </div>
  );
}
