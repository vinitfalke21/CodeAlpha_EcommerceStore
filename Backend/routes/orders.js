
const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
    try {
        const { items, customerName, orderMessage } = req.body;

        if (!items || items.length === 0 || !customerName) {
            return res.status(400).json({
                message: "Please provide order details"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId);

            if (!product || !Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    message: "Invalid product or quantity"
                });
            }

            totalAmount += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });
        }

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            customerName,
            orderMessage,
            totalAmount
        });

        res.status(201).json({
            message: "Order Placed Successfully!",
            order
        });

    } catch (error) {
        res.status(500).json({
            message: "Order Failed",
            error: error.message
        });
    }
});

// Get Logged-in User's Orders
router.get("/my-orders", authMiddleware, async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Orders Fetched Successfully",
            orders
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to Fetch Orders",
            error: error.message
        });
    }
});

module.exports = router;
