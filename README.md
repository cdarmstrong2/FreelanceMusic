# 🎵 Freelance Music Platform

A comprehensive web application for managing music lessons, connecting students with teachers, and providing administrative tools for music education businesses.

## 🌟 Features

### 👨‍🎓 Student Features
- **Profile Management**: Create and edit student profiles with personal and music information
- **Lesson Booking**: Browse available lessons, filter by instrument/type, and book lessons
- **Calendar View**: View personal lesson schedule in calendar format
- **Recurring Lessons**: Set up weekly or bi-weekly recurring lesson series
- **File Uploads**: Upload sheet music and practice materials for lessons
- **Payment Processing**: Secure credit card validation and payment processing

### 🎵 Teacher Features
- **Profile Creation**: Comprehensive teacher profiles with bio, instruments, and rates
- **Lesson Management**: Create lessons with flexible pricing and scheduling
- **Availability Management**: Set available time slots in flexible increments
- **Student Management**: View all students, lesson history, and contact information
- **Earnings Tracking**: Monitor monthly earnings with charts and analytics
- **Schedule Management**: View booked lessons and manage calendar

### 👨‍💼 Admin Features
- **User Management**: Manage students, teachers, and system users
- **System Reports**: Comprehensive analytics including:
  - Revenue tracking (quarterly bar charts)
  - Student acquisition sources (pie charts)
  - Popular instruments (bar charts)
  - User growth and retention metrics
  - Revenue distribution analysis
- **System Settings**: Configure platform-wide settings
- **System Monitoring**: Monitor system health and performance

## 🛠️ Technology Stack

### Frontend
- **HTML5** with semantic markup
- **CSS3** with responsive design and custom themes
- **JavaScript (ES6+)** with modern async/await patterns
- **Bootstrap 5** for UI components and responsive layout
- **Chart.js** for data visualization
- **Font Awesome** for icons

### Backend
- **ASP.NET Core Web API** (.NET 9.0)
- **SQLite** database for data persistence
- **C#** with modern async programming patterns
- **Entity Framework Core** for data access

## 🚀 Getting Started

### Prerequisites
- .NET 9.0 SDK
- Visual Studio Code or Visual Studio
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/freelance-music-platform.git
   cd freelance-music-platform
   ```

2. **Run the API**
   ```bash
   cd api
   dotnet restore
   dotnet run
   ```
   The API will be available at `http://localhost:5252`

3. **Open the Frontend**
   - Open `client/minimal-app.html` in your web browser
   - Or serve it using a local web server

### Test Accounts

The application includes test user creation buttons on the homepage:

- **Student**: `student@test.com` / `test123`
- **Teacher**: `teacher@test.com` / `test123`
- **Admin**: `admin@test.com` / `test123`

## 📁 Project Structure

```
project/
├── api/                    # ASP.NET Core Web API
│   ├── Controllers/        # API controllers
│   ├── Models/            # Data models
│   ├── Services/          # Business logic services
│   └── Program.cs         # Application entry point
├── client/                # Frontend application
│   ├── minimal-app.html   # Main application file
│   ├── styles/           # CSS files
│   └── scripts/          # JavaScript files
└── README.md             # This file
```

## 🎨 Design Features

- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Theme System**: Different color schemes for each user role
- **Modern UI**: Clean, professional interface with smooth animations
- **Accessibility**: Semantic HTML and keyboard navigation support

## 🔧 Development

### Frontend Development
- All frontend code is in `client/minimal-app.html`
- Uses localStorage for client-side data persistence
- Modular JavaScript functions for maintainability
- Bootstrap components for consistent UI

### Backend Development
- RESTful API design
- Async/await patterns throughout
- Comprehensive error handling
- SQLite for easy development and deployment

## 📊 Key Metrics Tracked

- **Revenue**: Quarterly revenue tracking with visual charts
- **User Growth**: Student and teacher registration trends
- **Lesson Analytics**: Popular instruments and booking patterns
- **Retention**: Student return rates and engagement metrics
- **Performance**: System health and response times

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

Created as part of MIS 321 Programming Assignment 2 - Freelance Music Platform

## 🙏 Acknowledgments

- Bootstrap for UI components
- Chart.js for data visualization
- Font Awesome for icons
- ASP.NET Core team for the excellent framework
