const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, required: true, min: 0 },
    size: { type: String },
  }],
  totalAmount: { type: Number, required: true, min: 0 },
  address: {
    fullname: { type: String, required: true },
    phoneNumber: { type: String, required: true, match: [/^[0-9]{10}$/, "Enter a valid 10-digit phone number"] },
    street: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true }
  },
  paymentId: { type: String },
  status: { type: String, enum: ["pending", "shipped", "delivered", "cancelled"], default: "pending" },
  cancelledAt: { type: Date },
  returnStatus: { type: String, enum: ["pending"], default: null },
  returnRequestedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
module.exports = Order;
