namespace Almacen.Models
{
    public class Inventario
    {
        public int MovimientoID { get; set; }
        public int ProductoID { get; set; }
        public string? NombreProducto { get; set; }
        public string? TipoMovimiento { get; set; }   
        public int Cantidad { get; set; }
        public DateTime FechaMovimiento { get; set; }
        public string? Motivo { get; set; }
    }
}
