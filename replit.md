# Overview

Pahel is a women-only ride-sharing platform built as a full-stack web application, similar to Uber/Ola/Rapido but focused exclusively on women's safety. The platform connects female passengers with verified female drivers through a comprehensive system including emergency SOS alerts, real-time tracking, secure messaging, driver verification, and Razorpay payment integration. Built with a modern tech stack including React, TypeScript, Express.js, and PostgreSQL, the application supports multiple user roles (passengers, drivers, and admins) with role-based access control.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built with React 18 and TypeScript, utilizing a component-based architecture with shadcn/ui for the design system. The application uses Wouter for client-side routing instead of React Router, providing a lightweight navigation solution. State management is handled through TanStack Query (React Query) for server state and React hooks for local state. The styling approach combines Tailwind CSS with CSS custom properties for theming, supporting both light and dark modes.

## Backend Architecture
The server follows a RESTful API design pattern built with Express.js and TypeScript. The architecture separates concerns through distinct layers: route handlers, business logic in storage services, and database operations using Drizzle ORM. Authentication is handled through Replit's OpenID Connect integration with session-based authentication using PostgreSQL session storage. The server implements comprehensive error handling and request logging middleware.

## Database Design
The system uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes normalized tables for users, drivers, rides, ratings, payments, emergency contacts, and SOS alerts. Key design patterns include enum types for status fields, proper foreign key relationships, and indexed columns for performance. The database supports complex queries for location-based driver matching and ride tracking.

## Real-time Communication
WebSocket integration enables real-time features including live driver location updates, ride tracking, and instant messaging between passengers and drivers. The WebSocket implementation includes connection management, automatic reconnection, and message type routing for different real-time events.

## Safety and Security Features
The application implements multiple security layers including CSRF protection, secure session management, and input validation using Zod schemas. Safety features include persistent SOS buttons, emergency contact notifications, and secure payment processing through Stripe integration. All user data is validated on both client and server sides.

## Role-Based Access Control
The system supports three user roles: passengers (default), drivers, and admins. Each role has specific route access and functionality. Drivers have additional verification requirements and can manage their online status and location. Admins have access to system-wide management capabilities.

# External Dependencies

## Payment Processing
- **Razorpay**: Integrated for secure payment processing, supporting Indian payment methods including UPI, cards, net banking, and wallets
- **Razorpay Checkout**: Used for secure payment form handling on the frontend with JavaScript SDK integration

## Database and Hosting
- **Neon Database**: PostgreSQL hosting service for scalable database management
- **WebSocket (ws)**: Real-time communication for live tracking and messaging

## Authentication
- **Replit Authentication**: OpenID Connect integration for user authentication and session management
- **connect-pg-simple**: PostgreSQL session store for server-side session management

## Frontend Libraries
- **Radix UI**: Accessible component primitives for building the UI component library
- **Tailwind CSS**: Utility-first CSS framework for styling
- **TanStack Query**: Server state management and data fetching
- **React Hook Form**: Form handling with validation
- **Zod**: Schema validation for type-safe data handling

## Development Tools
- **Vite**: Build tool and development server with hot module replacement
- **TypeScript**: Type safety across the entire application
- **ESBuild**: Fast JavaScript bundler for production builds

## Map Integration
The application is prepared for Google Maps integration for location services, driver tracking, and route planning, though the current implementation uses mock map components.