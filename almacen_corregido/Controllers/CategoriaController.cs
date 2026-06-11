using Microsoft.AspNetCore.Mvc;
using Almacen.Models;
using Almacen.Services;

namespace Almacen.Controllers
{
    [Route("v1/[controller]")]
    [ApiController]
    public class CategoriaController : ControllerBase
    {
        private readonly ICategoriaSPService _servicioCategoria;
        public CategoriaController(ICategoriaSPService servicioCategoria)
        {
            _servicioCategoria = servicioCategoria;
        }

        [HttpGet(nameof(GetAllCategorias))]
        public async Task<IEnumerable<Categoria>> GetAllCategorias()
        {
            return await _servicioCategoria.GetAllCategorias();
        }

        [HttpGet("{id}", Name = "GetCategoriaId")]
        public async Task<IActionResult> GetCategoriaId(int id)
        {
            var categoria = await _servicioCategoria.GetCategoriaId(id);
            if (categoria == null) return NotFound();
            return Ok(categoria);
        }

        [HttpPost(nameof(PostCategoria))]
        public async Task<IActionResult> PostCategoria([FromBody] Categoria nuevaCategoria)
        {
            if (nuevaCategoria == null) return BadRequest();
            var res = await _servicioCategoria.PostCategoria(nuevaCategoria);
            return CreatedAtRoute("GetCategoriaId", new { id = res.CategoriaID }, res);
        }

        [HttpPatch("{id}", Name = "PatchCategoria")]
        public async Task<IActionResult> PatchCategoria(int id, [FromBody] Categoria categoria)
        {
            if (categoria == null) return BadRequest();
            var res = await _servicioCategoria.PatchCategoria(id, categoria);
            return Ok(res);
        }

        [HttpDelete("{id}", Name = "DeleteCategoria")]
        public async Task<IActionResult> DeleteCategoria(int id)
        {
            var res = await _servicioCategoria.DeleteCategoria(id);
            if (res == null) return NotFound();
            return Ok(res);
        }
    }
}
