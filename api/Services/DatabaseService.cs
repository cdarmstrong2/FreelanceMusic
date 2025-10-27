using Microsoft.Data.Sqlite;
using api.Models;
using System.Security.Cryptography;
using System.Text;

namespace api.Services
{
    public class DatabaseService
    {
        private readonly string _connectionString;
        private const decimal PLATFORM_FEE_PERCENTAGE = 0.15m; // 15% platform fee

        public DatabaseService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? throw new InvalidOperationException("Connection string not found");
            InitializeDatabase();
        }

        private void InitializeDatabase()
        {
            using var connection = new SqliteConnection(_connectionString);
            connection.Open();

            // Create all tables
            CreateTables(connection);
            
            // Insert sample data if tables are empty
            InsertSampleData(connection);
        }

        private void CreateTables(SqliteConnection connection)
        {
            var commands = new[]
            {
                @"
                CREATE TABLE IF NOT EXISTS Users (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    Email TEXT UNIQUE NOT NULL,
                    PasswordHash TEXT NOT NULL,
                    FirstName TEXT NOT NULL,
                    LastName TEXT NOT NULL,
                    PhoneNumber TEXT,
                    Role INTEGER NOT NULL,
                    CreatedAt TEXT NOT NULL,
                    IsActive INTEGER NOT NULL DEFAULT 1
                )",
                @"
                CREATE TABLE IF NOT EXISTS Teachers (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    UserId INTEGER NOT NULL,
                    Bio TEXT,
                    Experience TEXT,
                    HourlyRate DECIMAL(10,2),
                    Specialties TEXT,
                    CreatedAt TEXT NOT NULL,
                    IsActive INTEGER NOT NULL DEFAULT 1,
                    FOREIGN KEY (UserId) REFERENCES Users (Id)
                )",
                @"
                CREATE TABLE IF NOT EXISTS Students (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    UserId INTEGER NOT NULL,
                    PreferredInstruments TEXT,
                    SkillLevel TEXT,
                    LearningGoals TEXT,
                    AcquisitionSource TEXT,
                    CreatedAt TEXT NOT NULL,
                    IsActive INTEGER NOT NULL DEFAULT 1,
                    FOREIGN KEY (UserId) REFERENCES Users (Id)
                )",
                @"
                CREATE TABLE IF NOT EXISTS Lessons (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    TeacherId INTEGER NOT NULL,
                    Title TEXT NOT NULL,
                    Description TEXT,
                    Instrument TEXT NOT NULL,
                    SkillLevel TEXT NOT NULL,
                    Price DECIMAL(10,2) NOT NULL,
                    DurationMinutes INTEGER NOT NULL,
                    Type INTEGER NOT NULL,
                    Location TEXT,
                    CreatedAt TEXT NOT NULL,
                    IsActive INTEGER NOT NULL DEFAULT 1,
                    FOREIGN KEY (TeacherId) REFERENCES Teachers (Id)
                )",
                @"
                CREATE TABLE IF NOT EXISTS Bookings (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    StudentId INTEGER NOT NULL,
                    TeacherId INTEGER NOT NULL,
                    LessonId INTEGER NOT NULL,
                    ScheduledDateTime TEXT NOT NULL,
                    DurationMinutes INTEGER NOT NULL,
                    TotalAmount DECIMAL(10,2) NOT NULL,
                    Status INTEGER NOT NULL DEFAULT 0,
                    Notes TEXT,
                    CreatedAt TEXT NOT NULL,
                    FOREIGN KEY (StudentId) REFERENCES Students (Id),
                    FOREIGN KEY (TeacherId) REFERENCES Teachers (Id),
                    FOREIGN KEY (LessonId) REFERENCES Lessons (Id)
                )",
                @"
                CREATE TABLE IF NOT EXISTS Payments (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    BookingId INTEGER NOT NULL,
                    Amount DECIMAL(10,2) NOT NULL,
                    PaymentMethod TEXT NOT NULL,
                    TransactionId TEXT,
                    Status INTEGER NOT NULL,
                    ProcessedAt TEXT NOT NULL,
                    FOREIGN KEY (BookingId) REFERENCES Bookings (Id)
                )"
            };

            foreach (var command in commands)
            {
                using var cmd = new SqliteCommand(command, connection);
                cmd.ExecuteNonQuery();
            }
        }

