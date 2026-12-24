using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApp.Application.Models;
using MyApp.Application.Services;
using MyApp.Web.Extensions;

namespace MyApp.Web.Controllers;

[ApiController]
[Route("[controller]")]
[Authorize]
public class SavedPostController : ControllerBase
{
    private readonly SavedPostServices _services;

    public SavedPostController(SavedPostServices services)
    {
        _services = services;
    }

    [HttpGet]
    public async Task<ActionResult<List<SavedPostDTO>>> GetMine(CancellationToken ct)
    {
        return Ok(await _services.GetMine(User.GetAuthenticatedUserId(), ct));
    }

    [HttpPut("{postId:guid}")]
    public async Task<IActionResult> Save([FromRoute] Guid postId, CancellationToken ct)
    {
        await _services.Save(postId, User.GetAuthenticatedUserId(), ct);
        return NoContent();
    }

    [HttpDelete("{postId:guid}")]
    public async Task<IActionResult> Unsave([FromRoute] Guid postId, CancellationToken ct)
    {
        await _services.Unsave(postId, User.GetAuthenticatedUserId(), ct);
        return NoContent();
    }
}