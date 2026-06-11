using Dapper;
using Microsoft.Data.SqlClient;
using System.Data;
using System.Data.Common;
using Almacen.Models;

namespace Almacen.Services
{
    public class ProveedorSPService : IProveedorSPService
    {
        private readonly IConfiguration _configuration;
        public ProveedorSPService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<IEnumerable<Proveedor>> GetAllProveedores()
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerProveedores]";
            var res = await db.QueryAsync<Proveedor>(sp, commandType: CommandType.StoredProcedure);
            return res;
        }

        public async Task<Proveedor> GetProveedorId(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerProveedorPorId]";
            var res = await db.QueryFirstOrDefaultAsync<Proveedor>(sp, new { Id = id }, commandType: CommandType.StoredProcedure);
            return res;
        }

        public async Task<Proveedor> PostProveedor(Proveedor nuevoProveedor)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_CrearProveedor]";

            var parametros = new
            {
                NombreProveedor = nuevoProveedor.NombreProveedor,
                Contacto = nuevoProveedor.Contacto,
                Telefono = nuevoProveedor.Telefono,
                Correo = nuevoProveedor.Correo,
                Direccion = nuevoProveedor.Direccion
            };
            var idNuevo = await db.ExecuteScalarAsync<int>(sp, parametros, commandType: CommandType.StoredProcedure);
            nuevoProveedor.ProveedorID = idNuevo;
            return nuevoProveedor;
        }

        public async Task<Proveedor> PatchProveedor(int id, Proveedor proveedor)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ActualizarProveedor]";

            var parametros = new
            {
                Id = id,
                NombreProveedor = proveedor.NombreProveedor,
                Contacto = proveedor.Contacto,
                Telefono = proveedor.Telefono,
                Correo = proveedor.Correo,
                Direccion = proveedor.Direccion
            };
            await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            proveedor.ProveedorID = id;
            return proveedor;
        }

        public async Task<Proveedor> DeleteProveedor(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));

            var proveedorEliminado = await GetProveedorId(id);

            if (proveedorEliminado != null)
            {
                string sp = "[dbo].[sp_EliminarProveedor]";
                var parametros = new { Id = id };
                await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            }
            return proveedorEliminado;
        }
    }
}
