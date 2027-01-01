using System.Security.Claims;
using CitizenCare.API.Data;
using CitizenCare.API.DTOs;
using CitizenCare.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CitizenCare.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "User")]
public class UserController : ControllerBase
{
    private readonly AppDbContext _db;

    public UserController(AppDbContext db)
    {
        _db = db;
    }

    private int? GetCurrentUserId()
    {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(claim, out var userId) ? userId : null;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<UserDashboardStatsDto>> GetDashboardStats()
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var myRequests = _db.CitizenRequests.Where(r => r.UserId == userId.Value);

        return Ok(new UserDashboardStatsDto
        {
            TotalRequests = await myRequests.CountAsync(),
            PendingRequests = await myRequests.CountAsync(r => r.Status == "Pending"),
            InProgressRequests = await myRequests.CountAsync(r => r.Status == "InProgress"),
            ResolvedRequests = await myRequests.CountAsync(r => r.Status == "Resolved")
        });
    }

    [HttpGet("requests")]
    public async Task<ActionResult<List<UserCitizenRequestDto>>> GetMyRequests()
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var requests = await _db.CitizenRequests
            .Where(r => r.UserId == userId.Value)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new UserCitizenRequestDto
            {
                Id = r.Id,
                Title = r.Title,
                Description = r.Description,
                Status = r.Status,
                CreatedAt = r.CreatedAt,
                UpdatedAt = r.UpdatedAt
            })
            .ToListAsync();

        return Ok(requests);
    }

    [HttpPost("requests")]
    public async Task<ActionResult<UserCitizenRequestDto>> CreateRequest([FromBody] CreateCitizenRequestDto dto)
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var entity = new CitizenRequest
        {
            Title = dto.Title.Trim(),
            Description = dto.Description.Trim(),
            Status = "Pending",
            UserId = userId.Value,
            CreatedAt = DateTime.UtcNow
        };

        _db.CitizenRequests.Add(entity);
        await _db.SaveChangesAsync();

        return Ok(new UserCitizenRequestDto
        {
            Id = entity.Id,
            Title = entity.Title,
            Description = entity.Description,
            Status = entity.Status,
            CreatedAt = entity.CreatedAt,
            UpdatedAt = entity.UpdatedAt
        });
    }
}
