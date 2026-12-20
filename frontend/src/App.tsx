
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";

import Dashboard from "./pages/Dashboard";
import Disputes from "./pages/Disputes";
import CreateDispute from "./pages/CreateDispute";
import DisputeDetails from "./pages/DisputeDetails";
import RideHistory from "./pages/RideHistory";
import Refunds from "./pages/Refunds";
import AIInsights from "./pages/AIInsights";
import Analytics from "./pages/Analytics";
import AuditLogs from "./pages/AuditLogs";
import Settings from "./pages/Settings";

function App() {
  return (
    <BrowserRouter>

      <div className="min-h-screen bg-gray-50">

        <Sidebar />

        <div className="ml-64">

          <Navbar />

          <main className="p-8">

            <Routes>

              <Route
                path="/"
                element={<Dashboard />}
              />

              <Route
                path="/disputes"
                element={<Disputes />}
              />

              <Route
                path="/disputes/new"
                element={<CreateDispute />}
              />

              <Route
                path="/disputes/:id"
                element={<DisputeDetails />}
              />

              <Route
                path="/rides"
                element={<RideHistory />}
              />

              <Route
                path="/refunds"
                element={<Refunds />}
              />

              <Route
                path="/ai-insights"
                element={<AIInsights />}
              />

              <Route
                path="/analytics"
                element={<Analytics />}
              />

              <Route
                path="/audit-logs"
                element={<AuditLogs />}
              />

              <Route
                path="/settings"
                element={<Settings />}
              />

              <Route
                path="*"
                element={
                  <div className="rounded-xl bg-white p-12 text-center">
                    <h1 className="text-3xl font-bold">
                      404 — Page Not Found
                    </h1>
                  </div>
                }
              />

            </Routes>

          </main>

        </div>

      </div>

    </BrowserRouter>
  );
}

export default App;
