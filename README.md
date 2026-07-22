# NestJS One-to-One Chat Backend

## Overview

This project is a backend for a one-to-one real-time chat application
built with **NestJS**, **TypeORM**, **MySQL**, **JWT Authentication**,
and **Socket.IO**.

It provides secure authentication, real-time messaging, message
persistence, user management, and message status tracking.

------------------------------------------------------------------------

## Tech Stack

-   NestJS
-   TypeScript
-   MySQL
-   TypeORM
-   Socket.IO (WebSockets)
-   JWT Authentication
-   bcrypt
-   Postman (API Testing)

------------------------------------------------------------------------

## Implemented Features

### Authentication

-   User Registration
-   User Login
-   JWT Access Token Authentication
-   Refresh Token Support
-   Secure Logout

### User Management

-   Search Users
-   Get User Profile
-   Update User Profile
-   Change Password

### Real-Time Chat

-   JWT-protected WebSocket connections
-   User-to-Socket mapping
-   One-to-One messaging
-   Automatic conversation creation
-   Message persistence in MySQL

### Message History

-   Fetch message history for a conversation
-   Pagination support

### Message Status

-   SENT
-   DELIVERED
-   READ

------------------------------------------------------------------------

## Project Structure

    src/
    ├── auth/
    ├── users/
    ├── conversations/
    ├── messages/
    ├── chat/
    ├── common/
    └── app.module.ts

------------------------------------------------------------------------

## Installation

``` bash
npm install
```

Create a `.env` file:

``` env
DB_HOST=
DB_PORT=
DB_USERNAME=
DB_PASSWORD=
DB_NAME=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES_IN=
JWT_REFRESH_EXPIRES_IN=
```

Run the application:

``` bash
npm run start:dev
```

------------------------------------------------------------------------

## Database

The project uses MySQL with TypeORM.

Main tables:

-   users
-   conversations
-   messages

------------------------------------------------------------------------

## WebSocket Events

### Client → Server

-   `sendMessage`
-   `markAsRead`

### Server → Client

-   `receiveMessage`
-   `messageSent`
-   `messageDelivered`
-   `messageRead`

------------------------------------------------------------------------

## Authentication

REST APIs are protected using JWT.

WebSocket connections require a valid JWT Access Token during the socket
handshake.

------------------------------------------------------------------------

## Future Enhancements

The following features are planned but are **not implemented**:

-   Conversation list API
-   Swagger documentation
-   Global exception filters
-   Logging
-   Unit and integration tests

------------------------------------------------------------------------

## Author

Aviral Mishra
