import 'dotenv/config';
import { Hono } from 'hono';
import { cors } from 'hono/cors';

import productRoutes from './routes/productRoutes';
import categoryRoutes from './routes/categoryRoutes';
import { adminOnly } from './middlewares/admin';
import { auth } from './utils/auth';
import customisationRoutes from "./routes/customisationRoutes";
import measurementRoutes from "./routes/measurementRoutes";
import cartRoutes from './routes/cartRoutes';
import orderRoutes from './routes/orderRoutes';
import esewaRoutes from './routes/esewaRoutes';




const app = new Hono();

// Middleware
app.use(
  "*",
  cors({
    origin: [
      "http://localhost:5173",
      "https://fit-kraft.vercel.app"
    ],
    credentials: true,
  })
);

app.use("/api/admin/*", adminOnly);

// Better Auth
app.on(["POST", "GET"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

// Test route
app.get("/", (c) => {
  return c.json({ message: "API is running" });
});

// API routes
app.route('/api/v1', productRoutes);
app.route('/api/v1', categoryRoutes);
app.route("/api/v1", customisationRoutes);
app.route("/api/v1", measurementRoutes);
app.route("/api/v1", cartRoutes);
app.route("/api/v1", orderRoutes);

app.route("/api/v1/payments/esewa", esewaRoutes);


export default app;