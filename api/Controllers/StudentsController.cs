using Microsoft.AspNetCore.Mvc;
using api.Models;
using api.Services;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StudentsController : ControllerBase
    {
        private readonly DatabaseService _databaseService;

        public StudentsController(DatabaseService databaseService)
        {
            _databaseService = databaseService;
        }

        [HttpPost]
        public async Task<ActionResult<Student>> CreateStudent([FromBody] CreateStudentRequest request)
        {
            try
            {
                var student = new Student
                {
                    UserId = request.UserId,
                    PreferredInstruments = new string[] { request.PreferredInstruments },
                    SkillLevel = request.SkillLevel,
                    LearningGoals = request.LearningGoals,
                    AcquisitionSource = request.AcquisitionSource,
                    CreatedAt = DateTime.Now,
                    IsActive = true
                };

                var createdStudent = await _databaseService.CreateStudentAsync(student);
                return Ok(createdStudent);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating student profile", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Student>> GetStudent(int id)
        {
            try
            {
                var student = await _databaseService.GetStudentByIdAsync(id);
                if (student == null)
                {
                    return NotFound(new { message = "Student not found" });
                }
                return Ok(student);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving student", error = ex.Message });
            }
        }

        [HttpGet("user/{userId}")]
        public async Task<ActionResult<Student>> GetStudentByUserId(int userId)
        {
            try
            {
                var student = await _databaseService.GetStudentByUserIdAsync(userId);
                if (student == null)
                {
                    return NotFound(new { message = "Student not found" });
                }
                return Ok(student);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving student", error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<Student>> UpdateStudent(int id, [FromBody] UpdateStudentRequest request)
        {
            try
            {
                var student = await _databaseService.GetStudentByIdAsync(id);
                if (student == null)
                {
                    return NotFound(new { message = "Student not found" });
                }

                student.PreferredInstruments = request.PreferredInstruments != null ? new string[] { request.PreferredInstruments } : student.PreferredInstruments;
                student.SkillLevel = request.SkillLevel ?? student.SkillLevel;
                student.LearningGoals = request.LearningGoals ?? student.LearningGoals;

                var updatedStudent = await _databaseService.UpdateStudentAsync(student);
                return Ok(updatedStudent);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating student", error = ex.Message });
            }
        }

        [HttpPut("user/{userId}")]
        public async Task<ActionResult<Student>> UpdateStudentByUserId(int userId, [FromBody] UpdateStudentRequest request)
        {
            try
            {
                var student = await _databaseService.GetStudentByUserIdAsync(userId);
                if (student == null)
                {
                    return NotFound(new { message = "Student not found" });
                }

                student.PreferredInstruments = request.PreferredInstruments != null ? new string[] { request.PreferredInstruments } : student.PreferredInstruments;
                student.SkillLevel = request.SkillLevel ?? student.SkillLevel;
                student.LearningGoals = request.LearningGoals ?? student.LearningGoals;

                var updatedStudent = await _databaseService.UpdateStudentAsync(student);
                return Ok(updatedStudent);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating student", error = ex.Message });
            }
        }
    }

    public class CreateStudentRequest
    {
        public int UserId { get; set; }
        public string PreferredInstruments { get; set; } = string.Empty;
        public string SkillLevel { get; set; } = string.Empty;
        public string LearningGoals { get; set; } = string.Empty;
        public string AcquisitionSource { get; set; } = string.Empty;
    }

    public class UpdateStudentRequest
    {
        public string? PreferredInstruments { get; set; }
        public string? SkillLevel { get; set; }
        public string? LearningGoals { get; set; }
    }
}
