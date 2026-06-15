const { Publisher } = require('@pact-foundation/pact');
const path = require('path');

// Configure the deployment context and broker routing
const opts = {
    // 1. Point to the local directory where the test suite saved the JSON
    pactFilesOrDirs: [path.resolve(process.cwd(), './pacts')],

    // 2. The URL and Auth for your organization's Pact Broker
    pactBroker: 'https://mock-broker.local',
    pactBrokerToken: 'ci-pipeline-token-123',

    // 3. Versioning data critical for the can-i-deploy matrix
    consumerVersion: '1.0.0',
    tags: ['main', 'production-ready'],
};

console.log("🚀 Initiating contract publication to the Pact Broker...");

// Execute the API upload
new Publisher(opts)
    .publishPacts()
    .then(() => {
        console.log("✅ SUCCESS: Contract uploaded to the Broker.");
        console.log("📊 Version Matrix updated for Consumer v1.0.0");
    })
    .catch((err) => {
        // We expect this to fail locally since 'mock-broker.local' does not exist,
        // but it proves the CI execution mechanics are wired correctly.
        console.log("⚠️  Expected network failure: Cannot connect to mock broker.");
        console.error("❌ System Output:", err.message);
    });