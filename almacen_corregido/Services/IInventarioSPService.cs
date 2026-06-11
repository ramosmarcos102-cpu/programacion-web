using Almacen.Models;

namespace Almacen.Services
{
    public interface IInventarioSPService
    {
        Task<IEnumerable<Inventario>> GetAllMovimientos();
        Task<Inventario> GetMovimientoId(int id);
        Task<IEnumerable<Inventario>> GetMovimientosPorProducto(int productoId);

        // Mantén solo esta versión unificada:
        Task<Inventario> PostMovimiento(Inventario nuevoMovimiento);

        Task<Inventario> DeleteMovimiento(int id);
    }
}
