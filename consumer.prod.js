// consumer.prod.js
// The production runtime where the consumer calls the real provider
const { fetchRealUserData } = require('./provider');

function generateGreeting(user) {
    // This will crash because 'firstName' no longer exists on the real payload
    return `Welcome, ${user.firstName.toUpperCase()}!`;
}

try {
    console.log("🚀 Simulating Production Runtime...");
    const realUser = fetchRealUserData();
    const greeting = generateGreeting(realUser);
    console.log(greeting);
} catch (error) {
    console.log("❌ CRITICAL: Production Crash due to API Drift");
    console.error(error.message);
}