using Almacen.Models;

namespace Almacen.Services
{
    public interface ICategoriaSPService
    {
        Task<IEnumerable<Categoria>> GetAllCategorias();
        Task<Categoria> GetCategoriaId(int id);
        Task<Categoria> PostCategoria(Categoria nuevaCategoria);
        Task<Categoria> PatchCategoria(int id, Categoria categoria);
        Task<Categoria> DeleteCategoria(int id);
    }
}
