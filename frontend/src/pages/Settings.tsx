
export default function Settings() {

  const configurations = [
    {
      name: "Application",
      value: "RideResolve AI",
    },
    {
      name: "Environment",
      value: "Development",
    },
    {
      name: "User Role",
      value: "Support Admin (Demo)",
    },
    {
      name: "Data Storage",
      value: "LocalStorage",
    },
    {
      name: "Backend",
      value: "FastAPI — Pending Integration",
    },
    {
      name: "Database",
      value: "PostgreSQL — Pending Integration",
    },
    {
      name: "AI Engine",
      value: "Rule-based Simulation",
    },
    {
      name: "Refund Processing",
      value: "Simulation Only",
    },
  ];

  return (
    <div className="space-y-6">

      <div>

        <h1 className="text-3xl font-bold">
          Settings
        </h1>

        <p className="mt-1 text-gray-500">
          Application environment and configuration.
        </p>

      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6">

        <h2 className="mb-5 text-lg font-semibold">
          System Configuration
        </h2>

        {configurations.map((config) => (

          <div
            key={config.name}
            className="flex justify-between gap-4 border-b border-gray-100 py-4"
          >

            <span className="text-sm text-gray-500">
              {config.name}
            </span>

            <span className="text-sm font-medium">
              {config.value}
            </span>

          </div>

        ))}

      </section>

    </div>
  );
}
