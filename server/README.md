# ClinicAI Backend - Express.js & MongoDB

Backend API for AI-powered clinic management system.

## 🚀 Quick Start

### Installation
```bash
npm install
```

### Environment Setup
```bash
cp .env.example .env
# Edit .env with your credentials
```

### Running the Server
```bash
npm start
# Server runs on http://localhost:5000
```

## 📁 Project Structure

```
server/
├── config/              # Configuration files
│   ├── db.js           # MongoDB connection
│   └── cloudinary.js   # Cloudinary setup
├── controllers/         # Business logic
│   ├── auth.controller.js
│   ├── patient.controller.js
│   ├── appointment.controller.js
│   ├── prescription.controller.js
│   ├── ai.controller.js
│   └── user.controller.js
├── middleware/         # Custom middleware
│   ├── auth.middleware.js      # JWT verification
│   └── role.middleware.js      # RBAC & subscription checks
├── models/             # Database schemas
│   ├── User.js
│   ├── Patient.js
│   ├── Appointment.js
│   ├── Prescription.js
│   └── DiagnosisLog.js
├── routes/             # API routes
│   ├── auth.routes.js
│   ├── patient.routes.js
│   ├── appointment.routes.js
│   ├── prescription.routes.js
│   ├── ai.routes.js
│   └── user.routes.js
├── utils/              # Utility functions
│   ├── aiService.js    # Gemini AI integration
│   └── generatePDF.js  # PDF generation
├── server.js           # Express app setup
└── package.json
```

## 🔧 Environment Variables

```
# Database
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/clinic_db

# Server
PORT=5000
CLIENT_URL=http://localhost:3000

# Authentication
JWT_SECRET=your-secret-key-min-64-chars-recommended
JWT_EXPIRES_IN=7d

# Cloud Storage
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# AI
GEMINI_API_KEY=your-gemini-api-key
```

## 📚 API Endpoints

### Authentication
```
POST   /api/auth/register       # Register user
POST   /api/auth/login          # Login user
GET    /api/auth/me             # Get current user
```

### Users (Admin Only)
```
GET    /api/users               # List all users
GET    /api/users?role=doctor   # Filter by role
POST   /api/users               # Create user
GET    /api/users/:id           # Get user
PUT    /api/users/:id           # Update user
DELETE /api/users/:id           # Delete user
GET    /api/users/analytics     # User analytics
```

### Patients
```
GET    /api/patients            # List all patients
POST   /api/patients            # Create patient
GET    /api/patients/:id        # Get patient
PUT    /api/patients/:id        # Update patient
DELETE /api/patients/:id        # Delete patient
GET    /api/patients/:id/history # Get medical history
```

### Appointments
```
GET    /api/appointments        # List appointments
POST   /api/appointments        # Book appointment
GET    /api/appointments/:id    # Get appointment
PUT    /api/appointments/:id    # Update appointment
PUT    /api/appointments/:id/status      # Update status
DELETE /api/appointments/:id    # Cancel appointment
GET    /api/appointments/schedule/:doctorId # Get doctor schedule
GET    /api/appointments/analytics # Appointment stats
```

### Prescriptions
```
GET    /api/prescriptions       # List prescriptions
POST   /api/prescriptions       # Create prescription
GET    /api/prescriptions/:id   # Get prescription
PUT    /api/prescriptions/:id   # Update prescription
DELETE /api/prescriptions/:id   # Delete prescription
POST   /api/prescriptions/:id/generate-pdf # Generate/Regenerate PDF
```

### AI Features
```
POST   /api/ai/symptom-check    # Symptom checker (Doctor only)
POST   /api/ai/explain-prescription # Prescription explanation (Pro only)
POST   /api/ai/flag-risks       # Risk flagging (Pro only)
GET    /api/ai/diagnosis-logs   # Get diagnosis logs
GET    /api/ai/diagnosis-logs/:id # Get single log
GET    /api/ai/analytics        # Predictive analytics (Admin only)
```

## 🔐 Authentication & Authorization

### JWT Bearer Token
```
Authorization: Bearer <token>
```

### Role-Based Access Control (RBAC)

| Endpoint | Admin | Doctor | Receptionist | Patient |
|----------|-------|--------|--------------|---------|
| Create Patient | ✅ | ❌ | ✅ | ❌ |
| View Patients | ✅ | ✅ | ✅ | Own only |
| Book Appointment | ✅ | ❌ | ✅ | ✅ |
| View Appointments | ✅ | Own | ✅ | Own |
| Create Prescription | ❌ | ✅ | ❌ | ❌ |
| AI Features | ❌ | ✅* | ❌ | ❌ |

