using Dapper;
using Microsoft.Data.SqlClient;
using System.Data;
using System.Data.Common;
using Almacen.Models;

namespace Almacen.Services
{
    public class InventarioSPService : IInventarioSPService
    {
        private readonly IConfiguration _configuration;
        public InventarioSPService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<IEnumerable<Inventario>> GetAllMovimientos()
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerMovimientos]";
            var res = await db.QueryAsync<Inventario>(sp, commandType: CommandType.StoredProcedure);
            return res;
        }

        public async Task<Inventario> GetMovimientoId(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerMovimientoPorId]";

            // Cambiamos a 'Id' porque eso es lo que tu SP est� pidiendo a gritos
            var parametros = new { Id = id };

            return await db.QueryFirstOrDefaultAsync<Inventario>(
                sp,
                parametros,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<IEnumerable<Inventario>> GetMovimientosPorProducto(int productoId)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerMovimientosPorProducto]";
            var res = await db.QueryAsync<Inventario>(sp, new { ProductoID = productoId }, commandType: CommandType.StoredProcedure);
            return res;
        }

        public async Task<Inventario> PostMovimiento(Inventario movimiento)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            // Usamos el SP inteligente que descuenta o suma stock
            string sp = "[dbo].[sp_RegistrarMovimientoYActualizarStock]";

            var parametros = new
            {
                movimiento.ProductoID,
                movimiento.TipoMovimiento,
                movimiento.Cantidad,
                movimiento.FechaMovimiento,
                movimiento.Motivo
            };

            // Ejecutamos
            await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);

            // Retornamos el movimiento (aquí podrías retornar el objeto con su ID si el SP lo devuelve)
            return movimiento;
        }

        public async Task<Inventario> DeleteMovimiento(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            var movimientoEliminado = await GetMovimientoId(id);

            if (movimientoEliminado != null)
            {
                string sp = "[dbo].[sp_EliminarMovimiento]";
                // Dapper mapea la propiedad 'Id' del objeto an�nimo al par�metro '@Id' del SP
                var parametros = new { Id = id };
                await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            }
            return movimientoEliminado;
        }

    }
}
