import { createHmac } from "node:crypto";

const secret = () => process.env.ESEWA_SECRET_KEY ?? "8gBm/:&EnhH.1/q"; // public test key
const productCode = () => process.env.ESEWA_PRODUCT_CODE ?? "EPAYTEST";
const formUrl = () =>
  process.env.ESEWA_FORM_URL ?? "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
const statusUrl = () =>
  process.env.ESEWA_STATUS_URL ?? "https://rc.esewa.com.np/api/epay/transaction/status/";

export const esewaService = {
  form: (uuid: string, paisa: number, apiUrl: string) => {
    const total = String(paisa / 100);
    const message = `total_amount=${total},transaction_uuid=${uuid},product_code=${productCode()}`;

    return {
      action: formUrl(),
      fields: {
        amount: total,
        tax_amount: "0",
        product_service_charge: "0",
        product_delivery_charge: "0",
        total_amount: total,
        transaction_uuid: uuid,
        product_code: productCode(),
        success_url: `${apiUrl}/payments/esewa/callback`,
        failure_url: `${apiUrl}/payments/esewa/failure/${uuid}`,
        signed_field_names: "total_amount,transaction_uuid,product_code",
        signature: createHmac("sha256", secret()).update(message).digest("base64"),
      },
    };
  },

  lookup: async (uuid: string, paisa: number) => {
    const query = new URLSearchParams({
      product_code: productCode(),
      total_amount: String(paisa / 100),
      transaction_uuid: uuid,
    });
    const res = await fetch(`${statusUrl()}?${query}`, { signal: AbortSignal.timeout(15_000) });
    const data = (await res.json().catch(() => null)) as any;
    if (typeof data?.status !== "string") {
      throw new Error(`eSewa lookup failed (${res.status})`);
    }

    const names: Record<string, string> = {
      COMPLETE: "Completed",
      PENDING: "Pending",
      AMBIGUOUS: "Pending",
      NOT_FOUND: "Expired",
    };
    return {
      status: names[data.status] ?? data.status,
      total_amount: Math.round(Number(data.total_amount) * 100),
      transaction_id: (data.ref_id as string | null) ?? null,
    };
  },
};