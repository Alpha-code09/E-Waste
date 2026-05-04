export const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export const formatDate = (value) => {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

export const titleCase = (value) =>
  String(value || "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export const sourceTypeOptions = [
  { value: "household", label: "Household" },
  { value: "shop", label: "Shop" },
  { value: "factory", label: "Factory" },
  { value: "kabadiwala", label: "Kabadiwala" },
];

export const statusTone = (status, sold) => {
  if (sold) {
    return "sold";
  }

  if (status === "working") {
    return "working";
  }

  if (status === "non-working") {
    return "non-working";
  }

  return "pending";
};
