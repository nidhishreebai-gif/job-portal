# Job Portal System - Complete Documentation

## 📋 Project Overview

A full-stack Internship & Job Portal application that connects job seekers with companies. Users can register, view jobs, apply for positions, and track applications. Admins can post and manage job listings.

**Technology Stack:**
- Frontend: React, React Router, Axios, CSS3
- Backend: Node.js, Express.js, MongoDB
- Authentication: JWT (JSON Web Tokens), bcryptjs
- Database: MongoDB Atlas

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (React)                       │
│  ┌──────────────┬──────────────┬────────────────────┐   │
│  │  Login/Reg   │   Jobs Page  │  Dashboard         │   │
│  │  (JWT Token) │  (Job List)  │  (Applications)    │   │
│  └──────────────┴──────────────┴────────────────────┘   │
└────────────────────────┬────────────────────────────────┘
                         │ (HTTP/REST API)
                         ▼
┌─────────────────────────────────────────────────────────┐
│              Backend (Node.js/Express)                   │
│  ┌──────────────┬──────────────┬────────────────────┐   │
│  │  Auth Routes │ Job Routes   │  App Routes        │   │
│  │  (Register   │  (CRUD)      │  (Apply, View)     │   │
│  │   Login)     │              │                    │   │
│  └──────────────┴──────────────┴────────────────────┘   │
│              ▲                                           │
│              │ (Mongoose ODM)                           │
│              ▼                                           │
│  ┌──────────────┬──────────────┬────────────────────┐   │
│  │ User Schema  │ Job Schema   │  Application Schema│   │
│  └──────────────┴──────────────┴────────────────────┘   │
└────────────────────────┬────────────────────────────────┘
                         │ (Network)
                         ▼
┌─────────────────────────────────────────────────────────┐
│         MongoDB Atlas (Cloud Database)                   │
│  ┌──────────────┬──────────────┬────────────────────┐   │
│  │  Users       │  Jobs        │  Applications      │   │
│  │  Collection  │  Collection  │  Collection        │   │
│  └──────────────┴──────────────┴────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## 📊 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed with bcryptjs),
  skills: [String],
  createdAt: Date
}
```

### Jobs Collection
```javascript
{
  _id: ObjectId,
  title: String,
  company: String,
  description: String,
  skills_required: [String],
  salary: String,
  location: String,
  createdAt: Date
}
```

### Applications Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (ref: User),
  job_id: ObjectId (ref: Job),
  status: String (pending, accepted, rejected),
  appliedAt: Date
}
```

## 🔌 API Endpoints

### Authentication APIs

#### 1. Register User
```
POST /api/register
Content-Type: application/json

Request Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "skills": "JavaScript,React,Node.js"
}

Response Success (200):
{
  "message": "Registered successfully",
  "userId": "507f1f77bcf86cd799439011"
}

Response Error (400):
{
  "message": "Email already registered"
}
```

#### 2. Login User
```
POST /api/login
Content-Type: application/json

Request Body:
{
  "email": "john@example.com",
  "password": "SecurePass123"
}

Response Success (200):
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "skills": ["JavaScript", "React"]
  }
}

Response Error (400):
{
  "message": "Invalid password"
}
```

#### 3. Get User Profile
```
GET /api/profile
Headers: Authorization: Bearer <JWT_TOKEN>

Response Success (200):
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john@example.com",
  "skills": ["JavaScript", "React"],
  "createdAt": "2026-03-28T10:00:00.000Z"
}
```

### Job APIs

#### 1. Get All Jobs
```
GET /api/jobs

Response Success (200):
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Senior React Developer",
    "company": "Google",
    "description": "Build amazing products...",
    "skills_required": ["React", "JavaScript"],
    "salary": "$150,000 - $200,000",
    "location": "Mountain View, CA",
    "createdAt": "2026-03-28T10:00:00.000Z"
  },
  ...
]
```

#### 2. Get Single Job
```
GET /api/jobs/:jobId

Response Success (200):
{
  "_id": "507f1f77bcf86cd799439012",
  "title": "Senior React Developer",
  "company": "Google",
  ...
}
```

