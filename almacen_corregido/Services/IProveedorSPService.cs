using Almacen.Models;

namespace Almacen.Services
{
    public interface IProveedorSPService
    {
        Task<IEnumerable<Proveedor>> GetAllProveedores();
        Task<Proveedor> GetProveedorId(int id);
        Task<Proveedor> PostProveedor(Proveedor nuevoProveedor);
        Task<Proveedor> PatchProveedor(int id, Proveedor proveedor);
        Task<Proveedor> DeleteProveedor(int id);
    }
}
