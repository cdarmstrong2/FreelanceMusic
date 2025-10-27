namespace api.Models
{
    public class RevenueReport
    {
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public decimal TotalRevenue { get; set; }
        public decimal PlatformFees { get; set; }
        public decimal TeacherPayouts { get; set; }
        public int TotalBookings { get; set; }
        public int CompletedBookings { get; set; }
        public int CancelledBookings { get; set; }
    }

    public class QuarterlyRevenue
    {
        public string Quarter { get; set; } = string.Empty;
        public int Year { get; set; }
        public int QuarterNumber { get; set; }
        public decimal TotalRevenue { get; set; }
        public decimal PlatformFees { get; set; }
        public decimal TeacherPayouts { get; set; }
        public int TotalBookings { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
    }

    public class TeacherReport
    {
        public int TeacherId { get; set; }
        public string TeacherName { get; set; } = string.Empty;
        public int TotalBookings { get; set; }
        public int CompletedBookings { get; set; }
        public decimal TotalEarnings { get; set; }
        public decimal PlatformFees { get; set; }
        public decimal NetEarnings { get; set; }
        public double AverageRating { get; set; }
    }

    public class BookingReport
    {
        public DateTime Date { get; set; }
        public int TotalBookings { get; set; }
        public int VirtualBookings { get; set; }
        public int InPersonBookings { get; set; }
        public decimal TotalRevenue { get; set; }
        public string MostPopularInstrument { get; set; } = string.Empty;
    }

    public class InstrumentPopularityReport
    {
        public string Instrument { get; set; } = string.Empty;
        public int LessonCount { get; set; }
        public int TotalBookings { get; set; }
        public decimal Percentage { get; set; }
        public int Rank { get; set; }
        public decimal AveragePrice { get; set; }
        public int VirtualLessons { get; set; }
        public int InPersonLessons { get; set; }
    }

    public class StudentRevenueReport
    {
        public List<StudentRevenue> StudentRevenues { get; set; } = new List<StudentRevenue>();
        public decimal TotalRevenue { get; set; }
        public List<int> Top50PercentStudents { get; set; } = new List<int>();
        public decimal Top50PercentRevenue { get; set; }
        public decimal Top50PercentPercentage { get; set; }
        public int TotalStudents { get; set; }
        public int StudentsInTop50Percent { get; set; }
    }

    public class StudentRevenue
    {
        public int StudentId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public string StudentEmail { get; set; } = string.Empty;
        public int TotalBookings { get; set; }
        public decimal TotalRevenue { get; set; }
        public decimal AverageRevenue { get; set; }
        public decimal MinRevenue { get; set; }
        public decimal MaxRevenue { get; set; }
        public decimal RevenuePercentage { get; set; }
        public decimal CumulativePercentage { get; set; }
        public DateTime FirstBooking { get; set; }
        public DateTime LastBooking { get; set; }
        public int CompletedBookings { get; set; }
        public int CancelledBookings { get; set; }
    }
}
