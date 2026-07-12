import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { getVehicleReport, exportVehicleReportCsv } from "../api/reports";

export default function Reports() {
  const [report, setReport] = useState([]);

  useEffect(() => {
    getVehicleReport().then((res) => setReport(res.data));
  }, []);

  async function handleExport() {
    const res = await exportVehicleReportCsv();
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "transitops_vehicle_report.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Reports & Analytics</h2>
          <p className="text-sm text-gray-500">Fuel efficiency, operational cost & ROI per vehicle</p>
        </div>
        <button onClick={handleExport} className="bg-brand text-white text-sm px-4 py-2 rounded-md hover:bg-brand-light">
          Export CSV
        </button>
      </div>

      <div className="glass-card rounded-[28px] p-6 mb-6 overflow-hidden animate-fadeIn" style={{ height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={report}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="regNumber" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Bar dataKey="operationalCost" fill="#16241f" name="Operational Cost" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card rounded-[28px] overflow-hidden animate-fadeIn">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-2">Vehicle</th>
              <th className="text-left px-4 py-2">Distance</th>
              <th className="text-left px-4 py-2">Fuel Efficiency</th>
              <th className="text-left px-4 py-2">Operational Cost</th>
              <th className="text-left px-4 py-2">Revenue</th>
              <th className="text-left px-4 py-2">ROI %</th>
            </tr>
          </thead>
          <tbody>
            {report.map((r) => (
              <tr key={r.vehicleId} className="border-t">
                <td className="px-4 py-2 font-medium">{r.regNumber} — {r.name}</td>
                <td className="px-4 py-2">{r.totalDistance} km</td>
                <td className="px-4 py-2">{r.fuelEfficiency} km/L</td>
                <td className="px-4 py-2">₹{r.operationalCost}</td>
                <td className="px-4 py-2">₹{r.totalRevenue}</td>
                <td className={`px-4 py-2 font-medium ${r.roiPercent >= 0 ? "text-emerald-600" : "text-red-600"}`}>{r.roiPercent}%</td>
              </tr>
            ))}
            {report.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No report data yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