#### 3. Post New Job (Authenticated)
```
POST /api/jobs
Headers: Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
  "title": "Full Stack Developer",
  "company": "Microsoft",
  "description": "Build next-gen applications...",
  "skills_required": "JavaScript,React,Node.js",
  "salary": "$120,000 - $180,000",
  "location": "Seattle, WA"
}

Response Success (200):
{
  "message": "Job posted successfully",
  "job": {
    "_id": "507f1f77bcf86cd799439013",
    "title": "Full Stack Developer",
    ...
  }
}
```

#### 4. Delete Job (Authenticated)
```
DELETE /api/jobs/:jobId
Headers: Authorization: Bearer <JWT_TOKEN>

Response Success (200):
{
  "message": "Job deleted successfully"
}
```

### Application APIs

#### 1. Apply for Job (Authenticated)
```
POST /api/apply
Headers: Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
  "job_id": "507f1f77bcf86cd799439012"
}

Response Success (200):
{
  "message": "Application submitted successfully",
  "application": {
    "_id": "507f1f77bcf86cd799439014",
    "user_id": "507f1f77bcf86cd799439011",
    "job_id": "507f1f77bcf86cd799439012",
    "status": "pending",
    "appliedAt": "2026-03-28T10:00:00.000Z"
  }
}

Response Error (400):
{
  "message": "You already applied for this job"
}
```

#### 2. Get User Applications (Authenticated)
```
GET /api/applications
Headers: Authorization: Bearer <JWT_TOKEN>

Response Success (200):
[
  {
    "_id": "507f1f77bcf86cd799439014",
    "user_id": "507f1f77bcf86cd799439011",
    "job_id": {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Senior React Developer",
      "company": "Google",
      ...
    },
    "status": "pending",
    "appliedAt": "2026-03-28T10:00:00.000Z"
  },
  ...
]
```

## 🔐 Authentication Flow

```
1. User Registration
   ├─ Form Input: name, email, password, skills
   ├─ Validation: Email uniqueness check
   ├─ Password Hashing: bcryptjs (salt rounds: 10)
   ├─ Create User: Save to MongoDB
   └─ Response: User ID

2. User Login
   ├─ Form Input: email, password
   ├─ Find User: Query MongoDB by email
   ├─ Password Comparison: bcryptjs.compare()
   ├─ Token Generation: JWT with userId + email
   ├─ Token Storage: localStorage (frontend)
   └─ Response: Token + User Data

3. Protected Routes
   ├─ Extract Token: From Authorization header
   ├─ Verify Token: JWT verification
   ├─ Extract userId: From decoded token
   ├─ Attach to request: req.userId
   └─ Proceed: Next middleware/route
```

## 🎨 Frontend Architecture

### Components
```
App.js
├── Navbar.js (persistent)
└── Routes
    ├── /                → Login.js
    ├── /register        → Register.js
    ├── /jobs            → Jobs.js
    └── /dashboard       → Dashboard.js
```

### State Management
- **localStorage**: JWT token and user info
- **React State**: Form inputs, loading states, error messages
- **Axios**: HTTP requests with interceptors

### Pages

#### 1. Login Page (/login)
- Email and password input fields
- Form validation
- Error message display
- Loading state with spinner
- Link to register page
- Stores token and user info in localStorage

#### 2. Register Page (/register)
- Name, email, password, skills input fields
- Form validation
- Error and success messages
- Loading state
- Link to login page
- Splits skills by comma

#### 3. Jobs Page (/jobs)
- Displays all available jobs in grid
- Each job card shows:
  - Title, company, location
  - Description, salary
  - Required skills as tags
  - "Apply Now" button
- Post Job form (for authenticated users)
  - Can add new jobs
  - Form validation
- Shows "Applied" status for already applied jobs
- Prevents duplicate applications

#### 4. Dashboard Page (/dashboard)
- Protected route (redirects if not logged in)
- User Profile Section:
  - Name, email, joining date
  - Skills list
- Applications Section:
  - All submitted applications
  - Job details and application date
  - Status: pending/accepted/rejected
