// consumer-test.js
const { PactV3, MatchersV3 } = require('@pact-foundation/pact');
const path = require('path');

// Destructure the matchers for clean code
const { like, regex, eachLike } = MatchersV3;

const provider = new PactV3({
    consumer: 'CheckoutClient',
    provider: 'OrderService',
    dir: path.resolve(process.cwd(), 'pacts'),
});

async function submitCheckoutOrder(baseUrl, items) {
    const response = await fetch(`${baseUrl}/api/v1/orders`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer token'
        },
        body: JSON.stringify({ items })
    });
    return response.json();
}

async function runTest() {
    console.log("⏳ Setting up Pact mock server with Matchers...");

    provider.addInteraction({
        states: [{ description: 'inventory system is online' }],
        uponReceiving: 'a dynamic checkout request',
        withRequest: {
            method: 'POST',
            path: '/api/v1/orders',
            headers: { 'Content-Type': 'application/json' },
            // We can also use matchers on the request side if the consumer sends dynamic data
            body: { items: eachLike({ itemId: 99, quantity: 1 }) }
        },
        willRespondWith: {
            status: 201,
            headers: { 'Content-Type': regex('application/json.*', 'application/json') },
            body: {
                // 1. Type Matcher: Must be a string. Use 'ORD-12345' as the local mock.
                orderId: like('ORD-12345'),

                // 2. Regex Matcher: Must be exactly one of these two strings.
                status: regex('^(PROCESSING|SHIPPED)$', 'PROCESSING'),

                // 3. Type Matcher: Must be a number. Use 1630000000 as the local mock.
                timestamp: like(1630000000)
            }
        }
    });

    await provider.executeTest(async (mockServer) => {
        // The consumer passes in an array of items
        const result = await submitCheckoutOrder(mockServer.url, [{ itemId: 99, quantity: 1 }]);
        console.log("✅ Consumer parsed dynamic response:", result);
    });

    console.log("📁 Success! Flexible contract generated.");
}

runTest().catch(console.error);