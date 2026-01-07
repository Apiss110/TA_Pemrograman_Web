import express from "express";
import db from "../db.js";

const router = express.Router();

/**
 * GET ALL PRODUCTS + CATEGORY
 */
router.get("/", (req, res) => {
  const q = `
    SELECT 
      p.id,
      p.name,
      p.price,
      p.stock,
      c.id AS category_id,
      c.name AS category_name
    FROM products p
    JOIN categories c ON p.category_id = c.id
    ORDER BY p.id DESC
  `;

  db.query(q, (err, data) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch products",
        error: err,
      });
    }

    res.json({
      success: true,
      data,
    });
  });
});

/**
 * GET PRODUCT BY ID
 */
router.get("/:id", (req, res) => {
  const q = `
    SELECT 
      p.id,
      p.name,
      p.price,
      p.stock,
      c.id AS category_id,
      c.name AS category_name
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.id = ?
  `;

  db.query(q, [req.params.id], (err, data) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch product",
        error: err,
      });
    }

    if (data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      data: data[0],
    });
  });
});

/**
 * CREATE PRODUCT
 */
router.post("/", (req, res) => {
  const { category_id, name, price, stock } = req.body;

  if (!category_id || !name || price == null) {
    return res.status(400).json({
      success: false,
      message: "category_id, name, and price are required",
    });
  }

  const q = `
    INSERT INTO products (category_id, name, price, stock)
    VALUES (?, ?, ?, ?)
  `;

  db.query(q, [category_id, name, price, stock || 0], (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to create product",
        error: err,
      });
    }

    res.status(201).json({
      success: true,
      message: "Product created",
      data: {
        id: result.insertId,
        category_id,
        name,
        price,
        stock: stock || 0,
      },
    });
  });
});

/**
 * UPDATE PRODUCT
 */
router.put("/:id", (req, res) => {
  const { category_id, name, price, stock } = req.body;

  if (!category_id || !name || price == null) {
    return res.status(400).json({
      success: false,
      message: "category_id, name, and price are required",
    });
  }

  const q = `
    UPDATE products
    SET category_id = ?, name = ?, price = ?, stock = ?
    WHERE id = ?
  `;

  db.query(
    q,
    [category_id, name, price, stock || 0, req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Failed to update product",
          error: err,
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      res.json({
        success: true,
        message: "Product updated",
      });
    }
  );
});

/**
 * DELETE PRODUCT
 */
router.delete("/:id", (req, res) => {
  const q = "DELETE FROM products WHERE id = ?";

  db.query(q, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to delete product",
        error: err,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product deleted",
    });
  });
});

/**
 * =========================
 * ADD PRODUCT STOCK
 * =========================
 * PATCH /products/:id/stock
 * BODY:
 * { stock: number }
 */
router.patch("/:id/stock", (req, res) => {
  const productId = req.params.id;
  const { stock } = req.body;

  if (!stock || stock <= 0) {
    return res.status(400).json({
      success: false,
      message: "Stock harus lebih dari 0",
    });
  }

  db.query(
    "UPDATE products SET stock = stock + ? WHERE id = ?",
    [stock, productId],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Gagal menambah stock",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Product tidak ditemukan",
        });
      }

      res.json({
        success: true,
        message: "Stock berhasil ditambahkan",
      });
    }
  );
});


export default router;
