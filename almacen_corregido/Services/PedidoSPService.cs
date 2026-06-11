using Dapper;
using Microsoft.Data.SqlClient;
using System.Data;
using System.Data.Common;
using Almacen.Models;

namespace Almacen.Services
{
    public class PedidoSPService : IPedidoSPService
    {
        private readonly IConfiguration _configuration;
        public PedidoSPService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<IEnumerable<Pedido>> GetAllPedidos()
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerPedidos]";
            var res = await db.QueryAsync<Pedido>(sp, commandType: CommandType.StoredProcedure);
            return res;
        }
        public async Task<IEnumerable<DetallePedido>> GetDetallesPedido(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerDetallesPedido]";
            return await db.QueryAsync<DetallePedido>(sp, new { Id = id }, commandType: CommandType.StoredProcedure);
        }

        public async Task<Pedido> GetPedidoId(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ObtenerPedidoPorId]";
            var res = await db.QueryFirstOrDefaultAsync<Pedido>(sp, new { Id = id }, commandType: CommandType.StoredProcedure);
            return res;
        }

        
        public async Task<Pedido> PostPedido(Pedido nuevoPedido)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_CrearPedido]";

            var parametros = new
            {
                ProveedorID = nuevoPedido.ProveedorID,
                FechaPedido = nuevoPedido.FechaPedido,
                FechaEntrega = nuevoPedido.FechaEntrega,
                Estado = nuevoPedido.Estado,
                Observaciones = nuevoPedido.Observaciones
            };
            var idNuevo = await db.ExecuteScalarAsync<int>(sp, parametros, commandType: CommandType.StoredProcedure);
            nuevoPedido.PedidoID = idNuevo;
            return nuevoPedido;
        }

       
        public async Task<Pedido> PatchPedido(int id, Pedido pedido)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));
            string sp = "[dbo].[sp_ActualizarPedido]";

            var parametros = new
            {
                Id = id,
                FechaEntrega = pedido.FechaEntrega,
                Estado = pedido.Estado,
                Observaciones = pedido.Observaciones
            };
            await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            pedido.PedidoID = id;
            return pedido;
        }

        public async Task<Pedido> DeletePedido(int id)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));

            var pedidoEliminado = await GetPedidoId(id);

            if (pedidoEliminado != null)
            {
                string sp = "[dbo].[sp_EliminarPedido]";
                var parametros = new { Id = id };
                await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            }
            return pedidoEliminado;

        }
        public async Task<DetallePedido> PostDetalle(DetallePedido nuevoDetalle)
        {
            using DbConnection db = new SqlConnection(_configuration.GetConnectionString("MiConexion"));

            // Este es el nuevo SP que hace la inserción y descuenta el stock
            string sp = "[dbo].[sp_CrearDetallePedidoYActualizarStock]";

            var parametros = new
            {
                PedidoID = nuevoDetalle.PedidoID,
                ProductoID = nuevoDetalle.ProductoID,
                Cantidad = nuevoDetalle.Cantidad,
                PrecioUnitario = nuevoDetalle.PrecioUnitario
            };

            await db.ExecuteAsync(sp, parametros, commandType: CommandType.StoredProcedure);
            return nuevoDetalle;
        }
    }
}
