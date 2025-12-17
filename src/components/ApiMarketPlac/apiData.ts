import { API } from "../../types/api.types";


const AvailableAPIs: API[] = [
  {
    id: "API001",
    name: "Payments API",
    category: "Payments",
    description: "Process payments from customers with multiple payment methods",
    subscribed: true,
    pricing: "Free tier: 1000 calls/month",
    status: "live",
    usage: 750,
    rateLimit: "100 calls/minute",
    sampleRequest: `POST /api/v1/payments\nContent-Type: application/json\n\n{\n  "amount": 100.50,\n  "currency": "USD",\n  "customerId": "cust_123"\n}`,
    sampleResponse: `{\n  "paymentId": "pay_123",\n  "status": "success",\n  "amount": 100.50\n}`,
    documentationLink: "https://docs.example.com/payments",
    sdkLinks: [
      { language: "JavaScript", url: "https://github.com/example/js-sdk" },
      { language: "Python", url: "https://github.com/example/py-sdk" }
    ]
  },
  {
    id: "API002",
    name: "Customer Verification",
    category: "Identity",
    description: "Verify customer identity with government-issued IDs",
    subscribed: false,
    pricing: "$0.10 per verification",
    status: "live",
    usage: 0,
    rateLimit: "50 calls/minute",
    sampleRequest: `POST /api/v1/verifications\nContent-Type: application/json\n\n{\n  "idNumber": "A12345678",\n  "idType": "driver_license"\n}`,
    sampleResponse: `{\n  "verified": true,\n  "name": "John Doe",\n  "dob": "1985-05-15"\n}`,
    documentationLink: "https://docs.example.com/verification",
    sdkLinks: [
      { language: "JavaScript", url: "https://github.com/example/js-sdk" },
      { language: "Java", url: "https://github.com/example/java-sdk" }
    ]
  },
  {
    id: "API003",
    name: "Payouts API",
    category: "Transfers",
    description: "Send payments to bank accounts and mobile wallets",
    subscribed: true,
    pricing: "$0.25 per payout + 1% of amount",
    status: "test",
    usage: 120,
    rateLimit: "30 calls/minute",
    sampleRequest: `POST /api/v1/payouts\nContent-Type: application/json\n\n{\n  "amount": 500.00,\n  "currency": "USD",\n  "recipient": "bank_123"\n}`,
    sampleResponse: `{\n  "payoutId": "pout_123",\n  "status": "pending",\n  "estimatedCompletion": "2023-06-18T14:00:00Z"\n}`,
    documentationLink: "https://docs.example.com/payouts",
    sdkLinks: [
      { language: "Python", url: "https://github.com/example/py-sdk" },
      { language: "Ruby", url: "https://github.com/example/ruby-sdk" }
    ]
  },
  {
    id: "API004",
    name: "Subscription Management",
    category: "Billing",
    description: "Create and manage recurring subscriptions",
    subscribed: false,
    pricing: "Free tier: 100 calls/month",
    status: "live",
    usage: 0,
    rateLimit: "60 calls/minute",
    sampleRequest: `POST /api/v1/subscriptions\nContent-Type: application/json\n\n{\n  "planId": "pro_monthly",\n  "customerId": "cust_123"\n}`,
    sampleResponse: `{\n  "subscriptionId": "sub_123",\n  "status": "active",\n  "nextBillingDate": "2023-07-15"\n}`,
    documentationLink: "https://docs.example.com/subscriptions",
    sdkLinks: [
      { language: "JavaScript", url: "https://github.com/example/js-sdk" },
      { language: "PHP", url: "https://github.com/example/php-sdk" }
    ]
  }
];

export default AvailableAPIs;