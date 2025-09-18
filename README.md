# Stocky Backend

## Project Overview
Stocky is a backend system where users earn shares of Indian stocks (e.g., RELIANCE, TCS, Infosys) as rewards for actions like onboarding, referrals, or trading milestones. The backend supports reward tracking, ledger entries, and portfolio valuation.

---

## Features
- Record reward events (`POST /reward`)
- Get today's stock rewards (`GET /today-stocks/:userId`)
- Get historical INR values (`GET /historical-inr/:userId`)
- Get user stats (`GET /stats/:userId`)
- Get full portfolio (`GET /portfolio/:userId`)
- Handles duplicates, ledger adjustments, price API downtime

---

## Installation

1. **Clone the repository**
```bash
git clone https://github.com/<your-username>/stocky-backend.git
cd stocky-backend
Install dependencies

bash
Copy code
npm install
Create .env file using .env.example

env
Copy code
MONGO_URI=<your_mongodb_connection_string>
PORT=3000
Start the server

bash
Copy code
node index.js
Server will start on http://localhost:3000.

API Endpoints
1. POST /reward
Record a reward event.

Request Body

json
Copy code
{
  "userId": "USER_ID",
  "stockSymbol": "RELIANCE",
  "shares": 2.5,
  "rewardType": "referral",
  "timestamp": "2025-09-18T12:00:00Z",
  "eventId": "evt-abc123"
}
Response

json
Copy code
{
  "success": true,
  "message": "Reward recorded",
  "ledgerEntryId": "LEDGER_ID"
}
2. GET /today-stocks/:userId
Returns all stock rewards for today.

Response

json
Copy code
{
  "userId": "USER_ID",
  "date": "2025-09-18",
  "stocks": [
    { "stockSymbol": "RELIANCE", "shares": 2.5 }
  ]
}
3. GET /historical-inr/:userId
Returns historical INR value per day.

Response

json
Copy code
{
  "userId": "USER_ID",
  "historical": [
    { "date": "2025-09-18", "inrValue": 7567.50 }
  ]
}
4. GET /stats/:userId
Returns today’s shares + current portfolio INR value.

Response

json
Copy code
{
  "userId": "USER_ID",
  "todayShares": { "RELIANCE": 2.5 },
  "portfolioValueInr": 7567.50
}
5. GET /portfolio/:userId
Returns portfolio holdings per stock.

Response

json
Copy code
{
  "userId": "USER_ID",
  "portfolio": [
    { "stockSymbol": "RELIANCE", "shares": 2.5, "currentPriceInr": 3000, "inrValue": 7500 }
  ],
  "totalInrValue": 7500
}
Sample Users and Data
You can create a test user in MongoDB:

bash
Copy code
use stocky
db.users.insertOne({ name: "Test User", email: "test@example.com" })
Deployment
Backend can be deployed on Render / Railway / Heroku

Set environment variables (MONGO_URI, PORT) in platform settings

Use the public URL for Postman testing

Notes
Ledger supports negative entries for refunds/adjustments

Duplicate rewards blocked using eventId

Fractional shares and precise INR amounts supported

Stock price updates can be simulated or fetched hourly

yaml
Copy code

---

You just need to **create a file named `README.md`** and paste all this content in it.  

If you want, I can now **write the `.env.example` file content** and **Postman collection JSON** so your submission is fully ready.  

Do you want me to do that next?
