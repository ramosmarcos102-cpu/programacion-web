namespace Almacen.Models
{
    public class Pedido
    {
        public int PedidoID { get; set; }
        public int ProveedorID { get; set; }
        public DateTime FechaPedido { get; set; }
        public DateTime? FechaEntrega { get; set; }
        public string? Estado { get; set; }    // Pendiente, Recibido, Cancelado
        public string? Observaciones { get; set; }
    }
}
