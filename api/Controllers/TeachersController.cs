using Microsoft.AspNetCore.Mvc;
using api.Models;
using api.Services;
using System.Threading.Tasks;
using System;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TeachersController : ControllerBase
    {
        private readonly DatabaseService _databaseService;

        public TeachersController(DatabaseService databaseService)
        {
            _databaseService = databaseService;
        }

        [HttpGet]
        public async Task<ActionResult<List<Teacher>>> GetTeachers()
        {
            try
            {
                var teachers = await _databaseService.GetAllTeachersAsync();
                return Ok(teachers);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving teachers", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Teacher>> GetTeacher(int id)
        {
            try
            {
                var teacher = await _databaseService.GetTeacherByIdAsync(id);
                if (teacher == null)
                {
                    return NotFound(new { message = "Teacher not found" });
                }
                return Ok(teacher);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving teacher", error = ex.Message });
            }
        }
    }
}
