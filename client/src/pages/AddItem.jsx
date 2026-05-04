import { useState } from "react";
import { createItem } from "../services/itemService";
import { sourceTypeOptions } from "../utils/helpers";

const initialForm = {
  itemName: "",
  category: "",
  sourceType: "household",
  sourceName: "",
  quantity: 1,
  weightKg: "",
  purchasePrice: "",
  notes: "",
};

const AddItem = ({ token, onCreated }) => {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await createItem(token, form);
      setForm(initialForm);
      setMessage("Item collected and added to inventory.");
      onCreated();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-stack">
      <section className="panel">
        <div className="panel-heading">
          <h2>Collection Entry</h2>
          <p>Capture newly collected e-waste with source, weight, and buying cost.</p>
        </div>

        {message ? <div className="alert success">{message}</div> : null}
        {error ? <div className="alert error">{error}</div> : null}

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Item name
            <input
              value={form.itemName}
              onChange={(event) => setForm({ ...form, itemName: event.target.value })}
              placeholder="Laptop, Battery pack, Router"
              required
            />
          </label>

          <label>
            Category
            <input
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              placeholder="Electronics, Battery, Appliance"
              required
            />
          </label>

          <label>
            Source type
            <select value={form.sourceType} onChange={(event) => setForm({ ...form, sourceType: event.target.value })}>
              {sourceTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Source name
            <input
              value={form.sourceName}
              onChange={(event) => setForm({ ...form, sourceName: event.target.value })}
              placeholder="Household owner, shop name, factory unit"
              required
            />
          </label>

          <label>
            Quantity
            <input
              type="number"
              min="1"
              value={form.quantity}
              onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })}
              required
            />
          </label>

          <label>
            Weight (kg)
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.weightKg}
              onChange={(event) => setForm({ ...form, weightKg: event.target.value })}
              required
            />
          </label>

          <label>
            Purchase price
            <input
              type="number"
              min="0"
              value={form.purchasePrice}
              onChange={(event) => setForm({ ...form, purchasePrice: event.target.value })}
              required
            />
          </label>

          <label className="full-span">
            Notes
            <textarea
              rows="4"
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              placeholder="Condition, serials, missing parts, anything the tester should know"
            />
          </label>

          <div className="full-span form-actions">
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Add Collection"}
            </button>
          </div>
        </form>
      </section>
    </section>
  );
};

export default AddItem;
