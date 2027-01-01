using CitizenCare.API.Models;
using Microsoft.EntityFrameworkCore;

namespace CitizenCare.API.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (!await db.Users.AnyAsync(u => u.Role == "Admin"))
        {
            db.Users.Add(new User
            {
                FullName = "System Admin",
                Email = "admin@citizencare.lk",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = "Admin"
            });
        }

        var existingUser = await db.Users.FirstOrDefaultAsync(u => u.Email == "user@citizencare.lk");
        if (existingUser is null)
        {
            db.Users.Add(new User
            {
                FullName = "Kasun Perera",
                Email = "user@citizencare.lk",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("User@123"),
                Role = "User"
            });
        }
        else if (existingUser.FullName == "Citizen User")
        {
            existingUser.FullName = "Kasun Perera";
        }

        if (!await db.Users.AnyAsync(u => u.Email == "nimali@citizencare.lk"))
        {
            db.Users.Add(new User
            {
                FullName = "Nimali Silva",
                Email = "nimali@citizencare.lk",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("User@123"),
                Role = "User"
            });
        }

        // Ensure any pre-existing seeded users without a Status are marked Approved
        var usersWithoutStatus = await db.Users.Where(u => u.Status == "").ToListAsync();
        foreach (var u in usersWithoutStatus)
        {
            u.Status = "Approved";
        }

        await db.SaveChangesAsync();

        if (!await db.CitizenRequests.AnyAsync())
        {
            var kasun = await db.Users.FirstOrDefaultAsync(u => u.Email == "user@citizencare.lk");
            var nimali = await db.Users.FirstOrDefaultAsync(u => u.Email == "nimali@citizencare.lk");

            if (kasun is not null && nimali is not null)
            {
                db.CitizenRequests.AddRange(
                    new CitizenRequest
                    {
                        Title = "Street Light Not Working - Galle Road",
                        Description = "Two street lights near the main junction have been off for 3 days.",
                        Status = "Pending",
                        UserId = kasun.Id,
                        CreatedAt = DateTime.UtcNow.AddDays(-2)
                    },
                    new CitizenRequest
                    {
                        Title = "Water Pipe Leak Near Temple Lane",
                        Description = "Clean water is leaking continuously onto the road from the main line.",
                        Status = "InProgress",
                        UserId = kasun.Id,
                        CreatedAt = DateTime.UtcNow.AddDays(-4),
                        UpdatedAt = DateTime.UtcNow.AddDays(-1)
                    },
                    new CitizenRequest
                    {
                        Title = "Garbage Collection Delay",
                        Description = "Waste collection truck did not arrive on Tuesday morning.",
                        Status = "Resolved",
                        UserId = kasun.Id,
                        CreatedAt = DateTime.UtcNow.AddDays(-7),
                        UpdatedAt = DateTime.UtcNow.AddDays(-5)
                    },
                    new CitizenRequest
                    {
                        Title = "Damaged Pedestrian Crossing Sign",
                        Description = "The crossing sign in front of the school is bent and barely visible.",
                        Status = "Pending",
                        UserId = nimali.Id,
                        CreatedAt = DateTime.UtcNow.AddDays(-1)
                    },
                    new CitizenRequest
                    {
                        Title = "Blocked Drainage Canal",
                        Description = "Drainage is blocked after heavy rain causing waterlogging.",
                        Status = "InProgress",
                        UserId = nimali.Id,
                        CreatedAt = DateTime.UtcNow.AddDays(-3),
                        UpdatedAt = DateTime.UtcNow.AddHours(-12)
                    },
                    new CitizenRequest
                    {
                        Title = "Public Park Bench Repair",
                        Description = "Wooden planks on two benches in the community park are broken.",
                        Status = "Resolved",
                        UserId = nimali.Id,
                        CreatedAt = DateTime.UtcNow.AddDays(-9),
                        UpdatedAt = DateTime.UtcNow.AddDays(-6)
                    }
                );

                await db.SaveChangesAsync();
            }
        }
    }
}
