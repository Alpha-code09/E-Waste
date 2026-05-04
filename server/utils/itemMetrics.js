export const buildItemMetrics = (items) => {
  const totals = items.reduce(
    (acc, item) => {
      const cost = Number(item.purchasePrice || 0);
      const weight = Number(item.weightKg || 0);
      const saleValue = Number(item.sale?.sellingPrice || 0);
      const isSold = Boolean(item.sale?.isSold);

      acc.totalItems += 1;
      acc.totalWeightKg += weight;
      acc.totalPurchaseValue += cost;

      if (item.testStatus === "pending") {
        acc.pendingTesting += 1;
      }

      if (item.testStatus === "working") {
        acc.workingItems += 1;
      }

      if (item.testStatus === "non-working") {
        acc.nonWorkingItems += 1;
      }

      if (isSold) {
        acc.soldItems += 1;
        acc.totalSalesValue += saleValue;
        acc.profit += saleValue - cost;
      } else {
        acc.inventoryItems += 1;
      }

      return acc;
    },
    {
      totalItems: 0,
      pendingTesting: 0,
      workingItems: 0,
      nonWorkingItems: 0,
      soldItems: 0,
      inventoryItems: 0,
      totalWeightKg: 0,
      totalPurchaseValue: 0,
      totalSalesValue: 0,
      profit: 0,
    },
  );

  return {
    ...totals,
    totalWeightKg: Number(totals.totalWeightKg.toFixed(2)),
    totalPurchaseValue: Number(totals.totalPurchaseValue.toFixed(2)),
    totalSalesValue: Number(totals.totalSalesValue.toFixed(2)),
    profit: Number(totals.profit.toFixed(2)),
  };
};
