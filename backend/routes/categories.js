import express from "express";
import db from "../db.js";

const router = express.Router();

/**
 * GET ALL CATEGORIES
 */
router.get("/", (req, res) => {
  const q = "SELECT * FROM categories";

  db.query(q, (err, data) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch categories",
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
 * GET CATEGORY BY ID
 */
router.get("/:id", (req, res) => {
  const q = "SELECT * FROM categories WHERE id = ?";
  const id = req.params.id;

  db.query(q, [id], (err, data) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch category",
        error: err,
      });
    }

    if (data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.json({
      success: true,
      data: data[0],
    });
  });
});

/**
 * CREATE CATEGORY
 */
router.post("/", (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Name is required",
    });
  }

  const q = "INSERT INTO categories (name, description) VALUES (?, ?)";

  db.query(q, [name, description], (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to create category",
        error: err,
      });
    }

    res.status(201).json({
      success: true,
      message: "Category created",
      data: {
        id: result.insertId,
        name,
        description,
      },
    });
  });
});

/**
 * UPDATE CATEGORY
 */
router.put("/:id", (req, res) => {
  const { name, description } = req.body;
  const id = req.params.id;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Name is required",
    });
  }

  const q = "UPDATE categories SET name = ?, description = ? WHERE id = ?";

  db.query(q, [name, description, id], (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to update category",
        error: err,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.json({
      success: true,
      message: "Category updated",
    });
  });
});

/**
 * DELETE CATEGORY
 */
router.delete("/:id", (req, res) => {
  const q = "DELETE FROM categories WHERE id = ?";
  const id = req.params.id;

  db.query(q, [id], (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to delete category",
        error: err,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.json({
      success: true,
      message: "Category deleted",
    });
  });
});

export default router;
