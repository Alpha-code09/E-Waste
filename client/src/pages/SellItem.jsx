import { useEffect, useState } from "react";
import ItemCard from "../components/ItemCard";
import { fetchItems, sellItem } from "../services/itemService";

const SellItem = ({ token, refreshKey, onSold }) => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [forms, setForms] = useState({});
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        const response = await fetchItems(token, { testStatus: "working", sold: "false" });
        setItems(response);
      } catch (loadError) {
        setError(loadError.message);
      }
    };

    load();
  }, [refreshKey, token]);

  const handleSell = async (itemId) => {
    const payload = forms[itemId] || {};
    setSavingId(itemId);
    setError("");

    try {
      await sellItem(token, itemId, payload);
      onSold();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSavingId("");
    }
  };

  return (
    <section className="page-stack">
      {error ? <div className="alert error">{error}</div> : null}
      <section className="panel">
        <div className="panel-heading">
          <h2>Resale Queue</h2>
          <p>Only tested working items appear here for resale tracking.</p>
        </div>

        <div className="card-grid">
          {items.length ? (
            items.map((item) => (
              <ItemCard
                key={item._id}
                item={item}
                footer={
                  <div className="form-grid compact-grid">
                    <label>
                      Buyer name
                      <input
                        value={forms[item._id]?.buyerName || ""}
                        onChange={(event) =>
                          setForms({
                            ...forms,
                            [item._id]: { ...forms[item._id], buyerName: event.target.value },
                          })
                        }
                        placeholder="Buyer or reseller name"
                      />
                    </label>
                    <label>
                      Buyer type
                      <input
                        value={forms[item._id]?.buyerType || ""}
                        onChange={(event) =>
                          setForms({
                            ...forms,
                            [item._id]: { ...forms[item._id], buyerType: event.target.value },
                          })
                        }
                        placeholder="Retail, refurbisher, bulk buyer"
                      />
                    </label>
                    <label>
                      Selling price
                      <input
                        type="number"
                        min="0"
                        value={forms[item._id]?.sellingPrice || ""}
                        onChange={(event) =>
                          setForms({
                            ...forms,
                            [item._id]: { ...forms[item._id], sellingPrice: event.target.value },
                          })
                        }
                        placeholder="Sale value"
                      />
                    </label>
                    <div className="form-actions align-end">
                      <button
                        className="primary-button"
                        type="button"
                        disabled={savingId === item._id}
                        onClick={() => handleSell(item._id)}
                      >
                        {savingId === item._id ? "Saving..." : "Mark as Sold"}
                      </button>
                    </div>
                  </div>
                }
              />
            ))
          ) : (
            <p>No working items ready for sale.</p>
          )}
        </div>
      </section>
    </section>
  );
};

export default SellItem;
