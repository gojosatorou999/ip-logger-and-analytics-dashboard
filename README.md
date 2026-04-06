# 🛡️ IP Logger API & Analytics Dashboard

A professional, high-performance backend solution for logging incoming request IP addresses with a stunning modern glassmorphic dashboard for real-time visualization.

## 🚀 Features

- **Real-time IP Logging**: Captures IP, method, endpoint, and user agent for every incoming request.
- **SQLite Persistence**: Efficient local storage using SQLite3.
- **Advanced Filtering**: Filter logs by IP address or specific calendar dates.
- **Visual Analytics**: Interactive dashboard with glassmorphism and real-time stats.
- **RESTful API**: Clean JSON endpoints for integration.

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Frontend**: Vanilla HTML5, CSS3 (Custom Glassmorphism), Modern Javascript (ES6+)
- **Icons**: Font Awesome 6.x
- **Fonts**: Google Fonts (Outfit & JetBrains Mono)

## 📦 API Endpoints

### 1. View Logs
`GET /api/logs`
- **Query Params**:
  - `ip` (optional): Filter results by IP address (partial matches supported).
  - `date` (optional): Filter results by YYYY-MM-DD format.
- **Response**: Returns a JSON object with an array of logs.

### 2. View Statistics
`GET /api/stats`
- **Response**: Returns JSON containing `totalLogs`, `uniqueIps`, and `topIp`.

## ⚙️ Logging Mechanism

The system uses a custom Express middleware that intercepts every request. It extracts:
- `req.ip` or `x-forwarded-for` (header) for the client IP.
- `req.method` (GET, POST, etc.)
- `req.originalUrl` (The endpoint hit)
- `user-agent` (Browser/Device information)

Logs are non-blocking; the request continues immediately after the asynchronous database write is triggered.

## 🏃 How to Run

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Server**:
   ```bash
   node index.js
   ```

3. **Access Dashboard**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📄 License

MIT License. Designed for high-performance monitoring.
