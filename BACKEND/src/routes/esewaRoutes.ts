import { Hono, type Context } from "hono";
import { html } from "hono/html";
import { ordersRepository } from "../repositories/ordersRepository";
import { esewaService } from "../services/esewaServices";
import { orderServices } from "../services/orderServices";

const esewaRoutes = new Hono();

esewaRoutes.get("/redirect/:pidx", async (c) => {
  const payment = await ordersRepository.findPayment(c.req.param("pidx"));
  if (!payment) return c.text("Payment not found", 404);

  const { action, fields } = esewaService.form(payment.pidx, payment.amount, process.env.API_URL!);
  return c.html(html`<form id="f" method="POST" action="${action}">
      ${Object.entries(fields).map(([k, v]) => html`<input type="hidden" name="${k}" value="${v}" />`)}
    </form>
    <script>document.getElementById("f").submit();</script>`);
});

const finish = async (c: Context, pidx: string) => {
  const { order_id } = await orderServices.handleCallback(pidx);
  // change this path to your order page
  return c.redirect(`${process.env.WEBSITE_URL}/orders/${order_id}`);
};

esewaRoutes.get("/callback", (c) => {
  const data = JSON.parse(Buffer.from(c.req.query("data") ?? "", "base64").toString());
  return finish(c, data.transaction_uuid);
});

esewaRoutes.get("/failure/:pidx", (c) => finish(c, c.req.param("pidx")));

export default esewaRoutes;