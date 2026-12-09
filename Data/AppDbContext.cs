using EventApi.Models;
using Microsoft.EntityFrameworkCore;

namespace EventApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<EventNews> EventNews => Set<EventNews>();
}