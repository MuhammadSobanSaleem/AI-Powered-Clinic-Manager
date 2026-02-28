# 🏥 ClinicAI - AI-Powered Clinic Management SaaS

A modern, intelligent clinic management system powered by AI. Digitize your clinic operations, manage patients, appointments, prescriptions, and get AI-assisted diagnosis support.

## 🌟 Features

### Core Features
- ✅ **Secure Authentication** - JWT-based login with role-based access control
- ✅ **4 User Roles** - Admin, Doctor, Receptionist, Patient
- ✅ **Patient Management** - Register, edit, and manage patient records
- ✅ **Appointment Booking** - Schedule, confirm, and track appointments
- ✅ **Digital Prescriptions** - Create prescriptions and generate PDFs
- ✅ **Medical History Timeline** - Complete patient health timeline
- ✅ **Real-time Analytics** - Dashboard with charts and statistics

### AI-Powered Features
- 🤖 **AI Symptom Checker** - Doctor gets AI suggestions for diagnoses
- 🤖 **Prescription Explanation** - Auto-generate patient-friendly explanations
- 🤖 **Risk Flagging** - Detect high-risk patient patterns
- 🤖 **Predictive Analytics** - Forecast patient load and disease trends

### Subscription Plans
- **Free Plan** - Basic clinic operations
- **Pro Plan** - All AI features + advanced analytics

---

## 🛠️ Technology Stack

### Frontend
- **Next.js 14** - React framework
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **Lucide React** - Icons

### Backend
- **Node.js & Express.js** - Server
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Google Gemini API** - AI integration
- **Cloudinary** - Cloud storage
- **PDFKit** - PDF generation

---

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account
- Cloudinary account
- Google Gemini API key

---

## 🚀 Installation & Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd Final\ Hackathon
```

### 2. Backend Setup
```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# Required:
# - MONGO_URI: MongoDB connection string
# - JWT_SECRET: Random secret key
# - CLOUDINARY_*: Cloudinary credentials
# - GEMINI_API_KEY: Google Gemini API key

# Start server
npm start
# Server runs on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd client

# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local

# Edit .env.local if needed
# NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Start development server
npm run dev
# App runs on http://localhost:3000
```

---

## 🔐 Environment Variables

### Server (.env)
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/db
PORT=5000
CLIENT_URL=http://localhost:3000
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
GEMINI_API_KEY=your-gemini-key
```

### Client (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 👥 Default Test Users

After setup, the following users can be created via signup page:

```
Role: Patient
- Any email/password combination

Then create other users via Admin dashboard:

Role: Doctor
- Email: doctor@clinic.com
- Password: password

Role: Receptionist
- Email: receptionist@clinic.com
- Password: password

Role: Admin
- Email: admin@clinic.com
- Password: password
```

---

## 📱 User Dashboards

### 👨‍⚕️ Doctor Dashboard
- View personal appointments
- Manage patient records
- Create prescriptions
- Use AI symptom checker
- Generate prescription PDFs
- View performance analytics

### 👥 Receptionist Dashboard
- Register new patients
- Book appointments
- Manage daily schedule
- Update patient information
- View clinic statistics

### 🏥 Admin Dashboard
- Manage doctors
- Manage receptionists
- View clinic analytics
- Monitor system usage
- Manage subscription plans

### 👤 Patient Dashboard
- View appointments
- Download prescriptions
- View medical history
- See medical timeline
- Access AI explanations

---

## 🤖 AI Features

### 1. Smart Symptom Checker
Doctor enters patient symptoms, age, gender, and medical history. System returns:
- Possible conditions
- Risk level (Low/Moderate/High)
- Suggested tests
- Summary

### 2. Prescription Explanation
System auto-generates patient-friendly explanations that include:
- Simple language explanation
- Lifestyle recommendations
- Preventive advice

### 3. Risk Flagging
Analyzes patient patterns to detect:
- Chronic conditions
- High-risk combinations
- Recurring infection patterns

### 4. Predictive Analytics
Admin can view:
- Most common diseases this month
- Patient load forecasts
- Doctor performance trends

---

## 📊 Database Schema

