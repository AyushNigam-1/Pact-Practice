// provider-verify.js
const { Verifier } = require('@pact-foundation/pact');
const { app, insertOrder, clearDatabase } = require('./provider');
const path = require('path');

const port = 8080;
const server = app.listen(port, () => console.log(`⏳ Server running on port ${port}...`));

const opts = {
    provider: 'OrderService',
    providerBaseUrl: `http://localhost:${port}`,
    pactUrls: [path.resolve(process.cwd(), './pacts/CheckoutClient-OrderService.json')],

    stateHandlers: {
        "an order with ID ORD-500 exists": () => {
            console.log("🛠️  STATE HANDLER TRIGGERED: Injecting ORD-500...");
            insertOrder("ORD-500", "PROCESSING");
            return Promise.resolve();
        },
        // NEW: Handler for the negative path
        "order ORD-999 does not exist": () => {
            console.log("🛠️  STATE HANDLER TRIGGERED: Ensuring database is empty for ORD-999...");
            // We do nothing here, relying on the beforeEach hook to keep the DB clear,
            // guaranteeing a 404 response from the Express server.
            return Promise.resolve();
        }
    },

    beforeEach: () => {
        console.log("🧹 CLEANUP: Wiping database before next interaction...");
        clearDatabase();
        return Promise.resolve();
    }
};

console.log("🔍 Running Pact playback for negative paths...");
new Verifier(opts)
    .verifyProvider()
    .then(() => console.log("✅ SUCCESS: Error State Verification Passed!"))
    .catch((err) => {
        console.error("❌ FAILED:", err.message);
        process.exitCode = 1;
    })
    .finally(() => {
        server.close();
        console.log("🛑 Server shut down.");
    });