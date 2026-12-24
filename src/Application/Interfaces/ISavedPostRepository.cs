using MyApp.Domain.Entities;
using MyApp.Domain.ValueObjects;

namespace MyApp.Application.Interfaces;

public interface ISavedPostRepository
{
    Task<bool> Exists(UserId userId, PostId postId, CancellationToken ct);
    Task Add(SavedPost entity, CancellationToken ct);
    Task Remove(UserId userId, PostId postId, CancellationToken ct);
    Task<List<(SavedPost Saved, Post Post)>> GetVisibleByUser(UserId userId, CancellationToken ct);
}