import api from "../config/api"

export const userService = {
  // Obtener todos - GET /api/users
  getAll: async () => {
    try {
      const response = await api.get("/users")
      return response.data.data
    } catch (error) {
      console.error("[v0] Error obteniendo usuarios:", error)
      throw error
    }
  },

  // Obtener por ID - GET /api/users/:id
  getById: async (id) => {
    try {
      const response = await api.get(`/users/${id}`)
      return response.data.data
    } catch (error) {
      console.error("[v0] Error obteniendo usuario:", error)
      throw error
    }
  },

  // Crear - POST /api/users
  create: async (user) => {
    try {
      const response = await api.post("/users", {
        nombre: user.nombre,
        usuario: user.usuario,
        password: user.password,
        rol: user.rol,
      })
      return response.data.data
    } catch (error) {
      console.error("[v0] Error creando usuario:", error)
      throw error
    }
  },

  // Actualizar - PUT /api/users/:id
  update: async (id, data) => {
    try {
      const payload = {
        nombre: data.nombre,
        usuario: data.usuario,
        rol: data.rol,
        activo: data.activo ?? 1,
      }

      if (data.password) {
        payload.password = data.password
      }

      const response = await api.put(`/users/${id}`, payload)
      return response.data.data
    } catch (error) {
      console.error("[v0] Error actualizando usuario:", error)
      throw error
    }
  },

  // Eliminar - DELETE /api/users/:id
  delete: async (id) => {
    try {
      await api.delete(`/users/${id}`)
    } catch (error) {
      console.error("[v0] Error eliminando usuario:", error)
      throw error
    }
  },
}
