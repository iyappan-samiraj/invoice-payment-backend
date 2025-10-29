# Invoice Payment Backend

A backend application for managing invoices and payments, built with Node.js, TypeScript, Express, and PostgreSQL. It follows Domain-Driven Design (DDD) and Clean Architecture principles.

## Features

*   **Domain-Driven Design:** Clear separation of concerns using DDD concepts (Entities, Value Objects, Services, Repositories, Use Cases).
*   **Clean Architecture:** Layers for Domain, Application, Infrastructure, and Interfaces.
*   **RESTful API:** Exposes endpoints for managing invoices and payments.
*   **Data Validation:** Input validation using Joi.
*   **Error Handling:** Specific domain error classes.
*   **Automatic Number Generation:** Invoice numbers and Payment references can be auto-generated.
*   **CRUD Operations:** Full Create, Read, Update, Delete functionality for Invoices and Payments.
*   **Payment Reconciliation:** Payments reduce invoice balances and update invoice statuses.
*   **List Endpoints:** Paginated, searchable, and sortable list endpoints for Invoices and Payments.
*   **Linting:** ESLint configured for TypeScript.
*   **Pre-commit Hooks:** Husky configured to run linting before commits.

## Prerequisites

*   Node.js (version 18.x or later recommended)
*   npm (or yarn)
*   PostgreSQL (version 12 or later recommended)

## Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/iyappan-samiraj/invoice-payment-backend
    cd invoice-payment-backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # Or if using yarn
    # yarn install
    ```

3.  **Set up environment variables:**
    *   Copy the `.env.example` file (or create a new one) to `.env` in the root directory:
        ```bash
        cp .env.example .env # If .env.example exists
        # Or create .env manually
        ```
    *   Edit the `.env` file and add your PostgreSQL connection details and other configuration:
        ```env
        # Server Configuration
        PORT=3001

        # PostgreSQL Database Configuration
        DB_HOST=localhost
        DB_PORT=5432
        DB_USER=your_postgres_username
        DB_PASSWORD=your_postgres_password
        DB_NAME=invoice_payment_db

        # Add other environment variables as needed
        ```

## Running the Application

1.  **Ensure PostgreSQL is running** and accessible using the credentials in your `.env` file.
2.  **Start the application in development mode:**
    This command will automatically compile TypeScript on the fly using `ts-node` and restart the server on file changes using `nodemon`.
    ```bash
    npm run dev
    # Or if using yarn
    # yarn dev
    ```
    The server will start on `http://localhost:<PORT>` (default is `http://localhost:3001`).

    *Note: The application will attempt to create the database and tables if they do not exist upon startup (using the logic in `src/config/dbSetup.ts`). Ensure the `DB_USER` has sufficient privileges to create databases and tables.*

3.  **For production:**
    *   First, build the project:
        ```bash
        npm run build
        # Or if using yarn
        # yarn build
        ```
        This compiles the TypeScript code into JavaScript in the `dist/` directory.
    *   Then, run the compiled JavaScript code:
        ```bash
        npm start
        # Or if using yarn
        # yarn start
        ```
        Ensure your `NODE_ENV` environment variable is set to `production` (e.g., in your `.env` file or deployment environment).

## Linting

The project uses ESLint for code quality checks.

*   **Check for linting errors:**
    ```bash
    npm run lint
    # Or if using yarn
    # yarn lint
    ```
*   **Check for linting errors and attempt to fix automatically fixable ones:**
    ```bash
    npm run lint:fix
    # Or if using yarn
    # yarn lint:fix
    ```

## Pre-commit Hooks (Husky & Lint-staged)

Husky is configured to run `lint` before each commit. This ensures that only linted code is committed.

*   When you run `git commit`, Husky will trigger `lint`.
*   `lint` will run `eslint --fix` on the files you have staged for the commit.
*   Any automatically fixable issues will be corrected, and the fixed files will be included in the commit.
*   If there are unfixable linting errors, the commit will be aborted.

## Postman Collection

A Postman collection file (`InvoicePaymentAPI_Corrected.postman_collection.json`) is included in the repository root. You can import this file into Postman to easily test the API endpoints.

1.  Open Postman.
2.  Go to the "Collections" tab.
3.  Click the "Import" button.
4.  Select the `InvoicePaymentAPI_Corrected.postman_collection.json` file.
5.  In Postman, edit the `baseUrl` variable in the collection settings to match your server's address (e.g., `http://localhost:3001`).
6.  You can now use the imported requests to interact with your API.

## Project Structure
```invoice-payment-backend/
├── src/
│ ├── shared/ # Shared domain concepts (Entity, ValueObject, UseCase, Money, Errors)
│ ├── invoices/ # Invoice subdomain
│ │ ├── domain/ # Domain entities, value objects, repositories, services
│ │ ├── application/ # Use cases, DTOs, mappers
│ │ └── infrastructure/ # Repository implementations, database setup
│ ├── payments/ # Payment subdomain (similar structure to invoices)
│ │ ├── domain/
│ │ ├── application/
│ │ └── infrastructure/
│ ├── interfaces/ # API layer (Express routes, server setup)
│ │ └── api/
│ │ ├── middleware/ # Validation middleware
│ │ └── routes/ # Route definitions
│ ├── config/ # Configuration files (database, etc.)
│ └── index.ts # Application entry point
├── dist/ # Compiled JavaScript output (after npm run build)
├── tests/ # Test files (if any)
├── .env # Environment variables (not committed)
├── .env.example # Example environment variables file
├── .eslintrc.js # ESLint configuration
├── .gitignore # Files and directories ignored by Git
├── .husky/ # Husky hook scripts
├── .lintstagedrc # Lint-staged configuration
├── package.json # Project metadata and scripts
├── tsconfig.json # TypeScript compiler options
└── README.md # This file```