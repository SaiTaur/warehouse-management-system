import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Dashboard } from "./api";

export default function OccupancyChart({ history }: { history: Dashboard["history"] }) {
  return <ResponsiveContainer width="100%" height={250}>
    <BarChart data={history}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="date" tickFormatter={(date: string) => date.slice(5)} />
      <YAxis allowDecimals={false} />
      <Tooltip /><Legend />
      <Bar dataKey="occupied" fill="#1c735d" />
      <Bar dataKey="free" fill="#9aaebb" />
    </BarChart>
  </ResponsiveContainer>;
}
