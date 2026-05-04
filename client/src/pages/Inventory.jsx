import { useEffect, useState } from "react";
import ItemCard from "../components/ItemCard";
import { fetchItems, updateItemTest } from "../services/itemService";

const Inventory = ({ token, refreshKey, onUpdated }) => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [remarks, setRemarks] = useState({});
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        const response = await fetchItems(token);
        setItems(response);
      } catch (loadError) {
        setError(loadError.message);
      }
    };

    load();
  }, [refreshKey, token]);

  const handleTest = async (itemId, testStatus) => {
    setSavingId(itemId);
    setError("");

    try {
      await updateItemTest(token, itemId, {
        testStatus,
        remarks: remarks[itemId] || "",
      });
      onUpdated();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSavingId("");
    }
  };

  const pendingItems = items.filter((item) => item.testStatus === "pending" && !item.sale?.isSold);
  const activeInventory = items.filter((item) => item.testStatus !== "pending" && !item.sale?.isSold);
  const soldItems = items.filter((item) => item.sale?.isSold);

  return (
    <section className="page-stack">
      {error ? <div className="alert error">{error}</div> : null}

      <section className="panel">
        <div className="panel-heading">
          <h2>Pending Testing</h2>
          <p>Items waiting for a franchise technician decision.</p>
        </div>
        <div className="card-grid">
          {pendingItems.length ? (
            pendingItems.map((item) => (
              <ItemCard
                key={item._id}
                item={item}
                footer={
                  <div className="action-stack">
                    <textarea
                      rows="3"
                      placeholder="Testing remarks"
                      value={remarks[item._id] || ""}
                      onChange={(event) => setRemarks({ ...remarks, [item._id]: event.target.value })}
                    />
                    <div className="inline-actions">
                      <button
                        className="primary-button"
                        type="button"
                        disabled={savingId === item._id}
                        onClick={() => handleTest(item._id, "working")}
                      >
                        Mark Working
                      </button>
                      <button
                        className="secondary-button danger-soft"
                        type="button"
                        disabled={savingId === item._id}
                        onClick={() => handleTest(item._id, "non-working")}
                      >
                        Mark Non-Working
                      </button>
                    </div>
                  </div>
                }
              />
            ))
          ) : (
            <p>No pending items.</p>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <h2>Current Inventory</h2>
          <p>Working resale stock and non-working items reserved for recycling.</p>
        </div>
        <div className="card-grid">
          {activeInventory.length ? activeInventory.map((item) => <ItemCard key={item._id} item={item} />) : <p>No active inventory.</p>}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <h2>Sold Items</h2>
          <p>Completed resale transactions logged by your franchise.</p>
        </div>
        <div className="card-grid">
          {soldItems.length ? soldItems.map((item) => <ItemCard key={item._id} item={item} />) : <p>No sold items yet.</p>}
        </div>
      </section>
    </section>
  );
};

export default Inventory;
