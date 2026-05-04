import { useState } from "react";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import { useAuth } from "./context/AuthContext";
import AddItem from "./pages/AddItem";
import AdminDashboard from "./pages/AdminDashboard";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Login from "./pages/Login";
import Reports from "./pages/Reports";
import SellItem from "./pages/SellItem";
import { franchisePages } from "./routes";
import "./App.css";

const FranchiseWorkspace = ({ user, token, onLogout }) => {
  const [activePage, setActivePage] = useState("dashboard");
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshData = () => {
    setRefreshKey((value) => value + 1);
  };

  const pageTitleMap = {
    dashboard: "Franchise Dashboard",
    collect: "Collection Entry",
    inventory: "Inventory and Testing",
    sell: "Resale Tracking",
    reports: "Franchise Reports",
  };

  const pageSubtitleMap = {
    dashboard: "Track how collected e-waste is moving through your local pipeline.",
    collect: "Add items collected from households, shops, factories, and kabadiwalas.",
    inventory: "Test every item, separate working stock, and hold non-working stock for recycling.",
    sell: "Record working items sold by your franchise and capture profit.",
    reports: "Review operational performance across collection, testing, and sales.",
  };

  return (
    <div className="app-shell">
      <Sidebar pages={franchisePages} activePage={activePage} onChange={setActivePage} franchise={user.franchise} />
      <div className="workspace">
        <Navbar title={pageTitleMap[activePage]} subtitle={pageSubtitleMap[activePage]} user={user} onLogout={onLogout} />

        {activePage === "dashboard" ? <Dashboard token={token} refreshKey={refreshKey} /> : null}
        {activePage === "collect" ? <AddItem token={token} onCreated={refreshData} /> : null}
        {activePage === "inventory" ? <Inventory token={token} refreshKey={refreshKey} onUpdated={refreshData} /> : null}
        {activePage === "sell" ? <SellItem token={token} refreshKey={refreshKey} onSold={refreshData} /> : null}
        {activePage === "reports" ? <Reports token={token} refreshKey={refreshKey} /> : null}
      </div>
    </div>
  );
};

const AdminWorkspace = ({ user, token, onLogout }) => {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="single-workspace">
      <Navbar
        title="Lohum Admin Dashboard"
        subtitle="Monitor the full e-waste collection network, assign franchises, and track downstream outcomes."
        user={user}
        onLogout={onLogout}
      />
      <AdminDashboard token={token} refreshKey={refreshKey} onRefresh={() => setRefreshKey((value) => value + 1)} />
    </div>
  );
};

function App() {
  const { hasAdmin, loading, login, logout, register, token, user } = useAuth();

  if (!user) {
    return <Login hasAdmin={hasAdmin} loading={loading} onLogin={login} onRegister={register} />;
  }

  return (
    <ProtectedRoute canAccess={Boolean(user && token)} fallback={<Login hasAdmin={hasAdmin} loading={loading} onLogin={login} onRegister={register} />}>
      {user.role === "admin" ? (
        <AdminWorkspace user={user} token={token} onLogout={logout} />
      ) : (
        <FranchiseWorkspace user={user} token={token} onLogout={logout} />
      )}
    </ProtectedRoute>
  );
}

export default App;
