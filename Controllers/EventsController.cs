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

    // GET api/events/5  (handy for an edit form)
    [HttpGet("{id:int}")]
    [Produces("application/xml")]
    public async Task<ActionResult<EventDto>> GetById(int id)
    {
        var dto = await _context.EventNews
            .AsNoTracking()
            .Where(e => e.ID == id)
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
            .FirstOrDefaultAsync();

        if (dto == null) return NotFound();
        return dto;
    }

    // PUT api/events/5
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] EventDto dto)
    {
        if (dto.Id != 0 && dto.Id != id)
            return BadRequest("Id in URL does not match Id in body.");

        var entity = await _context.EventNews.FindAsync(id);
        if (entity == null) return NotFound();

        entity.When = dto.When;
        entity.Title = dto.Title;
        entity.Subtitle = dto.Subtitle;
        entity.Content = dto.Content;
        entity.Contact = dto.Contact;
        entity.Cat = dto.Cat;

        await _context.SaveChangesAsync();
        return NoContent(); // 204
    }

    // DELETE api/events/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var entity = await _context.EventNews.FindAsync(id);
        if (entity == null) return NotFound();

        _context.EventNews.Remove(entity);
        await _context.SaveChangesAsync();
        return NoContent(); // 204
    }
}