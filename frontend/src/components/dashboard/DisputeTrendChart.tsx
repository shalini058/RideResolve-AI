
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { disputeTrends } from "../../data/dashboardData";

export default function DisputeTrendChart() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

      <h2 className="text-lg font-semibold">
        Dispute Trends
      </h2>

      <p className="mb-6 text-sm text-gray-500">
        Received vs resolved disputes this week
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={disputeTrends}>

          <CartesianGrid strokeDasharray="3 3" vertical={false} />

          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />
          <Legend />

          <Line
            type="monotone"
            dataKey="received"
            name="Received"
            stroke="#111827"
            strokeWidth={3}
          />

          <Line
            type="monotone"
            dataKey="resolved"
            name="Resolved"
            stroke="#16a34a"
            strokeWidth={3}
          />

        </LineChart>
      </ResponsiveContainer>

    </div>
  );
}
