using Almacen.Models;
using Almacen.Services;
using Microsoft.AspNetCore.Mvc;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace Almacen.Controllers
{
    [Route("v1/[controller]")]
    [ApiController]
    public class ProveedorController : ControllerBase
    {
        private readonly IProveedorSPService _servicioProveedor;
        public ProveedorController(IProveedorSPService servicioProveedor)
        {
            _servicioProveedor = servicioProveedor;
        }

        [HttpGet(nameof(GetAllProveedores))]
        public async Task<IEnumerable<Proveedor>> GetAllProveedores()
        {
            var datos = await _servicioProveedor.GetAllProveedores();
            return datos;
        }

        [HttpGet("{id}", Name = "GetProveedorId")]
        public async Task<IActionResult> GetProveedorId(int id)
        {
            var proveedor = await _servicioProveedor.GetProveedorId(id);
            if (proveedor == null) return NotFound();
            return Ok(proveedor);
        }

        [HttpPost(nameof(PostProveedor))]
        public async Task<IActionResult> PostProveedor([FromBody] Proveedor nuevoProveedor)
        {
            if (nuevoProveedor == null) return BadRequest();
            var res = await _servicioProveedor.PostProveedor(nuevoProveedor);
            return CreatedAtRoute("GetProveedorId", new { id = res.ProveedorID }, res);
        }

        [HttpPatch("{id}", Name = "PatchProveedor")]
        public async Task<IActionResult> PatchProveedor(int id, [FromBody] Proveedor proveedor)
        {
            if (proveedor == null) return BadRequest();
            var res = await _servicioProveedor.PatchProveedor(id, proveedor);
            return Ok(res);
        }

        [HttpDelete("{id}", Name = "DeleteProveedor")]
        public async Task<IActionResult> DeleteProveedor(int id)
        {
            var res = await _servicioProveedor.DeleteProveedor(id);
            if (res == null) return NotFound();
            return Ok(res);
        }
    }
}
