import { formatCurrency, formatDate, statusTone, titleCase } from "../utils/helpers";

const ItemCard = ({ item, footer }) => (
  <article className={`item-card tone-${statusTone(item.testStatus, item.sale?.isSold)}`}>
    <div className="item-card-header">
      <div>
        <h3>{item.itemName}</h3>
        <p>
          {item.category} • {titleCase(item.sourceType)}
        </p>
      </div>
      <span className="status-pill">
        {item.sale?.isSold ? "Sold" : item.testStatus === "pending" ? "Awaiting Test" : titleCase(item.testStatus)}
      </span>
    </div>

    <dl className="item-grid">
      <div>
        <dt>Source</dt>
        <dd>{item.sourceName}</dd>
      </div>
      <div>
        <dt>Weight</dt>
        <dd>{item.weightKg} kg</dd>
      </div>
      <div>
        <dt>Purchase</dt>
        <dd>{formatCurrency(item.purchasePrice)}</dd>
      </div>
      <div>
        <dt>Collected</dt>
        <dd>{formatDate(item.collectedAt)}</dd>
      </div>
      <div>
        <dt>Qty</dt>
        <dd>{item.quantity}</dd>
      </div>
      <div>
        <dt>Franchise</dt>
        <dd>{item.franchiseId?.name || "Assigned"}</dd>
      </div>
    </dl>

    {item.notes ? <p className="item-notes">{item.notes}</p> : null}

    {item.sale?.isSold ? (
      <p className="item-sale">
        Sold to {item.sale.buyerName} for {formatCurrency(item.sale.sellingPrice)} on {formatDate(item.sale.soldAt)}
      </p>
    ) : null}

    {footer ? <div className="item-card-footer">{footer}</div> : null}
  </article>
);

export default ItemCard;
