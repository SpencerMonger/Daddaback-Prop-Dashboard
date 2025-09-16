# Architecture Overview - Accounting App

This document outlines the architecture of the Accounting App, a Quickbooks-like application designed for managing real estate properties. The application consists of a Node.js/Express backend and a Next.js/React frontend, interacting via a RESTful API.

## 1. Project Structure

The project is structured as a monorepo, with the main application living at the root and a dedicated workspace for the frontend:

-   `/` (Root): Contains the backend server (`server.js`), `package.json` for global dependencies and scripts, and data storage.
-   `real-estate-dashboard/`: This is a Next.js workspace containing the frontend application.
-   `uploads/`: Directory for temporarily storing uploaded QBO files.
-   `data/`: Directory for NeDB database files (`transactions.db`, `properties.db`, `invoices.db`).

## 2. Backend (Node.js/Express)

The backend is an Express.js application, implemented as an ES Module, primarily responsible for:

-   **File Uploads**: Handles `.qbo` file uploads using `multer`.
-   **QBO Parsing**: Parses uploaded QBO files using the `@quandis/qbo4.documents` library.
-   **Data Storage**: Utilizes **NeDB** (a lightweight embedded database) for persistent storage.
    -   `transactions.db`: Stores parsed QBO transaction data and normalized manual invoices.
    -   `properties.db`: Stores real estate property details.
    -   `invoices.db`: Stores manually entered invoice data.
-   **API Endpoints**: Provides a RESTful API for all functionalities:
    -   `POST /upload`: Uploads and parses a QBO file, then stores the transactions.
    -   `GET /transactions`: Retrieves all transactions (QBO and manual invoices).
    -   `POST /invoices`: Adds a new manual invoice.
    -   `GET /properties`: Retrieves all properties.
    -   `POST /properties`: Adds a new property.
-   **Directory Management**: Ensures the `uploads/` and `data/` directories exist on startup.
-   **CORS Handling**: Configured to handle Cross-Origin Resource Sharing for frontend requests.

**Key Technologies:**
-   **Express.js**: Web application framework.
-   **Multer**: Middleware for handling `multipart/form-data` for file uploads.
-   **NeDB**: Embedded database for local data storage.
-   **@quandis/qbo4.documents**: Library for parsing QBO file formats.
-   **uuid**: Library for generating UUIDs.
-   **cors**: Middleware for enabling CORS.

## 3. Frontend (Next.js/React)

The frontend is a Next.js application, located in the `real-estate-dashboard/` workspace, responsible for:

-   **User Interface**: Provides an interactive dashboard for managing properties, uploading QBO files, viewing transactions, and adding manual invoices.
-   **API Interaction**: Communicates with the **Node.js/Express backend** for all data operations.
-   **Routing**: Handles client-side routing using Next.js's file-system based router.
-   **State Management**: Manages application state, likely using React hooks and context, or a similar pattern.
-   **Styling**: Uses Tailwind CSS (inferred from `package.json` and `postcss.config.mjs`).

**Key Technologies:**
-   **Next.js**: React framework for building full-stack web applications, enabling server-side rendering and static site generation.
-   **React**: JavaScript library for building user interfaces.
-   **Tailwind CSS**: A utility-first CSS framework for rapidly styling.

## 4. Data Flow and Interactions

1.  **User Interaction**: A user interacts with the Next.js frontend (e.g., uploads a QBO file, adds a property, views transactions).
2.  **Frontend to Backend**: The frontend makes API requests to the Express.js backend for all data operations (QBO uploads, fetching transactions, managing properties and invoices).
    -   For example, fetching transactions involves a `GET` request to `${BASE_URL}/transactions`.
3.  **Backend Processing**: The Express.js backend processes these requests:
    -   It uses Multer to store uploaded files and `@quandis/qbo4.documents` to parse QBO content.
    -   It interacts with NeDB to store, retrieve, and update transaction, property, and invoice data.
    -   CORS middleware ensures requests from the frontend are allowed.
4.  **Backend to Frontend**: The Express backend sends responses (e.g., JSON data, success/error messages) back to the frontend.
5.  **Frontend Rendering**: The frontend receives data from the Express backend and updates the UI accordingly, displaying transaction lists, property details, and financial metrics.

## 5. Development and Deployment

-   **Development**:
    -   `npm install`: Installs all dependencies in the root and workspace.
    -   `npm start`: Concurrently starts both the Node.js backend (`node server.js`) and the Next.js frontend (`npm --workspace=./real-estate-dashboard run dev`).
-   **Production**:
    -   `npm run build --workspace real-estate-dashboard`: Builds the Next.js frontend for production.
    -   `npm run start:backend`: Starts the Node.js backend.
    -   `npm run start --workspace real-estate-dashboard`: Starts the Next.js production server.

This architecture provides a modular and scalable approach, leveraging NeDB for local data storage and an Express.js backend for handling business logic and API requests, with a Next.js frontend for a rich user experience.