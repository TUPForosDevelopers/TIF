namespace MyApp.Application.Models;

public record SavedPostDTO(PostDTO Post, DateTimeOffset SavedAt);