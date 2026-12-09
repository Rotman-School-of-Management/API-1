using System.Xml.Serialization;

namespace EventApi.Dtos;

[XmlRoot("EventList")]
public class EventList
{
    [XmlElement("Event")]
    public List<EventDto> Items { get; set; } = new();
}

public class EventDto
{
    public int Id { get; set; }
    public DateTime? When { get; set; }
    public string? Title { get; set; }
    public string? Subtitle { get; set; }
    public string? Content { get; set; }
    public string? Contact { get; set; }
    public string? Cat { get; set; }
}