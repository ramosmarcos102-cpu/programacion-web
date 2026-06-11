using Almacen.Services;
using Microsoft.Data.SqlClient;
using System.Data;

var builder = WebApplication.CreateBuilder(args);

// 1. Configuración de Base de Datos para Dapper
builder.Services.AddScoped<IDbConnection>(sp =>
    new SqlConnection(builder.Configuration.GetConnectionString("MiConexion")));

// 2. Configuración de CORS 
builder.Services.AddCors(options =>
    options.AddPolicy("PermitirFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    }));

// 3. Agregar controladores con JSON en camelCase
builder.Services.AddControllers()
    .AddJsonOptions(opts =>
    {
        opts.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
        opts.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
    });

// 4. Inyección de Servicios
builder.Services.AddScoped<ICategoriaSPService, CategoriaSPService>();
builder.Services.AddScoped<IProveedorSPService, ProveedorSPService>();
builder.Services.AddScoped<IProductoSPService, ProductoSPService>();
builder.Services.AddScoped<IPedidoSPService, PedidoSPService>();
builder.Services.AddScoped<IInventarioSPService, InventarioSPService>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("PermitirFrontend");
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();
app.MapGet("/debug/routes", (IEnumerable<EndpointDataSource> endpointSources) => string.Join("\n", endpointSources.SelectMany(es => es.Endpoints)));
app.Run();
