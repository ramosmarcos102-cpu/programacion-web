using Almacen.Models;

namespace Almacen.Services
{
    public interface IPedidoSPService
    {
        Task<IEnumerable<Pedido>> GetAllPedidos();
        Task<Pedido> GetPedidoId(int id);
        Task<Pedido> PostPedido(Pedido nuevoPedido);
        Task<IEnumerable<DetallePedido>> GetDetallesPedido(int id);
        Task<Pedido> PatchPedido(int id, Pedido pedido);
        Task<Pedido> DeletePedido(int id);
        Task<DetallePedido> PostDetalle(DetallePedido nuevoDetalle);

    }
}
