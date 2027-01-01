using System.ComponentModel.DataAnnotations;

namespace CitizenCare.API.DTOs;

public class AdminDashboardStatsDto
{
    public int TotalUsers { get; set; }
    public int PendingUsers { get; set; }
    public int TotalAdmins { get; set; }
    public int TotalRequests { get; set; }
    public int PendingRequests { get; set; }
    public int InProgressRequests { get; set; }
    public int ResolvedRequests { get; set; }
}

public class AdminUserDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public int RequestCount { get; set; }
}

public class AdminCitizenRequestDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int UserId { get; set; }
    public string UserFullName { get; set; } = string.Empty;
    public string UserEmail { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class UpdateRequestStatusDto
{
    [Required]
    public string Status { get; set; } = string.Empty;
}
