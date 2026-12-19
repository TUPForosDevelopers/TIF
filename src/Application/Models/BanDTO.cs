using MyApp.Domain.Entities;
using MyApp.Domain.ValueObjects;

namespace MyApp.Application.Models;

public record BanDTO(
    Guid Id,
    Guid UserId,
    string UserName,
    Guid AdminId,
    string AdminName,
    DateTime StartDate,
    DateTime EndDate,
    int Duration,
    string Reason,
    string Status
    )
{
    private const string UnknownName = "Usuario desconocido";

    public static BanDTO Create(Ban entity, IReadOnlyDictionary<UserId, string> names)
    {
        return new BanDTO(
            entity.Id,
            entity.UserId,
            names.GetValueOrDefault(entity.UserId, UnknownName),
            entity.AdminId,
            names.GetValueOrDefault(entity.AdminId, UnknownName),
            entity.StartDate,
            entity.EndDate,
            entity.Duration,
            entity.Reason,
            entity.Status.ToString()
        );
    }

    public static List<BanDTO> CreateList(IEnumerable<Ban> entities, IReadOnlyDictionary<UserId, string> names)
    {
        return entities.Select(entity => Create(entity, names)).ToList();
    }
}