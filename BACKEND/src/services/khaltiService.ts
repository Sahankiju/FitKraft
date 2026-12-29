// Sandbox by default. Set KHALTI_BASE_URL only when you go live.
const baseUrl = () => process.env.KHALTI_BASE_URL ?? "https://dev.khalti.com/api/v2";

const post = async (path: string, body: unknown) => {
  const key = process.env.KHALTI_SECRET_KEY;
  if (!key) throw new Error("KHALTI_SECRET_KEY is not set");

  const res = await fetch(`${baseUrl()}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${key}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "FitKraft/1.0",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });

  const text = await res.text();
  console.log("Khalti raw:", res.url, res.status, text.slice(0, 500));

  let data: Record<string, unknown> | null = null;
  try {
    data = JSON.parse(text);
  } catch {}

  return { res, data };
};

export const khaltiService = {
  initiate: async (input: {
    return_url: string;
    website_url: string;
    amount: number;
    purchase_order_id: string;
    purchase_order_name: string;
  }) => {
    const { res, data } = await post("/epayment/initiate/", input);
    if (!res.ok || typeof data?.pidx !== "string" || typeof data.payment_url !== "string") {
      throw new Error(`Khalti initiate failed (${res.status}): ${JSON.stringify(data)}`);
    }
    return { pidx: data.pidx, payment_url: data.payment_url };
  },

  lookup: async (pidx: string) => {
    const { res, data } = await post("/epayment/lookup/", { pidx });
    // Some final states can come with a non-200 code, so rely on "status".
    if (typeof data?.status !== "string") {
      throw new Error(`Khalti lookup failed (${res.status}): ${JSON.stringify(data)}`);
    }
    return {
      status: data.status,
      total_amount: Number(data.total_amount),
      transaction_id: (data.transaction_id as string | null) ?? null,
    };
  },
};
