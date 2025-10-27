namespace api.Models
{
    public class Booking
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public Student Student { get; set; } = null!;
        public int TeacherId { get; set; }
        public Teacher Teacher { get; set; } = null!;
        public int LessonId { get; set; }
        public Lesson Lesson { get; set; } = null!;
        public DateTime ScheduledDateTime { get; set; }
        public int DurationMinutes { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal PlatformFee { get; set; }
        public decimal TeacherAmount { get; set; }
        public BookingStatus Status { get; set; }
        public string Notes { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime? CancelledAt { get; set; }
        public string CancellationReason { get; set; } = string.Empty;
    }

    public enum BookingStatus
    {
        Pending,
        Confirmed,
        Completed,
        Cancelled,
        NoShow
    }

    public class LessonBooking
    {
        public int BookingId { get; set; }
        public DateTime ScheduledDateTime { get; set; }
        public int DurationMinutes { get; set; }
        public decimal TotalAmount { get; set; }
        public BookingStatus Status { get; set; }
        public string Notes { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public Lesson Lesson { get; set; } = null!;
        public User Teacher { get; set; } = null!;
        public User Student { get; set; } = null!;
    }

    public class RecurringBookingSeries
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public Student Student { get; set; } = null!;
        public int TeacherId { get; set; }
        public Teacher Teacher { get; set; } = null!;
        public int LessonId { get; set; }
        public Lesson Lesson { get; set; } = null!;
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public RecurringFrequency Frequency { get; set; }
        public int DurationMinutes { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal PlatformFee { get; set; }
        public decimal TeacherAmount { get; set; }
        public string Notes { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public bool IsActive { get; set; } = true;
        public DateTime? CancelledAt { get; set; }
        public string CancellationReason { get; set; } = string.Empty;
    }

    public enum RecurringFrequency
    {
        Weekly,
        BiWeekly,
        Monthly
    }

    public class RecurringBookingInstance
    {
        public int Id { get; set; }
        public int SeriesId { get; set; }
        public RecurringBookingSeries Series { get; set; } = null!;
        public int BookingId { get; set; }
        public Booking Booking { get; set; } = null!;
        public DateTime ScheduledDateTime { get; set; }
        public bool IsCancelled { get; set; } = false;
        public DateTime? CancelledAt { get; set; }
        public string CancellationReason { get; set; } = string.Empty;
    }

    public class SheetMusic
    {
        public int Id { get; set; }
        public int BookingId { get; set; }
        public Booking Booking { get; set; } = null!;
        public string FileName { get; set; } = string.Empty;
        public string OriginalFileName { get; set; } = string.Empty;
        public string FilePath { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public long FileSize { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Composer { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime UploadedAt { get; set; } = DateTime.Now;
        public int UploadedBy { get; set; } // Student ID
    }
}
