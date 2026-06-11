using Microsoft.AspNetCore.Mvc;
using Almacen.Models;
using Almacen.Services;

namespace Almacen.Controllers
{
    [Route("v1/producto")]
    [ApiController]
    public class ProductoController : ControllerBase
    {
        private readonly IProductoSPService _servicioProducto;

        public ProductoController(IProductoSPService servicioProducto)
        {
            _servicioProducto = servicioProducto;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _servicioProducto.GetAllProductos());

        [HttpGet("{id:int}", Name = "GetProductoId")]
        public async Task<IActionResult> GetById(int id)
        {
            // 1. Agregamos un log para ver si al menos entra aquí
            Console.WriteLine($"--- Buscando producto con ID: {id} ---");

            var res = await _servicioProducto.GetProductoId(id);

            // 2. Si res es nulo, el servicio no encontró nada.
            if (res == null)
            {
                return NotFound($"No se encontró producto con ID {id} en la base de datos.");
            }

            return Ok(res);
        }

        [HttpPost]
        public async Task<IActionResult> PostProducto([FromBody] ProductoDetalle nuevoProducto)
        {
            if (nuevoProducto == null) return BadRequest();
            var res = await _servicioProducto.PostProducto(nuevoProducto);
            // El nombre "GetProductoId" debe coincidir con el Name en el HttpGet de arriba
            return CreatedAtRoute("GetProductoId", new { id = res.ProductoID }, res);
        }

        [HttpPatch("{id:int}")]
        public async Task<IActionResult> PatchProducto(int id, [FromBody] ProductoDetalle producto)
        {
            if (producto == null) return BadRequest();
            var res = await _servicioProducto.PatchProducto(id, producto);
            return Ok(res);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteProducto(int id)
        {
            var res = await _servicioProducto.DeleteProducto(id);
            if (res == null) return NotFound($"No se pudo eliminar: Producto {id} no existe");
            return Ok(res);
        }
    }
}