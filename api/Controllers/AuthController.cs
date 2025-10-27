using Microsoft.AspNetCore.Mvc;
using api.Models;
using api.Services;
using System.Security.Cryptography;
using System.Text;

namespace api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly DatabaseService _databaseService;

        public AuthController(DatabaseService databaseService)
        {
            _databaseService = databaseService;
        }

        [HttpPost("login")]
        public async Task<ActionResult<User>> Login([FromBody] LoginRequest request)
        {
            try
            {
                var user = await _databaseService.GetUserByEmailAsync(request.Email);
                if (user == null)
                {
                    return BadRequest(new { message = "Invalid email or password" });
                }

                var hashedPassword = HashPassword(request.Password);
                if (user.PasswordHash != hashedPassword)
                {
                    return BadRequest(new { message = "Invalid email or password" });
                }

                // Remove password hash from response
                user.PasswordHash = string.Empty;
                return Ok(user);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        [HttpGet("users")]
        public async Task<ActionResult<List<User>>> GetAllUsers()
        {
            try
            {
                var users = await _databaseService.GetAllUsersAsync();
                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        [HttpPost("register")]
        public async Task<ActionResult<User>> Register([FromBody] RegisterRequest request)
        {
            try
            {
                // Check if user already exists
                var existingUser = await _databaseService.GetUserByEmailAsync(request.Email);
                if (existingUser != null)
                {
                    return BadRequest(new { message = "User already exists" });
                }

                // Create new user
                var user = new User
                {
                    Email = request.Email,
                    PasswordHash = HashPassword(request.Password),
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    PhoneNumber = request.PhoneNumber,
                    Role = (UserRole)request.Role,
                    CreatedAt = DateTime.Now,
                    IsActive = true
                };

                var createdUser = await _databaseService.CreateUserAsync(user);

                // Create teacher or student profile based on role
                if (request.Role == 1) // Teacher
                {
                    var teacher = new Teacher
                    {
                        UserId = createdUser.Id,
                        Bio = request.Bio,
                        Experience = request.Experience,
                        HourlyRate = request.HourlyRate ?? 0,
                        Specialties = request.Specialties,
                        CreatedAt = DateTime.Now,
                        IsActive = true
                    };
                    await _databaseService.CreateTeacherAsync(teacher);
                }
                else if (request.Role == 2) // Student
                {
                    var student = new Student
                    {
                        UserId = createdUser.Id,
                        PreferredInstruments = request.PreferredInstruments ?? new string[0],
                        SkillLevel = request.SkillLevel ?? "Beginner",
                        LearningGoals = request.LearningGoals ?? "",
                        AcquisitionSource = request.AcquisitionSource ?? "Other",
                        CreatedAt = DateTime.Now,
                        IsActive = true
                    };
                    await _databaseService.CreateStudentAsync(student);
                }

                // Remove password hash from response
                createdUser.PasswordHash = string.Empty;
                return Ok(createdUser);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        [HttpPut("users/{id}")]
        public async Task<ActionResult<User>> UpdateUser(int id, [FromBody] UpdateUserRequest request)
        {
            try
            {
                var user = await _databaseService.GetUserByIdAsync(id);
                if (user == null)
                {
                    return NotFound(new { message = "User not found" });
                }

                // Update user fields
                user.FirstName = request.FirstName ?? user.FirstName;
                user.LastName = request.LastName ?? user.LastName;
                user.Email = request.Email ?? user.Email;
                user.PhoneNumber = request.PhoneNumber ?? user.PhoneNumber;

                var updatedUser = await _databaseService.UpdateUserAsync(user);
                
                // Remove password hash from response
                updatedUser.PasswordHash = string.Empty;
                return Ok(updatedUser);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        private string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashedBytes);
        }
    }

    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class RegisterRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public int Role { get; set; }
        
        // Teacher fields
        public string? Bio { get; set; }
        public string? Experience { get; set; }
        public decimal? HourlyRate { get; set; }
        public string? Specialties { get; set; }
        
        // Student fields
        public string[]? PreferredInstruments { get; set; }
        public string? SkillLevel { get; set; }
        public string? LearningGoals { get; set; }
        public string? AcquisitionSource { get; set; }
    }

    public class UpdateUserRequest
    {
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
    }
}
