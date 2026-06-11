-- =====================================================
-- ALMACEN DB - Tablas y Stored Procedures
-- =====================================================

-- =====================================================
-- TABLAS
-- =====================================================

CREATE TABLE Categorias (
    CategoriaID   INT IDENTITY(1,1) PRIMARY KEY,
    NombreCategoria NVARCHAR(100) NOT NULL,
    Descripcion   NVARCHAR(255) NULL
);

CREATE TABLE Proveedores (
    ProveedorID   INT IDENTITY(1,1) PRIMARY KEY,
    NombreProveedor NVARCHAR(150) NOT NULL,
    Contacto      NVARCHAR(100) NULL,
    Telefono      NVARCHAR(20)  NULL,
    Correo        NVARCHAR(150) NULL,
    Direccion     NVARCHAR(255) NULL
);

CREATE TABLE Productos (
    ProductoID    INT IDENTITY(1,1) PRIMARY KEY,
    NombreProducto NVARCHAR(150) NOT NULL,
    Descripcion   NVARCHAR(255) NULL,
    Precio        DECIMAL(10,2) NOT NULL DEFAULT 0,
    Stock         INT           NOT NULL DEFAULT 0,
    CategoriaID   INT           NOT NULL,
    ProveedorID   INT           NOT NULL,
    CONSTRAINT FK_Productos_Categorias FOREIGN KEY (CategoriaID) REFERENCES Categorias(CategoriaID),
    CONSTRAINT FK_Productos_Proveedores FOREIGN KEY (ProveedorID) REFERENCES Proveedores(ProveedorID)
);

CREATE TABLE Pedidos (
    PedidoID      INT IDENTITY(1,1) PRIMARY KEY,
    ProveedorID   INT           NOT NULL,
    FechaPedido   DATETIME      NOT NULL DEFAULT GETDATE(),
    FechaEntrega  DATETIME      NULL,
    Estado        NVARCHAR(50)  NOT NULL DEFAULT 'Pendiente',  -- Pendiente, Recibido, Cancelado
    Observaciones NVARCHAR(500) NULL,
    CONSTRAINT FK_Pedidos_Proveedores FOREIGN KEY (ProveedorID) REFERENCES Proveedores(ProveedorID)
);

CREATE TABLE DetallesPedido (
    DetallePedidoID INT IDENTITY(1,1) PRIMARY KEY,
    PedidoID        INT           NOT NULL,
    ProductoID      INT           NOT NULL,
    Cantidad        INT           NOT NULL,
    PrecioUnitario  DECIMAL(10,2) NOT NULL,
    CONSTRAINT FK_Detalles_Pedidos   FOREIGN KEY (PedidoID)   REFERENCES Pedidos(PedidoID),
    CONSTRAINT FK_Detalles_Productos FOREIGN KEY (ProductoID) REFERENCES Productos(ProductoID)
);

CREATE TABLE Inventario (
    MovimientoID    INT IDENTITY(1,1) PRIMARY KEY,
    ProductoID      INT           NOT NULL,
    TipoMovimiento  NVARCHAR(20)  NOT NULL,   -- Entrada, Salida, Ajuste
    Cantidad        INT           NOT NULL,
    FechaMovimiento DATETIME      NOT NULL DEFAULT GETDATE(),
    Motivo          NVARCHAR(255) NULL,
    CONSTRAINT FK_Inventario_Productos FOREIGN KEY (ProductoID) REFERENCES Productos(ProductoID)
);

-- =====================================================
-- STORED PROCEDURES - CATEGORIAS
-- =====================================================

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerCategorias]
AS
BEGIN
    SELECT CategoriaID, NombreCategoria, Descripcion
    FROM Categorias
    ORDER BY NombreCategoria;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerCategoriaPorId]
    @Id INT
AS
BEGIN
    SELECT CategoriaID, NombreCategoria, Descripcion
    FROM Categorias
    WHERE CategoriaID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_CrearCategoria]
    @NombreCategoria NVARCHAR(100),
    @Descripcion     NVARCHAR(255)
AS
BEGIN
    INSERT INTO Categorias (NombreCategoria, Descripcion)
    VALUES (@NombreCategoria, @Descripcion);

    SELECT SCOPE_IDENTITY();
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ActualizarCategoria]
    @Id              INT,
    @NombreCategoria NVARCHAR(100),
    @Descripcion     NVARCHAR(255)
AS
BEGIN
    UPDATE Categorias
    SET NombreCategoria = @NombreCategoria,
        Descripcion     = @Descripcion
    WHERE CategoriaID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_EliminarCategoria]
    @Id INT
AS
BEGIN
    DELETE FROM Categorias WHERE CategoriaID = @Id;
END;
GO

