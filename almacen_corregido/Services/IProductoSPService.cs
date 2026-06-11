using Almacen.Models;

namespace Almacen.Services
{
    public interface IProductoSPService
    {
        Task<IEnumerable<ProductoDetalle>> GetAllProductos();
        Task<ProductoDetalle> GetProductoId(int id);
        Task<ProductoDetalle> PostProducto(ProductoDetalle nuevoProducto);
        Task<ProductoDetalle> PatchProducto(int id, ProductoDetalle producto);
        Task<ProductoDetalle> DeleteProducto(int id);
    }
}
