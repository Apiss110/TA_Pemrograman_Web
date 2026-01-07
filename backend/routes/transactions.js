import express from "express";
import db from "../db.js";

const router = express.Router();

/**
 * =========================
 * GET ALL TRANSACTIONS
 * =========================
 */
router.get("/", (req, res) => {
  const q = `
    SELECT 
      id,
      transaction_date,
      total
    FROM transactions
    ORDER BY id DESC
  `;

  db.query(q, (err, data) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch transactions",
      });
    }

    res.json({
      success: true,
      data,
    });
  });
});

/**
 * =========================
 * GET TRANSACTION DETAIL
 * =========================
 */
router.get("/:id", (req, res) => {
  const transactionId = req.params.id;

  const qTransaction = `
    SELECT id, transaction_date, total
    FROM transactions
    WHERE id = ?
  `;

  const qItems = `
    SELECT 
      ti.product_id,
      p.name,
      ti.quantity,
      ti.price,
      ti.subtotal
    FROM transaction_items ti
    JOIN products p ON p.id = ti.product_id
    WHERE ti.transaction_id = ?
  `;

  db.query(qTransaction, [transactionId], (err, trx) => {
    if (err || trx.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    db.query(qItems, [transactionId], (err, items) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Failed to fetch transaction items",
        });
      }

      res.json({
        success: true,
        data: {
          ...trx[0],
          items,
        },
      });
    });
  });
});

/**
 * =========================
 * CREATE TRANSACTION (LOCK STOCK)
 * =========================
 * BODY:
 * {
 *   items: [
 *     { product_id: 1, quantity: 2 }
 *   ]
 * }
 */
router.post("/", (req, res) => {
  const { items } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Items are required",
    });
  }

  db.beginTransaction((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to start transaction",
      });
    }

    let total = 0;

    // STEP 1 — lock & validate stock
    const validatePromises = items.map((item) => {
      return new Promise((resolve, reject) => {
        db.query(
          `
          SELECT price, stock 
          FROM products 
          WHERE id = ? 
          FOR UPDATE
          `,
          [item.product_id],
          (err, rows) => {
            if (err) {
              return reject({ status: 500, message: "DB error" });
            }

            if (rows.length === 0) {
              return reject({
                status: 404,
                message: "Product not found",
              });
            }

            const { price, stock } = rows[0];

            if (stock < item.quantity) {
              return reject({
                status: 409,
                message: `Stock tidak cukup untuk product ID ${item.product_id}`,
              });
            }

            const subtotal = price * item.quantity;
            total += subtotal;

            resolve({
              product_id: item.product_id,
              quantity: item.quantity,
              price,
              subtotal,
            });
          }
        );
      });
    });

    Promise.all(validatePromises)
      .then((validatedItems) => {
        // STEP 2 — insert transaction
        db.query(
          `
          INSERT INTO transactions (transaction_date, total)
          VALUES (NOW(), ?)
          `,
          [total],
          (err, result) => {
            if (err) {
              return db.rollback(() =>
                res.status(500).json({
                  success: false,
                  message: "Failed to create transaction",
                })
              );
            }

            const transactionId = result.insertId;

            // STEP 3 & 4 — insert items + update stock
            const itemPromises = validatedItems.map((item) => {
              return new Promise((resolve, reject) => {
                db.query(
                  `
                  INSERT INTO transaction_items
                  (transaction_id, product_id, quantity, price, subtotal)
                  VALUES (?, ?, ?, ?, ?)
                  `,
                  [
                    transactionId,
                    item.product_id,
                    item.quantity,
                    item.price,
                    item.subtotal,
                  ],
                  (err) => {
                    if (err) return reject(err);

                    db.query(
                      `
                      UPDATE products 
                      SET stock = stock - ? 
                      WHERE id = ?
                      `,
                      [item.quantity, item.product_id],
                      (err) => {
                        if (err) return reject(err);
                        resolve();
                      }
                    );
                  }
                );
              });
            });

            Promise.all(itemPromises)
              .then(() => {
                db.commit((err) => {
                  if (err) {
                    return db.rollback(() =>
                      res.status(500).json({
                        success: false,
                        message: "Failed to commit transaction",
                      })
                    );
                  }

                  res.status(201).json({
                    success: true,
                    message: "Transaction created successfully",
                    transaction_id: transactionId,
                    total,
                  });
                });
              })
              .catch(() =>
                db.rollback(() =>
                  res.status(500).json({
                    success: false,
                    message: "Failed to save transaction items",
                  })
                )
              );
          }
        );
      })
      .catch((err) => {
        db.rollback(() =>
          res.status(err.status || 500).json({
            success: false,
            message: err.message || "Transaction failed",
          })
        );
      });
  });
});


export default router;
