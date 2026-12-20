
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import {
  disputeCategories,
  categoryColors,
} from "../../data/dashboardData";

export default function DisputeCategoryChart() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

      <h2 className="text-lg font-semibold">
        Dispute Categories
      </h2>

      <p className="mb-6 text-sm text-gray-500">
        Distribution by complaint type
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>

          <Pie
            data={disputeCategories}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={3}
          >
            {disputeCategories.map((category, index) => (
              <Cell
                key={category.name}
                fill={categoryColors[index % categoryColors.length]}
              />
            ))}
          </Pie>

          <Tooltip />
          <Legend />

        </PieChart>
      </ResponsiveContainer>

    </div>
  );
}
