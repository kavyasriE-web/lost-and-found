# Lost & Found Portal

A web application for reporting and matching lost and found items with AI-powered similarity matching.

## Core Features

### Authentication System
- User registration with full name, email, and password
- User login with email and password
- Session management using localStorage
- Access control - redirect unauthenticated users to login page
- Logout functionality

### Item Reporting
- Report lost items with fields: item name, category, location, date lost, description, contact information
- Report found items with identical form structure
- Store reported items in browser storage

### AI Matching System
- Automated similarity analysis between lost and found items
- Keyword-weighted comparison of item name, category, location, and description
- Similarity scoring algorithm with percentage output
- Match threshold of 75% for confirmed matches
- Display match results with similarity percentage and status

### User Interface
- Minimal, modern design with soft UI elements
- Light background with subtle gradients
- Rounded cards and buttons with hover transitions
- Calm color palette using blue, green, and soft neutrals
- Mobile-responsive layout
- Clean sans-serif typography
- Icon integration for navigation and actions

## Pages Structure

### Registration Page
- Centered card layout with form fields for user registration
- Link to login page for existing users

### Login Page
- Email and password input fields
- Navigation link to registration page

### Dashboard/Home Page
- Header with application title and logout button
- Two main action cards for reporting lost and found items
- Brief system explanation and instructions

### Report Lost Item Page
- Form for entering lost item details
- All required fields for comprehensive item description

### Report Found Item Page
- Identical form structure to lost item reporting
- Same field requirements and layout

### Match Results Page
- Clean card-based display of matching analysis
- Similarity percentage and match status
- Clear indication of confirmed matches vs. no matches

## Technical Requirements

### Data Storage
- Backend stores all reported lost and found items
- User account information and authentication data
- Match history and results

### Backend Operations
- User registration and authentication
- Store and retrieve lost item reports
- Store and retrieve found item reports
- Execute AI matching algorithm between lost and found items
- Return match results with similarity scores

### Frontend Functionality
- Form validation and submission
- Authentication state management
- Navigation and page routing
- Display match results and item listings
- Responsive design implementation

## Matching Algorithm
- Modular AI matching function for future backend integration
- Weighted similarity calculation across multiple item attributes
- Configurable match threshold system
- Detailed similarity reporting
