# SocialFeed — Mini Social Post Application

A full-stack social media feed application built with React, Node.js, Express, and MongoDB.

## 🚀 Features

- **Authentication** — Signup & Login with JWT tokens
- **Create Posts** — Text, image, or both (images via Cloudinary)
- **Public Feed** — See all posts from all users, newest first
- **Like Posts** — Toggle likes, count updates instantly
- **Comment** — Add comments, stored with username and timestamp
- **Delete Posts** — Authors can delete their own posts
- **Infinite Scroll** — Paginated feed with IntersectionObserver
- **Responsive** — Works on mobile and desktop

---

## 📁 Project Structure

```
socialapp/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js           # MongoDB connection
│   │   │   └── cloudinary.js   # Cloudinary + Multer setup
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT protect middleware
│   │   ├── models/
│   │   │   ├── User.js         # User collection schema
│   │   │   └── Post.js         # Post collection schema
│   │   ├── routes/
│   │   │   ├── auth.js         # /api/auth routes
│   │   │   └── posts.js        # /api/posts routes
│   │   └── index.js            # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── axios.js        # Axios instance with interceptors
    │   ├── components/
    │   │   ├── CreatePost.js   # Post creation form
    │   │   ├── PostCard.js     # Individual post with like/comment
    │   │   └── UserAvatar.js   # Avatar with color initials
    │   ├── context/
    │   │   └── AuthContext.js  # Global auth state
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── SignupPage.js
    │   │   └── FeedPage.js
    │   ├── App.js              # Routes + MUI theme
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## 🛠️ Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | React.js, MUI (Material UI) |
| Backend   | Node.js, Express        |
| Database  | MongoDB (Atlas)         |
| Auth      | JWT + bcryptjs          |
| Images    | Cloudinary              |
| Deploy FE | Vercel / Netlify        |
| Deploy BE | Render                  |

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier is fine)
- Cloudinary account (free tier is fine)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/socialapp.git
cd socialapp
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/socialapp
JWT_SECRET=any_long_random_string_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:3000
```

```bash
npm run dev   # starts with nodemon on port 5000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

```bash
npm start     # starts on port 3000
```

---

## 🌐 Deployment

### MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Add a database user and whitelist `0.0.0.0/0`
3. Copy the connection string to `MONGODB_URI`

### Cloudinary
1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Get your Cloud Name, API Key, and API Secret from the dashboard

### Backend → Render
1. Push code to GitHub
2. Create a new Web Service on [render.com](https://render.com)
3. Set Root Directory to `backend`
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add all env variables from `.env`

### Frontend → Vercel
1. Go to [vercel.com](https://vercel.com) and import your repo
2. Set Root Directory to `frontend`
3. Add environment variable:
   - `REACT_APP_API_URL` = `https://your-render-backend.onrender.com/api`

---

## 📡 API Endpoints

### Auth
| Method | Endpoint        | Auth | Description      |
|--------|----------------|------|-----------------|
| POST   | /api/auth/signup | ❌  | Create account  |
| POST   | /api/auth/login  | ❌  | Login           |
| GET    | /api/auth/me     | ✅  | Get current user |

### Posts
| Method | Endpoint                        | Auth | Description         |
|--------|--------------------------------|------|---------------------|
| GET    | /api/posts?page=1&limit=10     | ❌   | Get paginated feed  |
| POST   | /api/posts                     | ✅   | Create post         |
| DELETE | /api/posts/:id                 | ✅   | Delete own post     |
| POST   | /api/posts/:id/like            | ✅   | Toggle like         |
| POST   | /api/posts/:id/comment         | ✅   | Add comment         |
| DELETE | /api/posts/:id/comment/:cId    | ✅   | Delete own comment  |

---

## 🗄️ MongoDB Collections

Only **2 collections** as required:

**users** — `username, email, password (hashed), avatar, bio, createdAt`

**posts** — `author (ref User), content, imageUrl, imagePublicId, likes[] (user IDs), comments[] (user, username, text, createdAt), createdAt`

---

## 🏆 Bonus Features Implemented

- ✅ Clean, modern UI inspired by social apps
- ✅ Fully responsive (mobile + desktop)
- ✅ Infinite scroll pagination
- ✅ Reusable components (UserAvatar, PostCard, CreatePost)
- ✅ Code comments throughout
- ✅ Optimistic UI updates on like/comment
- ✅ JWT auth with auto token refresh interceptor
- ✅ Image upload with preview and size validation
- ✅ Character counter for post text