-- =====================================================
-- STORED PROCEDURES - PROVEEDORES
-- =====================================================

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerProveedores]
AS
BEGIN
    SELECT ProveedorID, NombreProveedor, Contacto, Telefono, Correo, Direccion
    FROM Proveedores
    ORDER BY NombreProveedor;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerProveedorPorId]
    @Id INT
AS
BEGIN
    SELECT ProveedorID, NombreProveedor, Contacto, Telefono, Correo, Direccion
    FROM Proveedores
    WHERE ProveedorID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_CrearProveedor]
    @NombreProveedor NVARCHAR(150),
    @Contacto        NVARCHAR(100),
    @Telefono        NVARCHAR(20),
    @Correo          NVARCHAR(150),
    @Direccion       NVARCHAR(255)
AS
BEGIN
    INSERT INTO Proveedores (NombreProveedor, Contacto, Telefono, Correo, Direccion)
    VALUES (@NombreProveedor, @Contacto, @Telefono, @Correo, @Direccion);

    SELECT SCOPE_IDENTITY();
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ActualizarProveedor]
    @Id              INT,
    @NombreProveedor NVARCHAR(150),
    @Contacto        NVARCHAR(100),
    @Telefono        NVARCHAR(20),
    @Correo          NVARCHAR(150),
    @Direccion       NVARCHAR(255)
AS
BEGIN
    UPDATE Proveedores
    SET NombreProveedor = @NombreProveedor,
        Contacto        = @Contacto,
        Telefono        = @Telefono,
        Correo          = @Correo,
        Direccion       = @Direccion
    WHERE ProveedorID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_EliminarProveedor]
    @Id INT
AS
BEGIN
    DELETE FROM Proveedores WHERE ProveedorID = @Id;
END;
GO

-- =====================================================
-- STORED PROCEDURES - PRODUCTOS
-- =====================================================

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerProductos]
AS
BEGIN
    SELECT p.ProductoID, p.NombreProducto, p.Descripcion, p.Precio, p.Stock,
           p.CategoriaID, c.NombreCategoria,
           p.ProveedorID, pr.NombreProveedor
    FROM Productos p
    INNER JOIN Categorias  c  ON p.CategoriaID  = c.CategoriaID
    INNER JOIN Proveedores pr ON p.ProveedorID  = pr.ProveedorID
    ORDER BY p.NombreProducto;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerProductoPorId]
    @Id INT
AS
BEGIN
    SELECT p.ProductoID, p.NombreProducto, p.Descripcion, p.Precio, p.Stock,
           p.CategoriaID, c.NombreCategoria,
           p.ProveedorID, pr.NombreProveedor
    FROM Productos p
    INNER JOIN Categorias  c  ON p.CategoriaID  = c.CategoriaID
    INNER JOIN Proveedores pr ON p.ProveedorID  = pr.ProveedorID
    WHERE p.ProductoID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_CrearProducto]
    @NombreProducto NVARCHAR(150),
    @Descripcion    NVARCHAR(255),
    @Precio         DECIMAL(10,2),
    @Stock          INT,
    @CategoriaID    INT,
    @ProveedorID    INT
AS
BEGIN
    INSERT INTO Productos (NombreProducto, Descripcion, Precio, Stock, CategoriaID, ProveedorID)
    VALUES (@NombreProducto, @Descripcion, @Precio, @Stock, @CategoriaID, @ProveedorID);

    SELECT SCOPE_IDENTITY();
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ActualizarProducto]
    @Id             INT,
    @NombreProducto NVARCHAR(150),
    @Descripcion    NVARCHAR(255),
    @Precio         DECIMAL(10,2),
    @Stock          INT,
    @CategoriaID    INT,
    @ProveedorID    INT
AS
BEGIN
    UPDATE Productos
    SET NombreProducto = @NombreProducto,
        Descripcion    = @Descripcion,
        Precio         = @Precio,
        Stock          = @Stock,
        CategoriaID    = @CategoriaID,
        ProveedorID    = @ProveedorID
    WHERE ProductoID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_EliminarProducto]
    @Id INT
AS
BEGIN
    DELETE FROM Productos WHERE ProductoID = @Id;
END;
GO

-- =====================================================
-- STORED PROCEDURES - PEDIDOS
-- =====================================================

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerPedidos]
AS
BEGIN
    SELECT PedidoID, ProveedorID, FechaPedido, FechaEntrega, Estado, Observaciones
    FROM Pedidos
    ORDER BY FechaPedido DESC;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerPedidoPorId]
    @Id INT
AS
BEGIN
    SELECT PedidoID, ProveedorID, FechaPedido, FechaEntrega, Estado, Observaciones
    FROM Pedidos
    WHERE PedidoID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerDetallesPorPedido]
    @PedidoID INT
