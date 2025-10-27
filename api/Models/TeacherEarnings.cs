namespace api.Models
{
    public class TeacherEarnings
    {
        public int TeacherId { get; set; }
        public string TeacherName { get; set; } = string.Empty;
        public string TeacherEmail { get; set; } = string.Empty;
        public int TotalBookings { get; set; }
        public decimal TotalEarnings { get; set; }
        public decimal AverageEarnings { get; set; }
        public decimal MinEarnings { get; set; }
        public decimal MaxEarnings { get; set; }
        public DateTime FirstBooking { get; set; }
        public DateTime LastBooking { get; set; }
        public int CompletedBookings { get; set; }
        public int CancelledBookings { get; set; }
        public decimal PlatformFee { get; set; }
        public decimal NetEarnings { get; set; }
    }
}