        private void InsertSampleData(SqliteConnection connection)
        {
            // Check if data already exists
            var checkCommand = new SqliteCommand("SELECT COUNT(*) FROM Users", connection);
            var count = Convert.ToInt32(checkCommand.ExecuteScalar());
            
            if (count > 0) 
            {
                // Check if lessons already exist
                var checkLessonsCommand = new SqliteCommand("SELECT COUNT(*) FROM Lessons", connection);
                var lessonCount = Convert.ToInt32(checkLessonsCommand.ExecuteScalar());
                
                if (lessonCount > 0) 
                {
                    // Clear existing lessons and insert new ones
                    var clearLessonsCommand = new SqliteCommand("DELETE FROM Lessons", connection);
                    clearLessonsCommand.ExecuteNonQuery();
                }
                else
                {
                    // Skip user insertion if users already exist
                    goto InsertLessons;
                }
            }

            // Insert sample users
            var users = new[]
            {
                ("admin@music.com", HashPassword("admin123"), "Admin", "User", "555-0001", 0),
                ("teacher1@music.com", HashPassword("teacher123"), "John", "Smith", "555-0002", 1),
                ("teacher2@music.com", HashPassword("teacher123"), "Sarah", "Johnson", "555-0003", 1),
                ("student1@music.com", HashPassword("student123"), "Alice", "Brown", "555-0004", 2),
                ("student2@music.com", HashPassword("student123"), "Bob", "Wilson", "555-0005", 2)
            };

            foreach (var (email, password, firstName, lastName, phone, role) in users)
            {
                var insertUser = new SqliteCommand(@"
                    INSERT OR IGNORE INTO Users (Email, PasswordHash, FirstName, LastName, PhoneNumber, Role, CreatedAt, IsActive)
                    VALUES (@email, @password, @firstName, @lastName, @phone, @role, @createdAt, 1)", connection);
                
                insertUser.Parameters.AddWithValue("@email", email);
                insertUser.Parameters.AddWithValue("@password", password);
                insertUser.Parameters.AddWithValue("@firstName", firstName);
                insertUser.Parameters.AddWithValue("@lastName", lastName);
                insertUser.Parameters.AddWithValue("@phone", phone);
                insertUser.Parameters.AddWithValue("@role", role);
                insertUser.Parameters.AddWithValue("@createdAt", DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"));
                
                try {
                    insertUser.ExecuteNonQuery();
                } catch (Exception ex) {
                    // Ignore unique constraint errors for sample data
                    if (!ex.Message.Contains("UNIQUE constraint failed")) {
                        throw;
                    }
                }
            }

            // Insert sample teachers
            var teachers = new[]
            {
                (2, "Experienced piano teacher with 10+ years", "Classical, Jazz, Pop", 75.00m, "Piano, Music Theory"),
                (3, "Guitar specialist and composer", "Rock, Blues, Classical", 65.00m, "Guitar, Songwriting")
            };

            foreach (var (userId, bio, experience, hourlyRate, specialties) in teachers)
            {
                var insertTeacher = new SqliteCommand(@"
                    INSERT OR IGNORE INTO Teachers (UserId, Bio, Experience, HourlyRate, Specialties, CreatedAt, IsActive)
                    VALUES (@userId, @bio, @experience, @hourlyRate, @specialties, @createdAt, 1)", connection);
                
                insertTeacher.Parameters.AddWithValue("@userId", userId);
                insertTeacher.Parameters.AddWithValue("@bio", bio);
                insertTeacher.Parameters.AddWithValue("@experience", experience);
                insertTeacher.Parameters.AddWithValue("@hourlyRate", hourlyRate);
                insertTeacher.Parameters.AddWithValue("@specialties", specialties);
                insertTeacher.Parameters.AddWithValue("@createdAt", DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"));
                
                insertTeacher.ExecuteNonQuery();
            }

            // Insert sample students
            var students = new[]
            {
                (4, "Piano, Guitar", "Intermediate", "Learn classical pieces", "Social Media"),
                (5, "Guitar, Bass", "Beginner", "Play in a band", "Friend Referral")
            };

            foreach (var (userId, instruments, skillLevel, goals, source) in students)
            {
                var insertStudent = new SqliteCommand(@"
                    INSERT OR IGNORE INTO Students (UserId, PreferredInstruments, SkillLevel, LearningGoals, AcquisitionSource, CreatedAt, IsActive)
                    VALUES (@userId, @instruments, @skillLevel, @goals, @source, @createdAt, 1)", connection);
                
                insertStudent.Parameters.AddWithValue("@userId", userId);
                insertStudent.Parameters.AddWithValue("@instruments", instruments);
                insertStudent.Parameters.AddWithValue("@skillLevel", skillLevel);
                insertStudent.Parameters.AddWithValue("@goals", goals);
                insertStudent.Parameters.AddWithValue("@source", source);
                insertStudent.Parameters.AddWithValue("@createdAt", DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"));
                
                insertStudent.ExecuteNonQuery();
            }

            InsertLessons:
            // Insert sample lessons
            var lessons = new[]
            {
                (1, "Piano Fundamentals", "Learn basic piano techniques and finger positioning", "Piano", "Beginner", 50.00m, 30, 0, "Online"),
                (1, "Advanced Piano", "Master complex classical pieces and advanced techniques", "Piano", "Advanced", 75.00m, 60, 0, "Online"),
                (1, "Jazz Piano", "Explore jazz harmony and improvisation", "Piano", "Intermediate", 65.00m, 45, 0, "Online"),
                (1, "Music Theory", "Learn scales, chords, and composition", "Piano", "Beginner", 40.00m, 30, 0, "Online"),
                (2, "Guitar Basics", "Learn guitar fundamentals and basic chords", "Guitar", "Beginner", 45.00m, 30, 0, "Online"),
                (2, "Rock Guitar", "Learn rock techniques and power chords", "Guitar", "Intermediate", 60.00m, 45, 0, "Online"),
                (2, "Acoustic Guitar", "Fingerpicking and folk guitar techniques", "Guitar", "Intermediate", 55.00m, 45, 0, "Online"),
                (2, "Blues Guitar", "Learn blues scales and improvisation", "Guitar", "Advanced", 70.00m, 60, 0, "Online"),
                (2, "Songwriting", "Learn to write and arrange your own songs", "Guitar", "Intermediate", 50.00m, 45, 0, "Online")
            };

            foreach (var (teacherId, title, description, instrument, skillLevel, price, duration, type, location) in lessons)
            {
                var insertLesson = new SqliteCommand(@"
                    INSERT INTO Lessons (TeacherId, Title, Description, Instrument, SkillLevel, Price, DurationMinutes, Type, Location, CreatedAt, IsActive)
                    VALUES (@teacherId, @title, @description, @instrument, @skillLevel, @price, @duration, @type, @location, @createdAt, 1)", connection);
                
                insertLesson.Parameters.AddWithValue("@teacherId", teacherId);
                insertLesson.Parameters.AddWithValue("@title", title);
                insertLesson.Parameters.AddWithValue("@description", description);
                insertLesson.Parameters.AddWithValue("@instrument", instrument);
                insertLesson.Parameters.AddWithValue("@skillLevel", skillLevel);
                insertLesson.Parameters.AddWithValue("@price", price);
                insertLesson.Parameters.AddWithValue("@duration", duration);
                insertLesson.Parameters.AddWithValue("@type", type);
                insertLesson.Parameters.AddWithValue("@location", location);
                insertLesson.Parameters.AddWithValue("@createdAt", DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"));
                
                insertLesson.ExecuteNonQuery();
            }
        }

        private string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashedBytes);
        }

        // User Management
        public async Task<User?> GetUserByEmailAsync(string email)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = "SELECT * FROM Users WHERE Email = @email AND IsActive = 1";
            command.Parameters.AddWithValue("@email", email);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new User
                {
                    Id = reader.GetInt32(0),
                    Email = reader.GetString(1),
                    PasswordHash = reader.GetString(2),
                    FirstName = reader.GetString(3),
                    LastName = reader.GetString(4),
                    PhoneNumber = reader.IsDBNull(5) ? null : reader.GetString(5),
                    Role = (UserRole)reader.GetInt32(6),
                    CreatedAt = DateTime.Parse(reader.GetString(7)),
                    IsActive = reader.GetInt32(8) == 1
                };
            }
            return null;
        }

        public async Task<List<User>> GetAllUsersAsync()
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = "SELECT * FROM Users ORDER BY CreatedAt DESC";

            var users = new List<User>();
            using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                users.Add(new User
                {
                    Id = Convert.ToInt32(reader.GetString(0)),
                    Email = reader.GetString(1),
                    PasswordHash = "", // Don't return password hash
                    FirstName = reader.GetString(3),
                    LastName = reader.GetString(4),
                    PhoneNumber = reader.IsDBNull(5) ? null : reader.GetString(5),
                    Role = (UserRole)Convert.ToInt32(reader.GetString(6)),
                    CreatedAt = DateTime.Parse(reader.GetString(7)),
                    IsActive = Convert.ToInt32(reader.GetString(8)) == 1
                });
            }
            return users;
        }

        public async Task<List<Booking>> GetAllBookingsAsync()
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = "SELECT * FROM Bookings ORDER BY ScheduledDateTime DESC";

            var bookings = new List<Booking>();
            using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                bookings.Add(new Booking
                {
                    Id = Convert.ToInt32(reader.GetString(0)),
                    StudentId = Convert.ToInt32(reader.GetString(1)),
                    TeacherId = Convert.ToInt32(reader.GetString(2)),
                    LessonId = Convert.ToInt32(reader.GetString(3)),
                    ScheduledDateTime = DateTime.Parse(reader.GetString(4)),
                    DurationMinutes = Convert.ToInt32(reader.GetString(5)),
                    TotalAmount = Convert.ToDecimal(reader.GetString(6)),
                    PlatformFee = 0, // Default value since not in database
                    TeacherAmount = Convert.ToDecimal(reader.GetString(6)), // Same as TotalAmount for now
                    Status = (BookingStatus)Convert.ToInt32(reader.GetString(7)),
                    Notes = reader.GetString(8) ?? "",
                    CreatedAt = DateTime.Parse(reader.GetString(9))
                });
            }
            return bookings;
        }

