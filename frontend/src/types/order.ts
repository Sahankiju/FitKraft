export const FULFILLMENT_STAGES: string[] = ["received", "in_progress", "ready", "out_for_delivery", "delivered"];
export type FulfillmentStatus = string;
export type FulfillmentStage = { key: string; label: string; position: number };

export const FULFILLMENT_LABELS: Record<FulfillmentStatus, string> = {
    received: "Received",
    in_progress: "In Progress",
    ready: "Ready",
    out_for_delivery: "Out for Delivery",
    delivered: "Delivered",
};

export type AdminOrder = {
    id: string;
    user_id: string;
    total_amount: number;
    status: "pending_payment" | "confirmed";
    payment_status: "pending" | "paid";
    payment_method: "khalti" | "cod";
    shipping_address: string;
    fulfillment_status: FulfillmentStatus;
    createdAt: string;
    updatedAt: string;
};    