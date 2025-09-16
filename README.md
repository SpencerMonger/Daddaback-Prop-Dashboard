# Accounting App

A Quickbooks-like application for managing real estate properties, including file uploads, expense calculation, rent receipts, and P&L for multiple properties with class codes, along with a clean dashboard and metrics.

## Features

*   Upload Quickbooks files (`.qbo` format).
*   Parse and store financial transaction data.
*   Manage multiple properties with associated class codes.
*   View a dashboard with key financial metrics (Total Income, Total Expenses, Net Profit/Loss).

## Setup and Installation

1.  **Clone the repository (if applicable) or navigate to the project directory.**

2.  **Install Dependencies:**

    This project uses `npm` for dependency management. Navigate to the project root in your terminal and run:
    ```bash
    npm install
    ```

3.  **Start the Development Server:**

    To start the server in development mode (with `nodemon` for auto-restarts):
    ```bash
    npm run dev
    ```

    Alternatively, to start the server in production mode:
    ```bash
    npm start
    ```

4.  **Access the Application:**

    Open your web browser and navigate to `http://localhost:3000` (or the port specified in your `server.js` if changed).

## Usage

1.  **Property Management:** On the dashboard, you can add new properties by providing a name, address, and class code.
2.  **Upload Quickbooks Files:** Use the file upload form to select and upload your `.qbo` files. The application will parse the file and store the transactions.
3.  **View Dashboard:** The dashboard will display an overview of your financial metrics and a list of uploaded transactions.

## Project Structure

*   `package.json`: Manages project dependencies and scripts.
*   `server.js`: The backend Express.js server, handling file uploads, QBO parsing, and API endpoints for properties and transactions.
*   `public/`:
    *   `index.html`: The main HTML file for the frontend.
    *   `app.js`: Frontend JavaScript for interacting with the backend, managing properties, and displaying data.
    *   `styles.css`: Basic styling for the application.
*   `uploads/`: Directory where uploaded Quickbooks files are temporarily stored.
*   `data/`: Directory where `nedb` database files (`transactions.db`, `properties.db`) are stored. 