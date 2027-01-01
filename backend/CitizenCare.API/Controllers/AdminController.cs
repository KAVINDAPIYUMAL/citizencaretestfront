using CitizenCare.API.Data;
using CitizenCare.API.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CitizenCare.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private static readonly string[] ValidStatuses = { "Pending", "InProgress", "Resolved" };
    private static readonly string[] ValidUserStatuses = { "Approved", "Rejected" };

    private readonly AppDbContext _db;

    public AdminController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<AdminDashboardStatsDto>> GetDashboardStats()
    {
        var totalUsers = await _db.Users.CountAsync(u => u.Role == "User");
        var pendingUsers = await _db.Users.CountAsync(u => u.Role == "User" && u.Status == "Pending");
        var totalAdmins = await _db.Users.CountAsync(u => u.Role == "Admin");
        var totalRequests = await _db.CitizenRequests.CountAsync();
        var pendingRequests = await _db.CitizenRequests.CountAsync(r => r.Status == "Pending");
        var inProgressRequests = await _db.CitizenRequests.CountAsync(r => r.Status == "InProgress");
        var resolvedRequests = await _db.CitizenRequests.CountAsync(r => r.Status == "Resolved");

        return Ok(new AdminDashboardStatsDto
        {
            TotalUsers = totalUsers,
            PendingUsers = pendingUsers,
            TotalAdmins = totalAdmins,
            TotalRequests = totalRequests,
            PendingRequests = pendingRequests,
            InProgressRequests = inProgressRequests,
            ResolvedRequests = resolvedRequests
        });
    }

    [HttpGet("users")]
    public async Task<ActionResult<List<AdminUserDto>>> GetAllUsers()
    {
        var users = await _db.Users
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => new AdminUserDto
            {
                Id = u.Id,
                FullName = u.FullName,
                Email = u.Email,
                Role = u.Role,
                Status = u.Status,
                CreatedAt = u.CreatedAt,
                RequestCount = u.CitizenRequests.Count
            })
            .ToListAsync();

        return Ok(users);
    }

    [HttpPut("users/{id:int}/status")]
    public async Task<ActionResult<AdminUserDto>> UpdateUserStatus(int id, [FromBody] UpdateRequestStatusDto dto)
    {
        if (!ValidUserStatuses.Contains(dto.Status))
        {
            return BadRequest(new { message = "Invalid user status. Allowed values: Approved, Rejected." });
        }

        var user = await _db.Users
            .Include(u => u.CitizenRequests)
            .FirstOrDefaultAsync(u => u.Id == id);

        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        if (user.Role == "Admin")
        {
            return BadRequest(new { message = "Cannot change approval status of an Admin account." });
        }

        user.Status = dto.Status;
        await _db.SaveChangesAsync();

        return Ok(new AdminUserDto
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role,
            Status = user.Status,
            CreatedAt = user.CreatedAt,
            RequestCount = user.CitizenRequests.Count
        });
    }

    [HttpGet("requests")]
    public async Task<ActionResult<List<AdminCitizenRequestDto>>> GetAllRequests([FromQuery] string? status)
    {
        var query = _db.CitizenRequests
            .Include(r => r.User)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status) && status != "All")
        {
            query = query.Where(r => r.Status == status);
        }

        var requests = await query
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new AdminCitizenRequestDto
            {
                Id = r.Id,
                Title = r.Title,
                Description = r.Description,
                Status = r.Status,
                UserId = r.UserId,
                UserFullName = r.User.FullName,
                UserEmail = r.User.Email,
                CreatedAt = r.CreatedAt,
                UpdatedAt = r.UpdatedAt
            })
            .ToListAsync();

        return Ok(requests);
    }

    [HttpPut("requests/{id:int}/status")]
    public async Task<ActionResult<AdminCitizenRequestDto>> UpdateRequestStatus(int id, [FromBody] UpdateRequestStatusDto dto)
    {
        if (!ValidStatuses.Contains(dto.Status))
        {
            return BadRequest(new { message = "Invalid status. Allowed values: Pending, InProgress, Resolved." });
        }

        var req = await _db.CitizenRequests
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (req is null)
        {
            return NotFound(new { message = "Citizen request not found." });
        }

        req.Status = dto.Status;
        req.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new AdminCitizenRequestDto
        {
            Id = req.Id,
            Title = req.Title,
            Description = req.Description,
            Status = req.Status,
            UserId = req.UserId,
            UserFullName = req.User.FullName,
            UserEmail = req.User.Email,
            CreatedAt = req.CreatedAt,
            UpdatedAt = req.UpdatedAt
        });
    }

    [HttpDelete("requests/{id:int}")]
    public async Task<IActionResult> DeleteRequest(int id)
    {
        var req = await _db.CitizenRequests.FindAsync(id);
        if (req is null)
        {
            return NotFound(new { message = "Citizen request not found." });
        }

        _db.CitizenRequests.Remove(req);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Citizen request deleted." });
    }
}