- Statistics:
  - Total applications
  - Pending count
  - Accepted count
  - Rejected count

## 🎨 UI/UX Features

### Design System
- **Color Scheme:**
  - Primary: #667eea (soft purple)
  - Secondary: #764ba2 (deep purple)
  - Background: Gradient (135deg)
  - Text: #333 (dark gray)

- **Typography:**
  - Font: Segoe UI, Inter, system fonts
  - Sizes: 0.8rem to 1.8rem
  - Weight: 400, 500, 600

- **Components:**
  - Cards with hover effects
  - Gradient buttons
  - Form inputs with focus states
  - Loading spinners
  - Alert messages
  - Modal forms

### Responsive Design
```
Desktop  (1200px+)
├── 3-column job grid
├── Side-by-side layouts
└── Full navigation bar

Tablet   (768px - 1199px)
├── 2-column job grid
├── Stacked layouts
└── Adjusted spacing

Mobile   (< 768px)
├── 1-column job grid
├── Full-width forms
├── Hamburger menu style
└── Touch-friendly buttons
```

## 🚀 Deployment Architecture

### Frontend Deployment (Vercel)
```
Repository (GitHub)
    ↓
Vercel CI/CD
    ↓
Build: npm run build
    ↓
Deploy to CDN
    ↓
Live URL: https://job-portal.vercel.app
```

### Backend Deployment (Render/Railway)
```
Repository (GitHub)
    ↓
Render CI/CD
    ↓
Install: npm install
    ↓
Start: npm start
    ↓
Environment Variables: MONGO_URI, JWT_SECRET
    ↓
Live URL: https://job-portal-api.onrender.com
```

### Database (MongoDB Atlas)
- Already hosted in cloud
- No migration needed
- Connection string: mongodb+srv://...

## 🔒 Security Features

1. **Password Security:**
   - Hashing: bcryptjs (10 salt rounds)
   - Never stored in plain text
   - Compared using bcryptjs.compare()

2. **Authentication:**
   - JWT tokens with expiration (24 hours)
   - Tokens sent via Authorization header
   - Verification on protected routes

3. **Data Validation:**
   - Email uniqueness check
   - Required field validation
   - Input sanitization

4. **API Security:**
   - CORS enabled for frontend domain
   - Protected endpoints require JWT
   - Error messages don't leak sensitive info

## 🧪 Testing Scenarios

### Happy Path Flow
1. Register new user → Success
2. Login with credentials → Get JWT token
3. View jobs page → See all jobs
4. Apply for job → Add application
5. Open dashboard → View applied jobs
6. Logout → Clear token

### Error Handling
- Duplicate email registration → Error message
- Wrong password login → Error message
- Duplicate job application → Error message
- Expired token → Redirect to login
- Network error → Error message with retry

## 📈 Performance Optimization

- **Frontend:**
  - Code splitting with React Router
  - Lazy loading of components
  - CSS optimization
  - Image optimization

- **Backend:**
  - Database indexing on _id and email
  - Efficient queries with populate()
  - Error handling to prevent crashes

## 🔄 User Workflows

### Job Seeker Workflow
```
Register → Login → Browse Jobs → Apply → View Applications → Track Status
```

### Admin Workflow
```
Login → Post Job → Edit/Delete Jobs → View Applied Users
```

## 📚 Key Dependencies

### Backend
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT generation
- `cors` - Cross-origin requests

### Frontend
- `react` - UI framework
- `react-router-dom` - Client-side routing
- `axios` - HTTP client

## ✨ Advanced Features (Optional)

- 🔍 Search and filter jobs by skills
- 📄 Resume upload functionality
- 📧 Email notifications
- ⭐ User ratings and reviews
- 💬 Messaging system
- 📊 Admin dashboard with analytics
- 🔔 Push notifications

## 📞 Support & Contact

For issues or questions, check the SETUP_AND_TESTING.md file for troubleshooting guide.

---
**Version:** 1.0.0  
**Last Updated:** 2026-03-28  
**Author:** Development Team
