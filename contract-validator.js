// contract-validator.js
const fs = require('fs');
const { fetchUserProfile } = require('./provider');

console.log("🔍 Running Contract Validation...");

// 1. Load the agreed-upon contract
const contractRaw = fs.readFileSync('./contract.json', 'utf8');
const contract = JSON.parse(contractRaw);

// 2. Execute the provider's logic
const providerResponse = fetchUserProfile();

// 3. Validate reality against the contract
let isValid = true;
for (const field of contract.requiredFields) {
    if (!(field in providerResponse)) {
        console.error(`❌ Contract Violation: Provider payload is missing required field: '${field}'`);
        isValid = false;
    }
}

if (isValid) {
    console.log("✅ CI Passed: Provider meets the contract requirements.");
} else {
    console.log("🛑 CI Failed: Deployment blocked to prevent breaking downstream consumers.");
    process.exit(1);
}