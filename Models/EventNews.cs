using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EventApi.Models;

[Table("Event_News")]
public class EventNews
{
    [Key]
    [Column("ID")]
    public int ID { get; set; }

    [Column("when")]
    public DateTime? When { get; set; }

    [Column("title")]
    public string? Title { get; set; }

    [Column("subtitle")]
    public string? Subtitle { get; set; }

    [Column("content")]
    public string? Content { get; set; }

    [Column("contact")]
    public string? Contact { get; set; }

    [Column("cat")]
    public string? Cat { get; set; }
}