namespace Almacen.Models
{
    public class Producto
    {
        public int ProductoID { get; set; }
        public string? NombreProducto { get; set; }
        public string? Descripcion { get; set; }
        public decimal Precio { get; set; }
        public int Stock { get; set; }
        public int CategoriaID { get; set; }
        public string? NombreCategoria { get; set; } // Asegúrate que sea string? (nullable)
        public int ProveedorID { get; set; }
        public string? NombreProveedor { get; set; } // <--- ESTO ES LO QUE FALTA
    }
}