        // Student Management Methods
        public async Task<Student?> GetStudentByIdAsync(int id)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = "SELECT * FROM Students WHERE Id = @id AND IsActive = 1";

            command.Parameters.AddWithValue("@id", id);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new Student
                {
                    Id = Convert.ToInt32(reader.GetString(0)),
                    UserId = Convert.ToInt32(reader.GetString(1)),
                    PreferredInstruments = new string[] { reader.GetString(2) ?? "" },
                    SkillLevel = reader.GetString(3) ?? "",
                    LearningGoals = reader.GetString(4) ?? "",
                    AcquisitionSource = reader.GetString(5) ?? "",
                    CreatedAt = DateTime.Parse(reader.GetString(6)),
                    IsActive = Convert.ToInt32(reader.GetString(7)) == 1
                };
            }
            return null;
        }

        public async Task<Student> UpdateStudentAsync(Student student)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                UPDATE Students 
                SET PreferredInstruments = @preferredInstruments, 
                    SkillLevel = @skillLevel, 
                    LearningGoals = @learningGoals
                WHERE Id = @id";

            command.Parameters.AddWithValue("@id", student.Id);
            command.Parameters.AddWithValue("@preferredInstruments", string.Join(",", student.PreferredInstruments));
            command.Parameters.AddWithValue("@skillLevel", student.SkillLevel);
            command.Parameters.AddWithValue("@learningGoals", student.LearningGoals);

            await command.ExecuteNonQueryAsync();
            return student;
        }

        public async Task<User> UpdateUserAsync(User user)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                UPDATE Users 
                SET FirstName = @firstName, 
                    LastName = @lastName, 
                    Email = @email,
                    PhoneNumber = @phoneNumber
                WHERE Id = @id";

            command.Parameters.AddWithValue("@id", user.Id);
            command.Parameters.AddWithValue("@firstName", user.FirstName);
            command.Parameters.AddWithValue("@lastName", user.LastName);
            command.Parameters.AddWithValue("@email", user.Email);
            command.Parameters.AddWithValue("@phoneNumber", user.PhoneNumber ?? "");

            await command.ExecuteNonQueryAsync();
            return user;
        }

        public async Task<List<Teacher>> GetAllTeachersAsync()
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT t.*
                FROM Teachers t
                WHERE t.IsActive = 1";

            var teachers = new List<Teacher>();
            using var reader = await command.ExecuteReaderAsync();
            
            while (await reader.ReadAsync())
            {
                teachers.Add(new Teacher
                {
                    Id = Convert.ToInt32(reader.GetString(0)),
                    UserId = Convert.ToInt32(reader.GetString(1)),
                    Bio = reader.GetString(2),
                    Specialties = reader.GetString(3),
                    HourlyRate = Convert.ToDecimal(reader.GetString(4)),
                    Experience = reader.GetString(5),
                    CreatedAt = DateTime.Parse(reader.GetString(6)),
                    IsActive = Convert.ToInt32(reader.GetString(7)) == 1,
                    Name = "Music Teacher", // Default name
                    Email = "teacher@music.com", // Default email
                    PhoneNumber = "555-0123" // Default phone
                });
            }
            
            return teachers;
        }

        public async Task<Teacher?> GetTeacherByIdAsync(int id)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT t.*, u.FirstName, u.LastName, u.Email, u.PhoneNumber
                FROM Teachers t
                JOIN Users u ON t.UserId = u.Id
                WHERE t.Id = @id AND t.IsActive = 1 AND u.IsActive = 1";

            command.Parameters.AddWithValue("@id", id);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new Teacher
                {
                    Id = Convert.ToInt32(reader.GetString(0)),
                    UserId = Convert.ToInt32(reader.GetString(1)),
                    Bio = reader.GetString(2),
                    Specialties = reader.GetString(3),
                    HourlyRate = Convert.ToDecimal(reader.GetString(4)),
                    Experience = reader.GetString(5),
                    CreatedAt = DateTime.Parse(reader.GetString(6)),
                    IsActive = Convert.ToInt32(reader.GetString(7)) == 1,
                    Name = $"{reader.GetString(8)} {reader.GetString(9)}",
                    Email = reader.GetString(10),
                    PhoneNumber = reader.GetString(11)
                };
            }
            return null;
        }

        public async Task<User?> GetUserByIdAsync(int id)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = "SELECT * FROM Users WHERE Id = @id AND IsActive = 1";

            command.Parameters.AddWithValue("@id", id);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new User
                {
                    Id = Convert.ToInt32(reader.GetString(0)),
                    Email = reader.GetString(1),
                    PasswordHash = reader.GetString(2),
                    FirstName = reader.GetString(3),
                    LastName = reader.GetString(4),
                    PhoneNumber = reader.GetString(5),
                    Role = (UserRole)Convert.ToInt32(reader.GetString(6)),
                    CreatedAt = DateTime.Parse(reader.GetString(7)),
                    IsActive = Convert.ToInt32(reader.GetString(8)) == 1
                };
            }
            return null;
        }


        public async Task<User> CreateUserAsync(User user)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                INSERT INTO Users (Email, PasswordHash, FirstName, LastName, PhoneNumber, Role, CreatedAt, IsActive)
                VALUES (@email, @passwordHash, @firstName, @lastName, @phoneNumber, @role, @createdAt, @isActive);
                SELECT last_insert_rowid();";

            command.Parameters.AddWithValue("@email", user.Email);
            command.Parameters.AddWithValue("@passwordHash", user.PasswordHash);
            command.Parameters.AddWithValue("@firstName", user.FirstName);
            command.Parameters.AddWithValue("@lastName", user.LastName);
            command.Parameters.AddWithValue("@phoneNumber", user.PhoneNumber ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@role", (int)user.Role);
            command.Parameters.AddWithValue("@createdAt", user.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss"));
            command.Parameters.AddWithValue("@isActive", user.IsActive ? 1 : 0);

            var id = Convert.ToInt32(await command.ExecuteScalarAsync());
            user.Id = id;
            return user;
        }

        // Teacher Management
        public async Task<Teacher?> GetTeacherByUserIdAsync(int userId)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT t.*, u.FirstName, u.LastName, u.Email, u.PhoneNumber
                FROM Teachers t
                JOIN Users u ON t.UserId = u.Id
                WHERE t.UserId = @userId AND t.IsActive = 1";

            command.Parameters.AddWithValue("@userId", userId);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new Teacher
                {
                    Id = reader.GetInt32(0),
                    UserId = reader.GetInt32(1),
                    Bio = reader.IsDBNull(2) ? null : reader.GetString(2),
                    Experience = reader.IsDBNull(3) ? null : reader.GetString(3),
                    HourlyRate = reader.IsDBNull(4) ? null : reader.GetDecimal(4),
                    Specialties = reader.IsDBNull(5) ? null : reader.GetString(5),
                    CreatedAt = DateTime.Parse(reader.GetString(6)),
                    IsActive = reader.GetInt32(7) == 1
                };
            }
            return null;
        }

        public async Task<Teacher> CreateTeacherAsync(Teacher teacher)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                INSERT INTO Teachers (UserId, Bio, Experience, HourlyRate, Specialties, CreatedAt, IsActive)
                VALUES (@userId, @bio, @experience, @hourlyRate, @specialties, @createdAt, @isActive);
                SELECT last_insert_rowid();";

            command.Parameters.AddWithValue("@userId", teacher.UserId);
            command.Parameters.AddWithValue("@bio", teacher.Bio ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@experience", teacher.Experience ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@hourlyRate", teacher.HourlyRate ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@specialties", teacher.Specialties ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@createdAt", teacher.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss"));
            command.Parameters.AddWithValue("@isActive", teacher.IsActive ? 1 : 0);

            var id = Convert.ToInt32(await command.ExecuteScalarAsync());
            teacher.Id = id;
            return teacher;
        }

        // Student Management
        public async Task<Student?> GetStudentByUserIdAsync(int userId)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT s.*, u.FirstName, u.LastName, u.Email, u.PhoneNumber
                FROM Students s
                JOIN Users u ON s.UserId = u.Id
                WHERE s.UserId = @userId AND s.IsActive = 1";

            command.Parameters.AddWithValue("@userId", userId);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new Student
                {
                    Id = reader.GetInt32(0),
                    UserId = reader.GetInt32(1),
                    PreferredInstruments = reader.IsDBNull(2) ? new string[0] : reader.GetString(2).Split(',', StringSplitOptions.RemoveEmptyEntries),
                    SkillLevel = reader.GetString(3),
                    LearningGoals = reader.GetString(4),
                    AcquisitionSource = reader.GetString(5),
                    CreatedAt = DateTime.Parse(reader.GetString(6)),
                    IsActive = reader.GetInt32(7) == 1
                };
            }
            return null;
        }

        public async Task<Student> CreateStudentAsync(Student student)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                INSERT INTO Students (UserId, PreferredInstruments, SkillLevel, LearningGoals, AcquisitionSource, CreatedAt, IsActive)
                VALUES (@userId, @preferredInstruments, @skillLevel, @learningGoals, @acquisitionSource, @createdAt, @isActive);
                SELECT last_insert_rowid();";

            command.Parameters.AddWithValue("@userId", student.UserId);
            command.Parameters.AddWithValue("@preferredInstruments", string.Join(",", student.PreferredInstruments));
            command.Parameters.AddWithValue("@skillLevel", student.SkillLevel);
            command.Parameters.AddWithValue("@learningGoals", student.LearningGoals);
            command.Parameters.AddWithValue("@acquisitionSource", student.AcquisitionSource);
            command.Parameters.AddWithValue("@createdAt", student.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss"));
            command.Parameters.AddWithValue("@isActive", student.IsActive ? 1 : 0);

            var id = Convert.ToInt32(await command.ExecuteScalarAsync());
            student.Id = id;
            return student;
        }

        // Lesson Management
        public async Task<List<Lesson>> GetLessonsAsync()
        {
            var lessons = new List<Lesson>();
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT l.*
                FROM Lessons l
                WHERE l.IsActive = 1";

            using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                lessons.Add(new Lesson
                {
                    Id = reader.GetInt32(0),
                    TeacherId = reader.GetInt32(1),
                    Title = reader.GetString(2),
                    Description = reader.IsDBNull(3) ? null : reader.GetString(3),
                    Instrument = reader.GetString(4),
                    SkillLevel = reader.GetString(5),
                    Price = reader.GetDecimal(6),
                    DurationMinutes = reader.GetInt32(7),
                    Type = (LessonType)reader.GetInt32(8),
                    Location = reader.IsDBNull(9) ? null : reader.GetString(9),
                    CreatedAt = DateTime.Parse(reader.GetString(10)),
                    IsActive = reader.GetInt32(11) == 1
                });
            }
            return lessons;
        }

        // Booking Management
        public async Task<Booking> CreateBookingAsync(Booking booking)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                INSERT INTO Bookings (StudentId, TeacherId, LessonId, ScheduledDateTime, DurationMinutes, TotalAmount, Status, Notes, CreatedAt)
                VALUES (@studentId, @teacherId, @lessonId, @scheduledDateTime, @durationMinutes, @totalAmount, @status, @notes, @createdAt);
                SELECT last_insert_rowid();";

            command.Parameters.AddWithValue("@studentId", booking.StudentId);
            command.Parameters.AddWithValue("@teacherId", booking.TeacherId);
            command.Parameters.AddWithValue("@lessonId", booking.LessonId);
            command.Parameters.AddWithValue("@scheduledDateTime", booking.ScheduledDateTime.ToString("yyyy-MM-dd HH:mm:ss"));
            command.Parameters.AddWithValue("@durationMinutes", booking.DurationMinutes);
            command.Parameters.AddWithValue("@totalAmount", booking.TotalAmount);
            command.Parameters.AddWithValue("@status", (int)booking.Status);
            command.Parameters.AddWithValue("@notes", booking.Notes ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@createdAt", booking.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss"));

            var id = Convert.ToInt32(await command.ExecuteScalarAsync());
            booking.Id = id;
            return booking;
        }

        public async Task<List<Booking>> GetBookingsByStudentIdAsync(int studentId)
        {
            var bookings = new List<Booking>();
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT b.*, l.Title, l.Description, l.Instrument, l.SkillLevel, l.Price,
                       t.UserId as TeacherUserId, tu.FirstName as TeacherFirstName, tu.LastName as TeacherLastName,
                       s.UserId as StudentUserId, su.FirstName as StudentFirstName, su.LastName as StudentLastName
                FROM Bookings b
                JOIN Lessons l ON b.LessonId = l.Id
                JOIN Teachers t ON b.TeacherId = t.Id
                JOIN Users tu ON t.UserId = tu.Id
                JOIN Students s ON b.StudentId = s.Id
                JOIN Users su ON s.UserId = su.Id
                WHERE b.StudentId = @studentId
                ORDER BY b.ScheduledDateTime DESC";

            command.Parameters.AddWithValue("@studentId", studentId);

            using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                bookings.Add(new Booking
                {
                    Id = reader.GetInt32(0),
                    StudentId = reader.GetInt32(1),
                    TeacherId = reader.GetInt32(2),
                    LessonId = reader.GetInt32(3),
                    ScheduledDateTime = DateTime.Parse(reader.GetString(4)),
                    DurationMinutes = reader.GetInt32(5),
                    TotalAmount = reader.GetDecimal(6),
                    Status = (BookingStatus)reader.GetInt32(7),
                    Notes = reader.IsDBNull(8) ? null : reader.GetString(8),
                    CreatedAt = DateTime.Parse(reader.GetString(9))
                });
            }
            return bookings;
        }

        // Payment Management
        public async Task<Payment> CreatePaymentAsync(Payment payment)
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync();

            var command = connection.CreateCommand();
            command.CommandText = @"
                INSERT INTO Payments (BookingId, Amount, PaymentMethod, TransactionId, Status, ProcessedAt)
                VALUES (@bookingId, @amount, @paymentMethod, @transactionId, @status, @processedAt);
                SELECT last_insert_rowid();";

            command.Parameters.AddWithValue("@bookingId", payment.BookingId);
            command.Parameters.AddWithValue("@amount", payment.Amount);
            command.Parameters.AddWithValue("@paymentMethod", payment.PaymentMethod);
            command.Parameters.AddWithValue("@transactionId", payment.TransactionId ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@status", (int)payment.Status);
            command.Parameters.AddWithValue("@processedAt", payment.ProcessedAt.ToString("yyyy-MM-dd HH:mm:ss"));

            var id = Convert.ToInt32(await command.ExecuteScalarAsync());
            payment.Id = id;
            return payment;
        }
    }
}