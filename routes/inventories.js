var express = require("express");
var router = express.Router();
let mongoose = require("mongoose");
let inventoryModel = require("../schemas/inventories");

function parseQuantity(quantity) {
  let parsed = Number(quantity);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

router.get("/", async function (req, res) {
  let inventories = await inventoryModel
    .find({})
    .populate("product")
    .sort({ createdAt: -1 });
  res.send(inventories);
});

router.get("/:id", async function (req, res) {
  try {
    let inventory = await inventoryModel
      .findById(req.params.id)
      .populate("product");

    if (!inventory) {
      return res.status(404).send({ message: "ID NOT FOUND" });
    }

    res.send(inventory);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post("/add_stock", async function (req, res) {
  let { product, quantity } = req.body;
  let validQuantity = parseQuantity(quantity);

  if (!mongoose.Types.ObjectId.isValid(product) || !validQuantity) {
    return res.status(400).send({ message: "product or quantity is invalid" });
  }

  let inventory = await inventoryModel
    .findOneAndUpdate(
      { product: product },
      { $inc: { stock: validQuantity } },
      { new: true },
    )
    .populate("product");

  if (!inventory) {
    return res.status(404).send({ message: "inventory not found for product" });
  }

  res.send(inventory);
});

router.post("/remove_stock", async function (req, res) {
  let { product, quantity } = req.body;
  let validQuantity = parseQuantity(quantity);

  if (!mongoose.Types.ObjectId.isValid(product) || !validQuantity) {
    return res.status(400).send({ message: "product or quantity is invalid" });
  }

  let inventory = await inventoryModel
    .findOneAndUpdate(
      { product: product, stock: { $gte: validQuantity } },
      { $inc: { stock: -validQuantity } },
      { new: true },
    )
    .populate("product");

  if (!inventory) {
    return res
      .status(400)
      .send({ message: "inventory not found or stock is not enough" });
  }

  res.send(inventory);
});

router.post("/reservation", async function (req, res) {
  let { product, quantity } = req.body;
  let validQuantity = parseQuantity(quantity);

  if (!mongoose.Types.ObjectId.isValid(product) || !validQuantity) {
    return res.status(400).send({ message: "product or quantity is invalid" });
  }

  let inventory = await inventoryModel
    .findOneAndUpdate(
      { product: product, stock: { $gte: validQuantity } },
      { $inc: { stock: -validQuantity, reserved: validQuantity } },
      { new: true },
    )
    .populate("product");

  if (!inventory) {
    return res
      .status(400)
      .send({ message: "inventory not found or stock is not enough" });
  }

  res.send(inventory);
});

router.post("/sold", async function (req, res) {
  let { product, quantity } = req.body;
  let validQuantity = parseQuantity(quantity);

  if (!mongoose.Types.ObjectId.isValid(product) || !validQuantity) {
    return res.status(400).send({ message: "product or quantity is invalid" });
  }

  let inventory = await inventoryModel
    .findOneAndUpdate(
      { product: product, reserved: { $gte: validQuantity } },
      { $inc: { reserved: -validQuantity, soldCount: validQuantity } },
      { new: true },
    )
    .populate("product");

  if (!inventory) {
    return res
      .status(400)
      .send({ message: "inventory not found or reserved is not enough" });
  }

  res.send(inventory);
});

module.exports = router;
