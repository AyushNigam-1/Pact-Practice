// consumer-test.js
const { PactV3 } = require('@pact-foundation/pact');
const path = require('path');

// 1. Initialize the Pact mock provider
const provider = new PactV3({
    consumer: 'CheckoutClient',
    provider: 'OrderService',
    dir: path.resolve(process.cwd(), 'pacts'), // Where the file will be saved
});

// 2. The actual Consumer code we want to test (e.g., an API Client class)
async function submitCheckoutOrder(baseUrl, itemId, quantity) {
    const response = await fetch(`${baseUrl}/api/v1/orders`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer token'
        },
        body: JSON.stringify({ itemId, quantity })
    });
    return response.json();
}

// 3. The Test Runner
async function runTest() {
    console.log("⏳ Setting up Pact mock server...");

    // Register the interaction
    provider.addInteraction({
        states: [{ description: 'inventory has sufficient stock for item 99' }],
        uponReceiving: 'a request to submit a checkout order',
        withRequest: {
            method: 'POST',
            path: '/api/v1/orders',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer token'
            },
            body: { itemId: 99, quantity: 1 }
        },
        willRespondWith: {
            status: 201,
            headers: { 'Content-Type': 'application/json' },
            body: { orderId: 'ORD-12345', status: 'PROCESSING' }
        }
    });

    // Execute the test block
    await provider.executeTest(async (mockServer) => {
        console.log(`🚀 Mock server running on ${mockServer.url}`);

        // Execute the real application code against the mock server
        const result = await submitCheckoutOrder(mockServer.url, 99, 1);

        console.log("✅ Consumer successfully received and processed:", result);
    });

    console.log("📁 Success! Contract generated. Check your './pacts' folder.");
}

runTest().catch(console.error);