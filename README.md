# 🎬 Null_Tube – Full Stack Web Application

A full-stack YouTube-like web application built using **React + Vite + Tailwind CSS** for the frontend and **Node.js + Express + MongoDB** for the backend.

This project allows users to register, log in, view profiles, upload and manage videos, and interact with videos through likes, comments, subscriptions, playlists, and sharing.

---

## 📑 Table of Contents

- [✨ Features](#-features)
- [🛠 Tech Stack](#-tech-stack)
- [⚙️ Complete Local Setup Guide](#️-complete-local-setup-guide)
  - [Prerequisites](#prerequisites)
  - [Step 1: Clone the Repository](#step-1-clone-the-repository)
  - [Step 2: Backend Setup](#step-2-backend-setup)
  - [Step 3: Frontend Setup](#step-3-frontend-setup)
- [🔐 Authentication Flow](#-authentication-flow)
- [🔗 API Integration](#-api-integration)
- [🎨 UI & Styling](#-ui--styling)
- [🔒 Security](#-security)
- [🚀 Future Enhancements](#-future-enhancements)

---

## ✨ Features

### 🔐 Authentication
- User registration
- User login using JWT authentication
- Protected routes for authenticated users

### 👤 User Profile
- View user details
- Subscriber count display
- Video management actions

### 📹 Video Management
- Publish video with thumbnail
- Get all videos
- Get video by ID
- Update video details
- Toggle publish/unpublish status
- Delete video

### ▶️ Video Interaction
- Watch videos
- Like / unlike videos
- Comment system
- Playlist add/remove
- Share video (tweet)

---

## 🛠 Tech Stack

### Frontend
- ⚛️ React (Vite)
- 🎨 Tailwind CSS
- 🔄 Axios
- 🌐 React Router DOM

### Backend
- 🟢 Node.js
- 🚀 Express.js
- 🍃 MongoDB (Mongoose)
- 🔐 JWT Authentication
- 📦 Multer
- ☁️ Cloudinary

---

## ⚙️ Complete Local Setup Guide

Everything required to run this project locally is explained below.

---

### Prerequisites

Make sure the following are installed on your system:

- Node.js (v18 or later)
- npm
- MongoDB (local or MongoDB Atlas)
- Git

---

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```
### Step 2: Backend Setup

1. Move into the backend folder:

```bash
cd backend
```
2. Install backend dependencies:

```bash
npm install
```
3. Configure your .env's

4. Make sure MongoDB is running :
   - Local MongoDB service or
   - MongoDB Atlas connection string in MONGO_URI

5. Start the Backend server :

```bash
npm run start
```
### Step 3: Frontend Setup

1. open a new terminal and move to the frontend folder:
```bash
cd frontend
```
2. Install forntend dependencies:
```bash
npm install
```
3. Start the frontend development Server:
```bash
npm run dev
```

## 🔐 Authentication Flow :

1. User registers using the Register page

2. User logs in using the Login page

3. Backend returns a JWT token

4. Token is stored in localStorage

5. Token is sent with every protected API request

6. User gains access to Profile and Video features

## 🔗 API Integration :

1. Axios is used for all API requests

2. JWT token is automatically attached to request headers

3. All protected routes require authentication

4. Backend authorization is handled using middleware

## 🎨 UI & Styling :

1. Fully responsive design

2. Tailwind CSS utility-first styling

3. Clean modern UI

4. Smooth hover and interaction effects

## 🔒 Security :

1. JWT-based authentication

2. Protected frontend routes

3. Secured backend APIs

4. Environment variables for secrets

5. File upload validation

## 🚀 Future Enhancements :

1. Video recommendations

2. Search functionality

3. Notification system

4. Live streaming

5. Admin dashboard

