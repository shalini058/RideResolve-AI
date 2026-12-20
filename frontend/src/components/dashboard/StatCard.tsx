
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className={`rounded-lg p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <h2 className="mt-3 text-3xl font-bold">
        {value}
      </h2>

      <p className="mt-2 text-xs text-gray-500">
        {description}
      </p>

    </div>
  );
}
