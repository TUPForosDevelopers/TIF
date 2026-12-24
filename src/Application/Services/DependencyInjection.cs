namespace MyApp.Application;

using Microsoft.Extensions.DependencyInjection;
using MyApp.Application.Services;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<UserServices>();
        services.AddScoped<PostServices>();
        services.AddScoped<CommentServices>();
        services.AddScoped<BanServices>();
        services.AddScoped<ReactionServices>();
        services.AddScoped<ForumServices>();
        services.AddScoped<AuthServices>();
        services.AddScoped<TimeServices>();
        services.AddScoped<SavedPostServices>();
        // register other handlers here as you add them

        return services;
    }
}