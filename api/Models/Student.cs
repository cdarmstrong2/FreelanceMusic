namespace api.Models
{
    public class Student
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public string[] PreferredInstruments { get; set; } = Array.Empty<string>();
        public string SkillLevel { get; set; } = string.Empty;
        public string LearningGoals { get; set; } = string.Empty;
        public string AcquisitionSource { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public bool IsActive { get; set; } = true;
    }

    public class AcquisitionSourceReport
    {
        public string Source { get; set; } = string.Empty;
        public int Count { get; set; }
        public decimal Percentage { get; set; }
        public int TotalStudents { get; set; }
    }
}
