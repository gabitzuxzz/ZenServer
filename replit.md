# Overview

ZenLock is a secure paste sharing application that allows users to create and share password-protected text content. The application features a clean, modern web interface with administrative functionality for creating pastes and a public viewing interface for accessing them with proper authentication.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Static Site Structure**: Frontend is built as static HTML pages served from the `/public` directory
- **Multi-page Application**: Separate pages for landing (`index.html`), admin login (`admin/login.html`), admin dashboard (`admin/dashboard.html`), and paste viewing (`view/index.html`)
- **Styling Framework**: Uses Tailwind CSS via CDN for responsive, modern UI design
- **Client-side JavaScript**: Vanilla JavaScript for form handling, API communication, and dynamic content updates
- **Deployment Target**: Designed for static hosting on Netlify with backend API calls

## Backend Architecture
- **Express.js Server**: RESTful API server handling paste creation, retrieval, and authentication
- **File-based Storage**: JSON file (`pastes.json`) for persistent paste storage - simple and lightweight approach
- **Session Management**: In-memory session storage using JavaScript Set for admin authentication
- **Password Security**: bcrypt hashing for both admin credentials and paste passwords
- **CORS Support**: Cross-origin requests enabled for frontend-backend communication
- **Static File Serving**: Express serves the frontend files from `/public` directory

## Authentication & Authorization
- **Admin Authentication**: Username/password login with bcrypt-hashed credentials stored as environment variables
- **Session-based Admin Access**: Simple session management for admin dashboard access
- **Paste-level Security**: Individual password protection for each paste using bcrypt hashing
- **Environment-based Configuration**: Admin credentials configurable via environment variables with secure defaults

## Data Management
- **Paste Storage**: JSON file-based storage with auto-initialization
- **Paste Structure**: Each paste contains ID, title, content, hashed password, and creation timestamp
- **File I/O Operations**: Asynchronous file operations for reading/writing paste data
- **Data Persistence**: File-based approach ensures data survives server restarts without external database dependency

# External Dependencies

## Core Dependencies
- **express**: Web server framework for the backend API
- **bcrypt**: Password hashing and verification for security
- **cors**: Cross-origin resource sharing middleware for API access

## Frontend Dependencies
- **Tailwind CSS**: Utility-first CSS framework loaded via CDN
- **Modern Browser APIs**: Uses fetch API for HTTP requests and modern JavaScript features

## Deployment Services
- **Backend Hosting**: Designed for deployment on Render, Railway, or Heroku
- **Frontend Hosting**: Static site deployment on Netlify
- **Environment Configuration**: Uses environment variables for configuration management

## Third-party Integrations
- **Discord Community**: Integration link to Discord server (discord.gg/zenyth)
- **No External APIs**: Self-contained application without external service dependencies
- **No Database Requirements**: Uses file-based storage eliminating database setup complexity