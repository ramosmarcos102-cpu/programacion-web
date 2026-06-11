using Dapper;
using Microsoft.Data.SqlClient;
using System.Data;
using System.Data.Common;
using Almacen.Models;

namespace Almacen.Services
{
    public class CategoriaSPService : ICategoriaSPService
    {
        private readonly IConfiguration _configuration;
        public CategoriaSPService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<IEnumerable<Categoria>> GetAllCategorias()
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerCategorias]";
            var res = await db.QueryAsync<Categoria>(sp, commandType: CommandType.StoredProcedure);
            return res;
        }

        public async Task<Categoria> GetCategoriaId(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerCategoriaPorId]";
            var res = await db.QueryFirstOrDefaultAsync<Categoria>(
            "[dbo].[sp_ObtenerCategoriaPorId]",
             new { Id = id }, // Esto enviar� el valor de 'id' al par�metro '@Id'
             commandType: CommandType.StoredProcedure);
            return res;
        }

        public async Task<Categoria> PostCategoria(Categoria nuevaCategoria)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_CrearCategoria]";

            var parametros = new
            {
                
                NombreCategoria = nuevaCategoria.NombreCategoria,
                Descripcion = nuevaCategoria.Descripcion
            };
            var idNuevo = await db.ExecuteScalarAsync<int>(sp, parametros, commandType: CommandType.StoredProcedure);
            nuevaCategoria.CategoriaID = idNuevo;
            return nuevaCategoria;
        }

        public async Task<Categoria> PatchCategoria(int id, Categoria categoria)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ActualizarCategoria]";

            var parametros = new
            {
                CategoriaID = id, // Asegúrate de usar el ID que recibes como parámetro
                NombreCategoria = categoria.NombreCategoria,
                Descripcion = categoria.Descripcion
            };

            await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            return categoria;
        }
        public async Task<Categoria> DeleteCategoria(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));

            // 1. Buscamos primero para retornar el objeto eliminado
            var categoriaEliminada = await GetCategoriaId(id);

            if (categoriaEliminada != null)
            {
                string sp = "[dbo].[sp_EliminarCategoria]";
                // El nombre de la propiedad 'Id' debe coincidir con @Id del SP
                var parametros = new { Id = id };

                await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            }
            return categoriaEliminada;
        }
    }
}
