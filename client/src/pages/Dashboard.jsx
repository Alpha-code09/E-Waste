import { useEffect, useState } from "react";
import ItemCard from "../components/ItemCard";
import { fetchDashboard } from "../services/itemService";
import { formatCurrency } from "../utils/helpers";

const Dashboard = ({ token, refreshKey }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        const response = await fetchDashboard(token);
        setData(response);
      } catch (loadError) {
        setError(loadError.message);
      }
    };

    load();
  }, [refreshKey, token]);

  if (error) {
    return <div className="alert error">{error}</div>;
  }

  if (!data) {
    return <div className="loading-panel">Loading dashboard...</div>;
  }

  const { metrics, recentItems } = data;

  return (
    <section className="page-stack">
      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Items</span>
          <strong>{metrics.totalItems}</strong>
        </div>
        <div className="stat-card">
          <span>Pending Testing</span>
          <strong>{metrics.pendingTesting}</strong>
        </div>
        <div className="stat-card">
          <span>Inventory</span>
          <strong>{metrics.inventoryItems}</strong>
        </div>
        <div className="stat-card">
          <span>Profit</span>
          <strong>{formatCurrency(metrics.profit)}</strong>
        </div>
      </div>

      <div className="content-grid two-column">
        <section className="panel">
          <div className="panel-heading">
            <h2>Operational Snapshot</h2>
            <p>Live view of collection, testing, and resale for your franchise.</p>
          </div>
          <div className="snapshot-grid">
            <div>
              <span>Total Weight</span>
              <strong>{metrics.totalWeightKg} kg</strong>
            </div>
            <div>
              <span>Working Items</span>
              <strong>{metrics.workingItems}</strong>
            </div>
            <div>
              <span>Non-working Items</span>
              <strong>{metrics.nonWorkingItems}</strong>
            </div>
            <div>
              <span>Sales Value</span>
              <strong>{formatCurrency(metrics.totalSalesValue)}</strong>
            </div>
          </div>
        </section>

        <section className="panel accent-panel">
          <div className="panel-heading">
            <h2>Process Flow</h2>
            <p>Keep every item moving through the Lohum lifecycle.</p>
          </div>
          <ol className="flow-list">
            <li>Collect e-waste from household, shop, factory, or kabadiwala.</li>
            <li>Log weight, price, source, and item details in the collection form.</li>
            <li>Test each item and label it working or non-working.</li>
            <li>Sell only working stock and keep non-working stock for recycling.</li>
          </ol>
        </section>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <h2>Recent Collections</h2>
          <p>The latest entries added by your franchise team.</p>
        </div>
        <div className="card-grid">
          {recentItems.length ? recentItems.map((item) => <ItemCard key={item._id} item={item} />) : <p>No items yet.</p>}
        </div>
      </section>
    </section>
  );
};

export default Dashboard;
