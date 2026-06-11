using Microsoft.AspNetCore.Mvc;
using Almacen.Models;
using Almacen.Services;

namespace Almacen.Controllers
{
    [Route("v1/[controller]")]
    [ApiController]
    public class PedidoController : ControllerBase
    {
        private readonly IPedidoSPService _servicioPedido;
        public PedidoController(IPedidoSPService servicioPedido)
        {
            _servicioPedido = servicioPedido;
        }

        [HttpGet(nameof(GetAllPedidos))]
        public async Task<IEnumerable<Pedido>> GetAllPedidos()
        {
            return await _servicioPedido.GetAllPedidos();
        }

        [HttpGet("{id}", Name = "GetPedidoId")]
        public async Task<IActionResult> GetPedidoId(int id)
        {
            var pedido = await _servicioPedido.GetPedidoId(id);
            if (pedido == null) return NotFound();
            return Ok(pedido);
        }
        [HttpGet("{id}/detalles")]
        public async Task<IActionResult> GetDetallesPedido(int id)
        {
            // Primero, asegúrate de tener este método en tu IPedidoSPService
            var detalles = await _servicioPedido.GetDetallesPedido(id);
            if (detalles == null) return NotFound();
            return Ok(detalles);
        }


        [HttpPost(nameof(PostPedido))]
        public async Task<IActionResult> PostPedido([FromBody] Pedido nuevoPedido)
        {
            if (nuevoPedido == null) return BadRequest();
            var res = await _servicioPedido.PostPedido(nuevoPedido);
            return CreatedAtRoute("GetPedidoId", new { id = res.PedidoID }, res);
        }

        

        [HttpPatch("{id}", Name = "PatchPedido")]
        public async Task<IActionResult> PatchPedido(int id, [FromBody] Pedido pedido)
        {
            if (pedido == null) return BadRequest();
            var res = await _servicioPedido.PatchPedido(id, pedido);
            return Ok(res);
        }

        [HttpDelete("{id}", Name = "DeletePedido")]
        public async Task<IActionResult> DeletePedido(int id)
        {
            var res = await _servicioPedido.DeletePedido(id);
            if (res == null) return NotFound();
            return Ok(res);
        }
        
        [HttpPost("detalle")]
        public async Task<IActionResult> PostDetalle([FromBody] Almacen.Models.DetallePedido nuevoDetalle)
        {
            if (nuevoDetalle == null) return BadRequest();

            // Aquí llamamos al servicio que acabamos de actualizar
            var res = await _servicioPedido.PostDetalle(nuevoDetalle);

            return Ok(res);
        }
    }
}
