import api from "../config/api"

export const plantillaService = {
  // Obtener todas - GET /api/plantillas
  getAll: async () => {
    try {
      const response = await api.get("/plantillas")
      return response.data.data
    } catch (error) {
      console.error("[v0] Error obteniendo plantillas:", error)
      throw error
    }
  },

  // Obtener por ID - GET /api/plantillas/:id
  getById: async (id) => {
    try {
      const response = await api.get(`/plantillas/${id}`)
      return response.data.data
    } catch (error) {
      console.error("[v0] Error obteniendo plantilla:", error)
      throw error
    }
  },

  // Crear plantilla + productos en un solo request atómico
  create: async (plantilla) => {
    try {
      const response = await api.post("/plantillas", {
        nombre: plantilla.nombre,
        descripcion: plantilla.descripcion ?? "",
        productos: (plantilla.productos || []).map((p) => ({
          producto_id: p.productoId,
          cantidad_deseada: p.cantidadDeseada,
        })),
      })
      return response.data.data
    } catch (error) {
      console.error("[v0] Error creando plantilla:", error)
      throw error
    }
  },

  // Actualizar plantilla + productos en un solo request atómico
  update: async (id, plantilla) => {
    try {
      const response = await api.put(`/plantillas/${id}/completo`, {
        nombre: plantilla.nombre,
        descripcion: plantilla.descripcion ?? "",
        productos: (plantilla.productos || []).map((p) => ({
          producto_id: p.productoId,
          cantidad_deseada: p.cantidadDeseada,
        })),
      })
      return response.data.data
    } catch (error) {
      console.error("[v0] Error actualizando plantilla:", error)
      throw error
    }
  },

  // Eliminar - DELETE /api/plantillas/:id
  delete: async (id) => {
    try {
      await api.delete(`/plantillas/${id}`)
    } catch (error) {
      console.error("[v0] Error eliminando plantilla:", error)
      throw error
    }
  },

  // Agregar producto a plantilla - POST /api/plantillas/:id/productos
  addProducto: async (plantillaId, productoId, cantidadDeseada) => {
    try {
      const response = await api.post(`/plantillas/${plantillaId}/productos`, {
        producto_id: productoId,
        cantidad_deseada: cantidadDeseada,
      })
      return response.data.data
    } catch (error) {
      console.error("[v0] Error agregando producto a plantilla:", error)
      throw error
    }
  },

  // Eliminar producto de plantilla - DELETE /api/plantillas/:id/productos/:productoId
  removeProducto: async (plantillaId, productoId) => {
    try {
      await api.delete(`/plantillas/${plantillaId}/productos/${productoId}`)
    } catch (error) {
      console.error("[v0] Error eliminando producto de plantilla:", error)
      throw error
    }
  },
}
