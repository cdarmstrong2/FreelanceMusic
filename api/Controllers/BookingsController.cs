using Microsoft.AspNetCore.Mvc;
using api.Models;
using api.Services;

namespace api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookingsController : ControllerBase
    {
        private readonly DatabaseService _databaseService;

        public BookingsController(DatabaseService databaseService)
        {
            _databaseService = databaseService;
        }

        [HttpGet]
        public async Task<ActionResult<List<Booking>>> GetAllBookings()
        {
            try
            {
                var bookings = await _databaseService.GetAllBookingsAsync();
                return Ok(bookings);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving bookings", error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult<Booking>> CreateBooking([FromBody] CreateBookingRequest request)
        {
            try
            {
                var booking = new Booking
                {
                    StudentId = request.StudentId,
                    TeacherId = request.TeacherId,
                    LessonId = request.LessonId,
                    ScheduledDateTime = request.ScheduledDateTime,
                    DurationMinutes = request.DurationMinutes,
                    TotalAmount = request.TotalAmount,
                    Status = BookingStatus.Pending,
                    Notes = request.Notes,
                    CreatedAt = DateTime.Now
                };

                var createdBooking = await _databaseService.CreateBookingAsync(booking);
                return Ok(createdBooking);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        [HttpGet("student/{studentId}")]
        public async Task<ActionResult<List<Booking>>> GetStudentBookings(int studentId)
        {
            try
            {
                var bookings = await _databaseService.GetBookingsByStudentIdAsync(studentId);
                return Ok(bookings);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }
    }

    public class CreateBookingRequest
    {
        public int StudentId { get; set; }
        public int TeacherId { get; set; }
        public int LessonId { get; set; }
        public DateTime ScheduledDateTime { get; set; }
        public int DurationMinutes { get; set; }
        public decimal TotalAmount { get; set; }
        public string Notes { get; set; } = string.Empty;
    }
}
