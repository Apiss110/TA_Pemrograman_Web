import express from "express";
import cors from "cors";

import categoryRoutes from "./routes/categories.js";
import productRoutes from "./routes/products.js";
import transactionRoutes from "./routes/transactions.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/categories", categoryRoutes);
app.use("/products", productRoutes);
app.use("/transactions", transactionRoutes);

// 🔴 404 HANDLER
app.use((req, res, next) => {
  const error = new Error("Route not found");
  error.statusCode = 404;
  next(error);
});

// 🔴 GLOBAL ERROR HANDLER (HARUS PALING BAWAH)
app.use(errorHandler);

app.listen(5000, () => {
  console.log("Backend running on port 5000");
});
