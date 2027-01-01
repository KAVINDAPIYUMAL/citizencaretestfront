using CitizenCare.API.Models;
using Microsoft.EntityFrameworkCore;

namespace CitizenCare.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<CitizenRequest> CitizenRequests => Set<CitizenRequest>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasIndex(rt => rt.Token).IsUnique();
            entity.HasOne(rt => rt.User)
                  .WithMany(u => u.RefreshTokens)
                  .HasForeignKey(rt => rt.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CitizenRequest>(entity =>
        {
            entity.HasOne(cr => cr.User)
                  .WithMany(u => u.CitizenRequests)
                  .HasForeignKey(cr => cr.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
