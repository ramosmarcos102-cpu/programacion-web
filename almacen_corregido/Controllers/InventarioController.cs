using Microsoft.AspNetCore.Mvc;
using Almacen.Models;
using Almacen.Services;

namespace Almacen.Controllers
{
    [Route("v1/[controller]")]
    [ApiController]
    public class InventarioController : ControllerBase
    {
        private readonly IInventarioSPService _servicioInventario;
        public InventarioController(IInventarioSPService servicioInventario)
        {
            _servicioInventario = servicioInventario;
        }

        [HttpGet(nameof(GetAllMovimientos))]
        public async Task<IEnumerable<Inventario>> GetAllMovimientos()
        {
            return await _servicioInventario.GetAllMovimientos();
        }

        [HttpGet("{id}", Name = "GetMovimientoId")]
        public async Task<IActionResult> GetMovimientoId(int id)
        {
            var movimiento = await _servicioInventario.GetMovimientoId(id);
            if (movimiento == null) return NotFound();
            return Ok(movimiento);
        }

        [HttpGet("producto/{productoId}", Name = "GetMovimientosPorProducto")]
        public async Task<IActionResult> GetMovimientosPorProducto(int productoId)
        {
            var movimientos = await _servicioInventario.GetMovimientosPorProducto(productoId);
            return Ok(movimientos);
        }

        [HttpPost(nameof(PostMovimiento))]
        public async Task<IActionResult> PostMovimiento([FromBody] Inventario nuevoMovimiento)
        {
            if (nuevoMovimiento == null) return BadRequest();
            var res = await _servicioInventario.PostMovimiento(nuevoMovimiento);
            return CreatedAtRoute("GetMovimientoId", new { id = res.MovimientoID }, res);
        }

        [HttpDelete("{id}", Name = "DeleteMovimiento")]
        public async Task<IActionResult> DeleteMovimiento(int id)
        {
            var res = await _servicioInventario.DeleteMovimiento(id);
            if (res == null) return NotFound();
            return Ok(res);
        }
        [HttpPost]
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] Inventario nuevoMovimiento)
        {
            if (nuevoMovimiento == null) return BadRequest("Datos inválidos");

            // Usamos _servicioInventario (la variable definida en tu constructor)
            var res = await _servicioInventario.PostMovimiento(nuevoMovimiento);

            // Retornamos el resultado (o un OK)
            return Ok(res);
        }
    }

}
