// provider.js
const express = require('express');
const app = express();

// 1. Our production data store (simulated)
const database = new Map();

// 2. Data Access Methods (exposed for the test environment)
const insertOrder = (id, status) => database.set(id, { orderId: id, status });
const clearDatabase = () => database.clear();

// 3. The actual API endpoint logic
app.get('/api/v1/orders/:id', (req, res) => {
    const order = database.get(req.params.id);
    if (order) {
        res.status(200).json(order);
    } else {
        res.status(404).json({ error: "Order not found" });
    }
});

if (require.main === module) {
    app.listen(8080, () => console.log('🚀 OrderService running on port 8080'));
}

module.exports = { app, insertOrder, clearDatabase };