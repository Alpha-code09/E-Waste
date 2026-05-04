import { useEffect, useState } from "react";
import { adminTabs } from "../routes";
import { createFranchise, fetchAdminSummary } from "../services/itemService";
import { formatCurrency } from "../utils/helpers";

const initialFranchiseForm = {
  name: "",
  code: "",
  location: "",
  contactName: "",
  contactPhone: "",
  managerName: "",
  managerEmail: "",
  managerPassword: "",
};

const AdminDashboard = ({ token, refreshKey, onRefresh }) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [summary, setSummary] = useState(null);
  const [form, setForm] = useState(initialFranchiseForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        const response = await fetchAdminSummary(token);
        setSummary(response);
      } catch (loadError) {
        setError(loadError.message);
      }
    };

    load();
  }, [refreshKey, token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await createFranchise(token, form);
      setForm(initialFranchiseForm);
      setMessage("Franchise and manager account created successfully.");
      onRefresh();
      setActiveTab("franchises");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  if (error && !summary) {
    return <div className="alert error">{error}</div>;
  }

  if (!summary) {
    return <div className="loading-panel">Loading Lohum admin overview...</div>;
  }

  return (
    <section className="page-stack">
      <div className="tab-strip">
        {adminTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={tab.id === activeTab ? "tab-button active" : "tab-button"}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {message ? <div className="alert success">{message}</div> : null}

      {activeTab === "overview" ? (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Franchises</span>
              <strong>{summary.totalFranchises}</strong>
            </div>
            <div className="stat-card">
              <span>Total Users</span>
              <strong>{summary.totalUsers}</strong>
            </div>
            <div className="stat-card">
              <span>Total Sales</span>
              <strong>{formatCurrency(summary.metrics.totalSalesValue)}</strong>
            </div>
            <div className="stat-card">
              <span>Total Profit</span>
              <strong>{formatCurrency(summary.metrics.profit)}</strong>
            </div>
          </div>

          <div className="content-grid two-column">
            <section className="panel">
              <div className="panel-heading">
                <h2>Franchise Performance</h2>
                <p>Operational summary across the Lohum collection network.</p>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Franchise</th>
                      <th>Location</th>
                      <th>Items</th>
                      <th>Inventory</th>
                      <th>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.franchises.map((franchise) => (
                      <tr key={franchise._id}>
                        <td>
                          <strong>{franchise.name}</strong>
                          <span>{franchise.code}</span>
                        </td>
                        <td>{franchise.location}</td>
                        <td>{franchise.metrics.totalItems}</td>
                        <td>{franchise.metrics.inventoryItems}</td>
                        <td>{formatCurrency(franchise.metrics.profit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel accent-panel">
              <div className="panel-heading">
                <h2>Recent Sales</h2>
                <p>Most recent working items converted into resale revenue.</p>
              </div>
              <div className="activity-list">
                {summary.recentSales.length ? (
                  summary.recentSales.map((item) => (
                    <div className="activity-row" key={item._id}>
                      <strong>{item.itemName}</strong>
                      <span>{item.franchiseId?.name}</span>
                      <span>{formatCurrency(item.sale?.sellingPrice)}</span>
                    </div>
                  ))
                ) : (
                  <p>No recent sales yet.</p>
                )}
              </div>
            </section>
          </div>
        </>
      ) : null}

      {activeTab === "franchises" ? (
        <div className="content-grid two-column">
          <section className="panel">
            <div className="panel-heading">
              <h2>Create Franchise</h2>
              <p>Assign a franchise and instantly create its manager login.</p>
            </div>
            <form className="form-grid" onSubmit={handleSubmit}>
              <label>
                Franchise name
                <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
              </label>
              <label>
                Franchise code
                <input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} placeholder="Optional" />
              </label>
              <label>
                Location
                <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} required />
              </label>
              <label>
                Contact name
                <input
                  value={form.contactName}
                  onChange={(event) => setForm({ ...form, contactName: event.target.value })}
                  required
                />
              </label>
              <label>
                Contact phone
                <input
                  value={form.contactPhone}
                  onChange={(event) => setForm({ ...form, contactPhone: event.target.value })}
                  required
                />
              </label>
              <label>
                Manager name
                <input
                  value={form.managerName}
                  onChange={(event) => setForm({ ...form, managerName: event.target.value })}
                  required
                />
              </label>
              <label>
                Manager email
                <input
                  type="email"
                  value={form.managerEmail}
                  onChange={(event) => setForm({ ...form, managerEmail: event.target.value })}
                  required
                />
              </label>
              <label>
                Manager password
                <input
                  type="password"
                  value={form.managerPassword}
                  onChange={(event) => setForm({ ...form, managerPassword: event.target.value })}
                  required
                />
              </label>
              <div className="full-span form-actions">
                <button className="primary-button" type="submit" disabled={saving}>
                  {saving ? "Creating..." : "Create Franchise"}
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h2>Active Franchise Network</h2>
              <p>Overview of locations and their current operating volume.</p>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Location</th>
                    <th>Contact</th>
                    <th>Items</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.franchises.map((franchise) => (
                    <tr key={franchise._id}>
                      <td>
                        <strong>{franchise.name}</strong>
                        <span>{franchise.code}</span>
                      </td>
                      <td>{franchise.location}</td>
                      <td>
                        {franchise.contactName}
                        <span>{franchise.contactPhone}</span>
                      </td>
                      <td>{franchise.metrics.totalItems}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === "users" ? (
        <section className="panel">
          <div className="panel-heading">
            <h2>User Directory</h2>
            <p>Every platform user and their assigned franchise context.</p>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Franchise</th>
                </tr>
              </thead>
              <tbody>
                {summary.users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.franchiseId?.name || "Lohum"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </section>
  );
};

export default AdminDashboard;