AS
BEGIN
    SELECT dp.DetallePedidoID, dp.PedidoID, dp.ProductoID,
           p.NombreProducto, dp.Cantidad, dp.PrecioUnitario
    FROM DetallesPedido dp
    INNER JOIN Productos p ON dp.ProductoID = p.ProductoID
    WHERE dp.PedidoID = @PedidoID;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_CrearPedido]
    @ProveedorID   INT,
    @FechaPedido   DATETIME,
    @FechaEntrega  DATETIME,
    @Estado        NVARCHAR(50),
    @Observaciones NVARCHAR(500)
AS
BEGIN
    INSERT INTO Pedidos (ProveedorID, FechaPedido, FechaEntrega, Estado, Observaciones)
    VALUES (@ProveedorID, @FechaPedido, @FechaEntrega, @Estado, @Observaciones);

    SELECT SCOPE_IDENTITY();
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_CrearDetallePedido]
    @PedidoID      INT,
    @ProductoID    INT,
    @Cantidad      INT,
    @PrecioUnitario DECIMAL(10,2)
AS
BEGIN
    INSERT INTO DetallesPedido (PedidoID, ProductoID, Cantidad, PrecioUnitario)
    VALUES (@PedidoID, @ProductoID, @Cantidad, @PrecioUnitario);

    SELECT SCOPE_IDENTITY();
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ActualizarPedido]
    @Id            INT,
    @FechaEntrega  DATETIME,
    @Estado        NVARCHAR(50),
    @Observaciones NVARCHAR(500)
AS
BEGIN
    UPDATE Pedidos
    SET FechaEntrega  = @FechaEntrega,
        Estado        = @Estado,
        Observaciones = @Observaciones
    WHERE PedidoID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_EliminarPedido]
    @Id INT
AS
BEGIN
    DELETE FROM DetallesPedido WHERE PedidoID = @Id;
    DELETE FROM Pedidos        WHERE PedidoID = @Id;
END;
GO

-- =====================================================
-- STORED PROCEDURES - INVENTARIO (MOVIMIENTOS)
-- =====================================================

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerMovimientos]
AS
BEGIN
    SELECT i.MovimientoID, i.ProductoID, p.NombreProducto,
           i.TipoMovimiento, i.Cantidad, i.FechaMovimiento, i.Motivo
    FROM Inventario i
    INNER JOIN Productos p ON i.ProductoID = p.ProductoID
    ORDER BY i.FechaMovimiento DESC;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerMovimientoPorId]
    @Id INT
AS
BEGIN
    SELECT i.MovimientoID, i.ProductoID, p.NombreProducto,
           i.TipoMovimiento, i.Cantidad, i.FechaMovimiento, i.Motivo
    FROM Inventario i
    INNER JOIN Productos p ON i.ProductoID = p.ProductoID
    WHERE i.MovimientoID = @Id;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_ObtenerMovimientosPorProducto]
    @ProductoID INT
AS
BEGIN
    SELECT i.MovimientoID, i.ProductoID, p.NombreProducto,
           i.TipoMovimiento, i.Cantidad, i.FechaMovimiento, i.Motivo
    FROM Inventario i
    INNER JOIN Productos p ON i.ProductoID = p.ProductoID
    WHERE i.ProductoID = @ProductoID
    ORDER BY i.FechaMovimiento DESC;
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_RegistrarMovimiento]
    @ProductoID     INT,
    @TipoMovimiento NVARCHAR(20),
    @Cantidad       INT,
    @FechaMovimiento DATETIME,
    @Motivo         NVARCHAR(255)
AS
BEGIN
    -- Registrar el movimiento
    INSERT INTO Inventario (ProductoID, TipoMovimiento, Cantidad, FechaMovimiento, Motivo)
    VALUES (@ProductoID, @TipoMovimiento, @Cantidad, @FechaMovimiento, @Motivo);

    -- Actualizar el stock del producto automaticamente
    IF @TipoMovimiento = 'Entrada'
        UPDATE Productos SET Stock = Stock + @Cantidad WHERE ProductoID = @ProductoID;
    ELSE IF @TipoMovimiento = 'Salida'
        UPDATE Productos SET Stock = Stock - @Cantidad WHERE ProductoID = @ProductoID;
    ELSE IF @TipoMovimiento = 'Ajuste'
        UPDATE Productos SET Stock = @Cantidad WHERE ProductoID = @ProductoID;

    SELECT SCOPE_IDENTITY();
END;
GO

CREATE OR ALTER PROCEDURE [dbo].[sp_EliminarMovimiento]
    @Id INT
AS
BEGIN
    DELETE FROM Inventario WHERE MovimientoID = @Id;
END;
GO
