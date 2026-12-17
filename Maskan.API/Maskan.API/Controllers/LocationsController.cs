using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Maskan.API.Data;

namespace Maskan.API.Controllers
{
    [AllowAnonymous]
    [ApiController]
    [Route("api/[controller]")]
    [Produces("application/json")]
    public class LocationsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LocationsController(ApplicationDbContext context) => _context = context;

        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<ActionResult> GetLocations(CancellationToken cancellationToken)
        {
            var cities = await _context.Cities
                .AsNoTracking()
                .OrderBy(c => c.CityId)
                .Select(c => new
                {
                    id = c.CityId,
                    nameEn = c.CityNameEn,
                    nameAr = c.CityNameAr,
                    districts = c.Districts
                        .OrderBy(d => d.DistrictId)
                        .Select(d => new
                        {
                            id = d.DistrictId,
                            nameEn = d.DistrictNameEn,
                            nameAr = d.DistrictNameAr
                        })
                        .ToList()
                })
                .ToListAsync(cancellationToken);

            return Ok(cities);
        }
    }
}
