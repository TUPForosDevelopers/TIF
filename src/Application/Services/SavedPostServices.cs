using MyApp.Application.Abstractions;
using MyApp.Application.Interfaces;
using MyApp.Application.Models;
using MyApp.Domain.Entities;
using MyApp.Domain.Exceptions;
using MyApp.Domain.ValueObjects;

namespace MyApp.Application.Services;

public sealed class SavedPostServices
{
    private readonly ISavedPostRepository _saved;
    private readonly IPostRepository _posts;
    private readonly IClock _clock;

    public SavedPostServices(ISavedPostRepository saved, IPostRepository posts, IClock clock)
    {
        _saved = saved;
        _posts = posts;
        _clock = clock;
    }

    public async Task Save(Guid postId, Guid userId, CancellationToken ct)
    {
        Post? post = await _posts.GetById((PostId)postId, ct);
        if (post is null || post.Invisible)
            throw new NotFoundException("Requested post not found");

        if (await _saved.Exists((UserId)userId, post.Id, ct))
            return;

        await _saved.Add(new SavedPost((UserId)userId, post.Id, _clock.UtcNow), ct);
    }

    public async Task Unsave(Guid postId, Guid userId, CancellationToken ct)
    {
        await _saved.Remove((UserId)userId, (PostId)postId, ct);
    }

    public async Task<List<SavedPostDTO>> GetMine(Guid userId, CancellationToken ct)
    {
        var rows = await _saved.GetVisibleByUser((UserId)userId, ct);

        return rows
            .OrderByDescending(row => row.Saved.SavedAt)
            .Select(row => new SavedPostDTO(PostDTO.Create(row.Post), row.Saved.SavedAt))
            .ToList();
    }
}