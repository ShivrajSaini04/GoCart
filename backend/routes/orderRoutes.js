const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");
const { verified } = require("../middleware/verifiedMiddleware");
const {
    createOrder,
    getAllOrders,
    myOrders,
    updateOrderStatus,
    OrderDetail,
    cancelOrder,
    requestOrderReturn,
} = require("../controller/orderController");

const router = express.Router();

router.route("/")
    .post(protect, verified, createOrder)
    .get(protect, admin, getAllOrders);

router.route("/:id/myorders")
    .get(protect, myOrders);

router.route("/:userId/myorders/:orderId")
    .get(protect, OrderDetail);

router.route("/:orderId/cancel")
    .patch(protect, cancelOrder);

router.route("/:orderId/return")
    .post(protect, requestOrderReturn);

router.route("/:id/status")
    .put(protect, admin, updateOrderStatus)
     //.delete(protect, admin, deleteOrder);

module.exports = router;