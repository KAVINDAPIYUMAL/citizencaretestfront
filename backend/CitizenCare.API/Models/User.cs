using System.ComponentModel.DataAnnotations;

namespace CitizenCare.API.Models;

public class User
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    /// <summary>
    /// Supported roles: "Admin" or "User"
    /// </summary>
    [Required]
    [MaxLength(20)]
    public string Role { get; set; } = "User";

    /// <summary>
    /// Supported statuses: "Pending", "Approved", "Rejected"
    /// </summary>
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Approved";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    public ICollection<CitizenRequest> CitizenRequests { get; set; } = new List<CitizenRequest>();
}
