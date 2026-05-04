import { useEffect, useState } from "react";
import { fetchDashboard, fetchItems } from "../services/itemService";
import { formatCurrency, formatDate, titleCase } from "../utils/helpers";

const Reports = ({ token, refreshKey }) => {
  const [dashboard, setDashboard] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        const [dashboardResponse, itemsResponse] = await Promise.all([fetchDashboard(token), fetchItems(token)]);
        setDashboard(dashboardResponse);
        setItems(itemsResponse);
      } catch (loadError) {
        setError(loadError.message);
      }
    };

    load();
  }, [refreshKey, token]);

  if (error) {
    return <div className="alert error">{error}</div>;
  }

  if (!dashboard) {
    return <div className="loading-panel">Preparing reports...</div>;
  }

  return (
    <section className="page-stack">
      <section className="panel">
        <div className="panel-heading">
          <h2>Franchise Reports</h2>
          <p>Collection, testing, inventory, and resale performance in one view.</p>
        </div>

        <div className="stats-grid report-grid">
          <div className="stat-card">
            <span>Total Purchase Value</span>
            <strong>{formatCurrency(dashboard.metrics.totalPurchaseValue)}</strong>
          </div>
          <div className="stat-card">
            <span>Total Sales Value</span>
            <strong>{formatCurrency(dashboard.metrics.totalSalesValue)}</strong>
          </div>
          <div className="stat-card">
            <span>Resale Profit</span>
            <strong>{formatCurrency(dashboard.metrics.profit)}</strong>
          </div>
          <div className="stat-card">
            <span>Total Weight</span>
            <strong>{dashboard.metrics.totalWeightKg} kg</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <h2>Detailed Ledger</h2>
          <p>Every item your franchise has touched.</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Source</th>
                <th>Status</th>
                <th>Purchase</th>
                <th>Sale</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.itemName}</strong>
                    <span>{item.category}</span>
                  </td>
                  <td>
                    {titleCase(item.sourceType)}
                    <span>{item.sourceName}</span>
                  </td>
                  <td>{item.sale?.isSold ? "Sold" : titleCase(item.testStatus)}</td>
                  <td>{formatCurrency(item.purchasePrice)}</td>
                  <td>{item.sale?.isSold ? formatCurrency(item.sale.sellingPrice) : "-"}</td>
                  <td>{formatDate(item.collectedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
};

export default Reports;
