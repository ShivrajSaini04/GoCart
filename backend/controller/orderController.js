const Order = require("../models/Order");
const sendEmail = require("../utils/sendEmail");
const RETURN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

// create new order
const createOrder = async (req, res) => {
    const { Items, Address, paymentId, totalAmount } = req.body;
    try {
        const order = new Order({
            user: req.user._id,
            items: Items,
            address: Address,
            paymentId: paymentId,
            totalAmount: totalAmount
        });

        const createdOrder = await order.save();

        const message = `Dear ${req.user.name},\n\nThank you for your order! Your order has been successfully placed. Here are the details:\n\nOrder ID: ${order._id}\nTotal Amount: $${totalAmount}\n\nShipping Address: ${order.address.fullname}, ${order.address.street}, ${order.address.city}, ${order.address.postalCode}, ${order.address.country}\nPhone Number: ${order.address.phoneNumber}\nWe will notify you once your order is shipped.\n\nBest regards,\nGoCart Team`;

        sendEmail(req.user.email, "Order Confirmation", message);

        res.status(201).json(createdOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// my orders
const myOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).populate("items.product", "name price imageUrl category");
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// get only single order 

const OrderDetail = async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId)
            .populate("items.product", "name price imageUrl category");

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        if (order.user.toString() === req.user._id.toString()) {
            return res.status(200).json(order);
        }

        return res.status(403).json({ message: "User not authorized" });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId);

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "User not authorized" });
        }
        if (order.status !== "pending") {
            return res.status(400).json({ message: "Only orders that are still processing can be cancelled." });
        }

        order.status = "cancelled";
        order.cancelledAt = new Date();
        await order.save();

        return res.status(200).json({
            message: "Order cancelled successfully",
            order: { _id: order._id, status: order.status, cancelledAt: order.cancelledAt },
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const requestOrderReturn = async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId);

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "User not authorized" });
        }
        if (order.status !== "delivered") {
            return res.status(400).json({ message: "Only delivered orders can be returned." });
        }
        const orderAge = Date.now() - new Date(order.createdAt).getTime();
        if (!Number.isFinite(orderAge) || orderAge < 0 || orderAge > RETURN_WINDOW_MS) {
            return res.status(400).json({ message: "The 7-day return window for this order has ended." });
        }
        if (order.returnStatus) {
            return res.status(400).json({ message: "A return has already been requested for this order." });
        }

        order.returnStatus = "pending";
        order.returnRequestedAt = new Date();
        await order.save();

        return res.status(200).json({
            message: "Return requested successfully",
            order: {
                _id: order._id,
                returnStatus: order.returnStatus,
                returnRequestedAt: order.returnRequestedAt,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};



// get all orders (admin only)
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate("user", "name email").populate("items.product", "name price imageUrl category");
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// update order status (admin only)
const updateOrderStatus = async (req, res) => {
    const { status } = req.body;
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        if (!["pending", "shipped", "delivered"].includes(status)) {
            return res.status(400).json({ message: "Invalid order status." });
        }
        if (order.status === "cancelled") {
            return res.status(400).json({ message: "Cancelled orders cannot be updated." });
        }
        order.status = status;
        await order.save();
        res.status(200).json({ message: "Order status updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createOrder,
    getAllOrders,
    myOrders,
    updateOrderStatus,
    OrderDetail,
    cancelOrder,
    requestOrderReturn,
};
