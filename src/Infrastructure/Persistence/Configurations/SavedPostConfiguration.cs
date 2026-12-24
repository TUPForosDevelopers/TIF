namespace MyApp.Infrastructure.Persistence.Configurations;

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyApp.Domain.Entities;
using MyApp.Domain.ValueObjects;

public sealed class SavedPostConfiguration : IEntityTypeConfiguration<SavedPost>
{
    public void Configure(EntityTypeBuilder<SavedPost> builder)
    {
        builder.ToTable("SavedPosts");

        builder.HasKey(s => new { s.UserId, s.PostId });

        builder.Property(s => s.UserId)
            .HasConversion(id => id.Value, v => new UserId(v));

        builder.Property(s => s.PostId)
            .HasConversion(id => id.Value, v => new PostId(v));

        builder.Property(s => s.SavedAt).IsRequired();

        // Un guardado no tiene sentido sin su usuario ni su publicación.
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(s => s.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<Post>()
            .WithMany()
            .HasForeignKey(s => s.PostId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(s => s.PostId);
    }
}