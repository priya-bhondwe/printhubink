export const orderStages = [
  {
    value: "quote",
    label: "Awaiting Payment",
    description: "Your order is awaiting payment.",
  },
  {
    value: "order",
    label: "Confirmed",
    description: "Your payment has been confirmed.",
  },
  {
    value: "artwork",
    label: "Artwork Review",
    description: "Our team is reviewing your artwork.",
  },
  {
    value: "proof",
    label: "Proof Approval",
    description: "Your proof is being prepared or reviewed.",
  },
  {
    value: "production",
    label: "In Production",
    description: "Your product is being manufactured.",
  },
  {
    value: "completed",
    label: "Completed",
    description: "Your order has been completed.",
  },
];

export function getOrderStatus(status: string) {
  return orderStages.find((stage) => stage.value === status)?.label || status;
}

export function getOrderStatusColor(status: string) {
  const colors: Record<string, string> = {
    quote: "bg-amber-100 text-amber-800",
    order: "bg-green-100 text-green-800",
    artwork: "bg-blue-100 text-blue-800",
    proof: "bg-purple-100 text-purple-800",
    production: "bg-indigo-100 text-indigo-800",
    completed: "bg-green-100 text-green-800",
  };

  return colors[status] || "bg-gray-100 text-gray-800";
}

export function getPaymentStatusColor(status: string) {
  const colors: Record<string, string> = {
    paid: "bg-green-100 text-green-800",
    pending: "bg-amber-100 text-amber-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-blue-100 text-blue-800",
  };

  return colors[status] || "bg-gray-100 text-gray-800";
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}
