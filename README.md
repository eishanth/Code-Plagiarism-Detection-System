# Code Plagiarism Checker

A full-stack web application for students and teachers to manage code submissions and check for plagiarism using MOSS API integration.

## 🚀 Features

### For Students

- Register and login with secure authentication
- Submit code files or paste code directly
- View submission history and assigned marks
- Support for multiple programming languages

### For Teachers

- View all student submissions with details
- Run plagiarism checks using custom similarity detection
- Assign marks to submissions
- View detailed similarity reports with highlighted matches

## 🛠️ Tech Stack

- **Frontend**: React with Vite, React Router, Axios
- **Backend**: Python Flask with JWT authentication
- **Database**: MongoDB
- **Plagiarism Detection**: Custom algorithm using AST parsing, TF-IDF, and similarity metrics

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **Python** (v3.8 or higher)
- **MongoDB** (v4.4 or higher)
- **Git**

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd plagiarism-check/code_plagiarism
```

### 2. Backend Setup

#### Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

#### Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env file with your configurations
# JWT_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production
# MONGO_URI=mongodb://localhost:27017/plagiarism_checker
# FLASK_ENV=development
```

### 3. Frontend Setup

#### Install Node.js Dependencies

```bash
cd ../frontend
npm install
```

### 4. Database Setup

#### Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**

```bash
# If MongoDB is installed as a service
net start MongoDB

# Or start manually
mongod --dbpath "C:\data\db"
```

**macOS/Linux:**

```bash
# If installed via package manager
sudo systemctl start mongod

# Or start manually
mongod --dbpath /data/db
```

#### Create Database

The application will automatically create the database and collections when you first run it.

## 🚀 Running the Application

### 1. Start the Backend Server

```bash
cd backend
python run.py
```

The backend will start on `http://localhost:5000`

### 2. Start the Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:3000`

### 3. Access the Application

Open your browser and navigate to `http://localhost:3000`

## 👥 Usage

### For Students

1. Register with role "Student"
2. Login with your credentials
3. Navigate to Student Dashboard
4. Submit code using the "Submit Code" tab
5. View your submissions and marks in "My Submissions" tab

### For Teachers

1. Register with role "Teacher"
2. Login with your credentials
3. Navigate to Teacher Dashboard
4. View all student submissions
5. Click "View Code" to see submission details
6. Assign marks using the marks input field
7. Run plagiarism checks using the custom detection algorithm
8. View plagiarism results in the "Plagiarism Results" tab

## 🔑 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Student Routes

- `POST /api/student/submit` - Submit code
- `GET /api/student/submissions` - Get student's submissions
- `GET /api/student/submission/:id` - Get specific submission

### Teacher Routes

- `GET /api/teacher/submissions` - Get all submissions
- `GET /api/teacher/submission/:id` - Get specific submission
- `POST /api/teacher/submission/:id/assign-marks` - Assign marks
- `POST /api/teacher/check-plagiarism` - Run plagiarism check
- `GET /api/teacher/plagiarism-results/:id` - Get plagiarism results

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- CORS configuration

## 🚧 Development Status

### ✅ Completed Features

- User authentication and authorization
- Student code submission system
- Teacher dashboard for viewing submissions
- Marks assignment functionality
- Custom plagiarism detection algorithm
- Advanced plagiarism report visualization
- Responsive UI with React

### 🔄 Future Enhancements

- File upload functionality
- Email notifications
- Support for more programming languages
- Enhanced similarity detection algorithms

## 🧪 Testing

### Backend Tests

```bash
cd backend
pytest
```

### Frontend Tests

```bash
cd frontend
npm test
```

## 📝 Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
JWT_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production
MONGO_URI=mongodb://localhost:27017/plagiarism_checker
FLASK_ENV=development
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**

   - Ensure MongoDB is running
   - Check the MONGO_URI in your .env file

2. **Port Already in Use**

   - Backend: Change port in `run.py`
   - Frontend: Change port in `vite.config.js`

3. **CORS Issues**

   - Ensure backend is running on port 5000
   - Check proxy configuration in `vite.config.js`

4. **JWT Token Issues**
   - Clear browser localStorage
   - Check JWT_SECRET_KEY in .env file

For more help, please open an issue in the repository.
