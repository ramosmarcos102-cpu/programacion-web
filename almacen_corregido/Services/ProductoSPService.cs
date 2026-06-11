using Dapper;
using Microsoft.Data.SqlClient;
using System.Data;
using System.Data.Common;
using Almacen.Models;

namespace Almacen.Services
{
    public class ProductoSPService : IProductoSPService
    {
        private readonly IConfiguration _configuration;
        public ProductoSPService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<IEnumerable<ProductoDetalle>> GetAllProductos()
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            // Usamos el nombre del nuevo SP
            string sp = "[dbo].[sp_ObtenerProductos]";
            var res = await db.QueryAsync<ProductoDetalle>(sp, commandType: CommandType.StoredProcedure);
            return res;
        }

        public async Task<ProductoDetalle> GetProductoId(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerProductoPorId]";

            // Aqu� enviamos el par�metro con el nombre que espera el SP (@Id)
            var parametros = new { Id = id };

            var res = await db.QueryFirstOrDefaultAsync<ProductoDetalle>(
                sp,
                parametros,
                commandType: CommandType.StoredProcedure
            );

            return res;
        }

        public async Task<ProductoDetalle> PostProducto(ProductoDetalle nuevoProducto)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_CrearProducto]";

            var parametros = new
            {
                NombreProducto = nuevoProducto.NombreProducto,
                Descripcion = nuevoProducto.Descripcion,
                Precio = nuevoProducto.Precio,
                Stock = nuevoProducto.Stock,
                CategoriaID = nuevoProducto.CategoriaID,
                ProveedorID = nuevoProducto.ProveedorID,
                
            };

            var idNuevo = await db.ExecuteScalarAsync<int>(sp, parametros, commandType: CommandType.StoredProcedure);
            nuevoProducto.ProductoID = idNuevo;
            return nuevoProducto;
        }
        public async Task<ProductoDetalle> PatchProducto(int id, ProductoDetalle producto)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ActualizarProducto]";

            var parametros = new
            {
                ProductoID = id,
                NombreProducto = producto.NombreProducto,
                Descripcion = producto.Descripcion,
                Precio = producto.Precio,
                Stock = producto.Stock,
                CategoriaID = producto.CategoriaID,
                ProveedorID = producto.ProveedorID
            };

            await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            producto.ProductoID = id;
            return producto;
        }

        public async Task<ProductoDetalle> DeleteProducto(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));

            var productoEliminado = await GetProductoId(id);

            if (productoEliminado != null)
            {
                string sp = "[dbo].[sp_EliminarProducto]";
                var parametros = new { Id = id };
                await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            }
            return productoEliminado;
        }
    }
}