*Pro plan required for AI features

## 🤖 AI Integration

### Gemini API Features

**1. Symptom Checker**
```javascript
POST /api/ai/symptom-check
{
  "patientId": "...",
  "symptoms": ["fever", "cough"],
  "age": 35,
  "gender": "male",
  "history": "Previous asthma"
}
```

Returns:
```json
{
  "possibleConditions": ["Common Cold", "Flu"],
  "riskLevel": "low",
  "suggestedTests": ["Throat swab", "Blood test"],
  "summary": "..."
}
```

**2. Prescription Explanation**
- Generates patient-friendly explanations
- Includes lifestyle recommendations
- Provides preventive advice

**3. Risk Flagging**
- Analyzes symptom patterns
- Detects chronic conditions
- Identifies high-risk combinations

**4. Predictive Analytics**
- Top symptoms per month
- Risk distribution
- Patient load forecast
- Doctor performance

## 📊 Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: Enum ['admin', 'doctor', 'receptionist', 'patient'],
  subscriptionPlan: Enum ['free', 'pro'],
  isActive: Boolean,
  timestamps
}
```

### Patient
```javascript
{
  name: String,
  age: Number,
  gender: Enum ['male', 'female', 'other'],
  contact: {
    phone: String,
    email: String,
    address: String
  },
  bloodGroup: String,
  medicalHistory: String,
  createdBy: ObjectId (User),
  linkedUser: ObjectId (User),
  timestamps
}
```

### Appointment
```javascript
{
  patient: ObjectId,
  doctor: ObjectId,
  bookedBy: ObjectId,
  date: Date,
  timeSlot: String,
  status: Enum ['pending', 'confirmed', 'completed', 'cancelled'],
  reason: String,
  notes: String,
  timestamps
}
```

### Prescription
```javascript
{
  patient: ObjectId,
  doctor: ObjectId,
  appointment: ObjectId,
  medicines: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String,
    instructions: String
  }],
  diagnosis: String,
  notes: String,
  aiExplanation: String,
  pdfUrl: String,
  timestamps
}
```

### DiagnosisLog
```javascript
{
  patient: ObjectId,
  doctor: ObjectId,
  appointment: ObjectId,
  symptoms: [String],
  age: Number,
  gender: String,
  history: String,
  aiResponse: {
    possibleConditions: [String],
    riskLevel: Enum ['low', 'moderate', 'high'],
    suggestedTests: [String],
    summary: String
  },
  riskLevel: String,
  aiFailed: Boolean,
  timestamps
}
```

## 🛡️ Security Features

- JWT authentication with expiration
- Password hashing with bcryptjs
- Role-based access control
- Resource-level authorization
- CORS configuration
- Input validation
- Error handling middleware
- Account deactivation support

## 📈 Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

HTTP Status Codes:
- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

## 🚀 Deployment

### Using Railway
1. Push code to GitHub
2. Connect GitHub repository to Railway
3. Set environment variables
4. Deploy

### Using Render
1. Create new Web Service
2. Connect GitHub repository
3. Set environment variables
4. Deploy

### Using AWS/Heroku
Similar process - set environment variables and deploy.

## 🧪 Testing

Test the API using:
- Postman collection
- cURL commands
- Thunder Client
- Insomnia

Example cURL:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@clinic.com","password":"password"}'
```

## 📝 Logging

Server logs are printed to console:
- Request/response times
- Database operations
- Error messages
- AI API calls

## 🐛 Common Issues

### MongoDB Connection Failed
- Check connection string
- Verify IP whitelist
- Ensure cluster is running

### Cloudinary Upload Failed
- Verify credentials
- Check folder permissions
- Ensure account is active

### Gemini API Rate Limited
- Check API quota
- Implement rate limiting
- Implement exponential backoff

### CORS Errors
- Verify CLIENT_URL
- Check browser console
- Ensure server CORS config

## 📚 Dependencies

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing
- **dotenv** - Environment variables
- **cors** - Cross-origin requests
- **cloudinary** - Cloud storage
- **pdfkit** - PDF generation
- **@google/generative-ai** - Gemini API

## 📄 License

Part of AI Hackathon 2026

---

**Need Help?** Check the main README.md or PROJECT_REVIEW.md
