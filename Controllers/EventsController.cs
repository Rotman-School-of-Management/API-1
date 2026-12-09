using EventApi.Data;
using EventApi.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/events")]
public class EventsController : ControllerBase
{
    private readonly AppDbContext _context;

    public EventsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    [Produces("application/xml")]
    public async Task<ActionResult<EventList>> Get()
    {
        var items = await _context.EventNews
            .AsNoTracking()
            .OrderByDescending(e => e.When)
            .Select(e => new EventDto
            {
                Id = e.ID,
                When = e.When,
                Title = e.Title,
                Subtitle = e.Subtitle,
                Content = e.Content,
                Contact = e.Contact,
                Cat = e.Cat
            })
            .ToListAsync();

        return new EventList { Items = items };
    }
}