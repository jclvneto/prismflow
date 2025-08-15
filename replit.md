# FaceTime Pro - Facial Recognition Time Tracking System

## Overview

FaceTime Pro is a modern web application that provides facial recognition-based employee time tracking and management. The system combines AI-powered face recognition technology with traditional employee management features to create an automated attendance tracking solution. It's designed for businesses looking to modernize their time tracking systems while maintaining accurate employee records and comprehensive reporting capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using React with TypeScript, utilizing a modern component-based architecture. The application leverages:

- **React Router** (wouter) for client-side routing and navigation
- **Tanstack Query** for server state management and API data fetching
- **React Hook Form** with Zod validation for form handling and validation
- **Shadcn/ui** component library built on Radix UI primitives for consistent UI components
- **Tailwind CSS** for styling with a dark theme design system
- **Vite** as the build tool and development server

The frontend follows a modular structure with clear separation between pages, components, hooks, and utilities. The authentication system uses React Context for state management.

### Backend Architecture
The backend is implemented as a REST API using Express.js with TypeScript:

- **Express.js** server with middleware for request logging and error handling
- **RESTful API** design with clear endpoint organization
- **In-memory storage** implementation (MemStorage class) for development/prototyping
- **Drizzle ORM** configuration for PostgreSQL database integration
- **Session-based authentication** with bcrypt for password hashing
- **File upload handling** for employee photo management

### Database Design
The system uses PostgreSQL as the primary database with the following core entities:

- **Managers**: System administrators with login credentials
- **Employees**: Staff members with personal information and photo embeddings
- **Time Records**: Check-in/check-out entries with confidence scores and metadata
- **Settings**: System configuration parameters
- **Subscriptions**: Plan management and usage tracking

The schema is designed with proper relationships and includes support for facial recognition confidence scores, geolocation data, and manual entry tracking.

### Authentication & Authorization
The application implements a simple session-based authentication system:

- **Manager authentication** using email/password credentials
- **Local storage** for session persistence
- **Protected routes** using React Context and custom hooks
- **Password encryption** using bcrypt for security

### Facial Recognition System
The core feature involves camera integration and facial recognition:

- **Camera API integration** using getUserMedia for live video capture
- **Face detection simulation** with confidence scoring
- **Photo upload and processing** with quality validation
- **Embedding generation** for facial recognition matching
- **Confidence threshold** configuration for recognition accuracy

### UI/UX Design System
The interface follows a modern glassmorphism design pattern:

- **Dark theme** with custom CSS variables for consistent theming
- **Glass effect** styling using backdrop filters and transparency
- **Responsive design** supporting both desktop and mobile devices
- **Component library** based on Radix UI for accessibility
- **Icon system** using Lucide React icons

## External Dependencies

### Core Technologies
- **Node.js/npm** - Runtime and package management
- **PostgreSQL** - Primary database (configured via Drizzle)
- **Neon Database** - Serverless PostgreSQL provider (@neondatabase/serverless)

### Frontend Libraries
- **React ecosystem** - Core framework with hooks and routing
- **Radix UI** - Headless UI components for accessibility
- **Tailwind CSS** - Utility-first CSS framework
- **React Hook Form** - Form management with validation
- **Zod** - TypeScript-first schema validation

### Backend Dependencies
- **Express.js** - Web application framework
- **Drizzle ORM** - TypeScript ORM for database operations
- **bcrypt** - Password hashing and security
- **connect-pg-simple** - PostgreSQL session store

### Development Tools
- **TypeScript** - Type safety across the application
- **Vite** - Build tool and development server
- **ESBuild** - Fast JavaScript bundler for production
- **PostCSS** - CSS processing and optimization
- **Replit integration** - Development environment plugins

### Browser APIs
- **MediaDevices API** - Camera access for facial recognition
- **localStorage** - Client-side session persistence
- **File API** - Photo upload and processing