### Users
- name, email, password (hashed)
- role, subscriptionPlan, isActive
- timestamps

### Patients
- name, age, gender
- contact (phone, email, address)
- bloodGroup, medicalHistory
- createdBy, linkedUser

### Appointments
- patientId, doctorId, date, timeSlot
- status, reason, notes, bookedBy

### Prescriptions
- patientId, doctorId
- medicines (name, dosage, frequency, duration)
- diagnosis, notes, aiExplanation, pdfUrl

### DiagnosisLogs
- patientId, doctorId
- symptoms, aiResponse, riskLevel
- Medical history tracking

---

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Patients
- `GET /api/patients` - List all patients
- `POST /api/patients` - Create patient
- `GET /api/patients/:id` - Get patient details
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient
- `GET /api/patients/:id/history` - Get medical history

### Appointments
- `GET /api/appointments` - List appointments
- `POST /api/appointments` - Book appointment
- `PUT /api/appointments/:id/status` - Update status
- `DELETE /api/appointments/:id` - Cancel appointment
- `GET /api/appointments/analytics` - Appointment stats

### Prescriptions
- `GET /api/prescriptions` - List prescriptions
- `POST /api/prescriptions` - Create prescription
- `PUT /api/prescriptions/:id` - Update prescription
- `DELETE /api/prescriptions/:id` - Delete prescription
- `POST /api/prescriptions/:id/generate-pdf` - Generate PDF

### AI Features
- `POST /api/ai/symptom-check` - Symptom checker
- `POST /api/ai/explain-prescription` - Prescription explanation
- `POST /api/ai/flag-risks` - Risk detection
- `GET /api/ai/analytics` - Predictive analytics

### Admin
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `GET /api/users/analytics` - User statistics

---

## 🚀 Deployment

### Deploy Frontend (Vercel)
```bash
cd client
npm run build
# Deploy to Vercel using Vercel CLI or GitHub integration
```

### Deploy Backend (Railway/Render)
```bash
cd server
# Push to GitHub
# Connect repository to Railway or Render
# Set environment variables in dashboard
# Deploy
```

### Environment Variables for Production
- Update `NEXT_PUBLIC_API_URL` to your backend domain
- Update `CLIENT_URL` in server .env
- Use secure, strong `JWT_SECRET`
- Update Cloudinary credentials
- Update MongoDB Atlas IP whitelist

---

## 📸 Screenshots

(Add screenshots of:)
- Login page
- Admin dashboard
- Doctor dashboard
- Patient management
- Appointment booking
- Prescription creation
- AI features
- Medical history

---

## 🧪 Testing the System

### Test Flow
1. **Register as Patient** via signup page
2. **Login as Admin** (create via admin user creation)
3. **Create doctor & receptionist** in admin panel
4. **Register patient** via receptionist dashboard
5. **Book appointment** between patient and doctor
6. **Create prescription** as doctor
7. **Use AI features** (Symptom checker, Risk flagging)
8. **View medical history** as patient
9. **Check analytics** as admin

---

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify connection string in .env
- Check IP whitelist in MongoDB Atlas
- Ensure cluster is active

### API Connection Issues
- Verify `NEXT_PUBLIC_API_URL` in client
- Check CORS configuration
- Ensure server is running on correct port

### Cloudinary Issues
- Verify credentials
- Check folder permissions
- Ensure account is active

### Gemini API Issues
- Verify API key is active
- Check API quota
- Ensure network connectivity

---

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Create pull request

---

## 📄 License

This project is part of AI Hackathon 2026.

---

## 📞 Support

For issues or questions:
- Check PROJECT_REVIEW.md for detailed status
- Review README in server/ and client/ folders
- Check environment variables configuration

---

## 🎯 Roadmap

- [ ] Email notifications
- [ ] SMS/WhatsApp integration
- [ ] Payment gateway integration
- [ ] Mobile app (React Native)
- [ ] Telemedicine features
- [ ] Appointment reminders
- [ ] Advanced reporting
- [ ] Multi-language support

---

**Built with ❤️ for healthcare digitization**  
Last Updated: March 2026
