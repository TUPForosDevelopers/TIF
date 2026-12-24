using Microsoft.EntityFrameworkCore;
using MyApp.Application.Interfaces;
using MyApp.Domain.Entities;
using MyApp.Domain.ValueObjects;

namespace MyApp.Infrastructure.Persistence.Repositories;

public sealed class SavedPostRepository : ISavedPostRepository
{
    private readonly ApplicationDbContext _context;

    public SavedPostRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public Task<bool> Exists(UserId userId, PostId postId, CancellationToken ct)
    {
        return _context.SavedPosts.AnyAsync(s => s.UserId == userId && s.PostId == postId, ct);
    }

    public async Task Add(SavedPost entity, CancellationToken ct)
    {
        _context.SavedPosts.Add(entity);
        try
        {
            await _context.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            // Dos pedidos simultáneos (por ejemplo, un doble clic) pueden chocar con la clave.
            // Si ya quedó guardado, el resultado es el que se buscaba: no es un error.
            _context.Entry(entity).State = EntityState.Detached;
            if (!await Exists(entity.UserId, entity.PostId, ct))
                throw;
        }
    }

    public async Task Remove(UserId userId, PostId postId, CancellationToken ct)
    {
        await _context.SavedPosts
            .Where(s => s.UserId == userId && s.PostId == postId)
            .ExecuteDeleteAsync(ct);
    }

    public async Task<List<(SavedPost Saved, Post Post)>> GetVisibleByUser(UserId userId, CancellationToken ct)
    {
        var rows = await _context.SavedPosts
            .Where(s => s.UserId == userId)
            .Join(_context.Posts, s => s.PostId, p => p.Id, (s, p) => new { Saved = s, Post = p })
            .Where(x => !x.Post.HiddenByUser && !x.Post.SuppressedByAdmin)
            .ToListAsync(ct);

        return rows.Select(x => (x.Saved, x.Post)).ToList();
    }
}