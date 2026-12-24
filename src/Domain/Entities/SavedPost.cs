using MyApp.Domain.Exceptions;
using MyApp.Domain.ValueObjects;

namespace MyApp.Domain.Entities;

public sealed class SavedPost
{
    public UserId UserId { get; private set; }
    public PostId PostId { get; private set; }
    public DateTimeOffset SavedAt { get; private set; }

    private SavedPost() { }

    public SavedPost(UserId userId, PostId postId, DateTimeOffset savedAt)
    {
        if (userId.IsEmpty)
            throw new DomainException("User id is required.");
        if (postId.IsEmpty)
            throw new DomainException("Post id is required.");

        UserId = userId;
        PostId = postId;
        SavedAt = savedAt;
    }
}