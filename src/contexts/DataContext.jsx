"use client"

import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react"
import { useAuth } from "./AuthContext"
import { productService } from "../services/productService"
import { plantillaService } from "../services/plantillaService"
import { conteoService } from "../services/conteoService"
import { userService } from "../services/userService"
import { Snackbar, Alert } from "@mui/material"

const DataContext = createContext(null)

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error("useData debe ser usado dentro de DataProvider")
  }
  return context
}

export const DataProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth()
  const isAdminUser = user?.rol === "admin"

  const [products, setProducts] = useState([])
  const [plantillas, setPlantillas] = useState([])
  const [conteos, setConteos] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState({ open: false, message: "", severity: "success" })
  const loadingRef = useRef(false)

  const showNotification = useCallback((message, severity = "success") => {
    setNotification({ open: true, message, severity })
  }, [])

  const handleCloseNotification = () => {
    setNotification((n) => ({ ...n, open: false }))
  }

  const loadData = useCallback(async () => {
    if (loadingRef.current) return false
    loadingRef.current = true

    try {
      setLoading(true)

      // null = falló esa carga: se conserva lo que ya estaba en pantalla en vez de vaciarlo
      const [productsData, plantillasData, conteosData, usersData] = await Promise.all([
        productService.getAll().catch(() => null),
        plantillaService.getAll().catch(() => null),
        conteoService.getAll().catch(() => null),
        isAdminUser ? userService.getAll().catch(() => null) : Promise.resolve([]),
      ])

      if (productsData) setProducts(productsData)
      if (plantillasData) setPlantillas(plantillasData)
      if (conteosData) setConteos(conteosData)
      if (usersData) setUsers(usersData)

      return Boolean(productsData && plantillasData && conteosData && usersData)
    } catch (error) {
      console.error("[DataContext] Error cargando datos:", error)
      showNotification("Error al cargar los datos", "error")
      return false
    } finally {
      setLoading(false)
      loadingRef.current = false
    }
  }, [isAdminUser, showNotification])

  // Botón "Actualizar": recarga datos y busca una versión nueva de la app (PwaStatus muestra el aviso)
  const refreshNow = useCallback(async () => {
    if (loadingRef.current) return
    navigator.serviceWorker
      ?.getRegistration()
      .then((registration) => registration?.update())
      .catch(() => {})

    const ok = await loadData()
    if (ok) showNotification("Datos actualizados")
    else showNotification("No se pudo actualizar todo. Revisá la conexión e intentá de nuevo.", "error")
  }, [loadData, showNotification])

  useEffect(() => {
    if (isAuthenticated) {
      loadData()
    } else {
      setProducts([])
      setPlantillas([])
      setConteos([])
      setUsers([])
    }
  }, [isAuthenticated, loadData])

  const addProduct = async (product) => {
    try {
      const newProduct = await productService.create(product)
      setProducts((prev) => {
        const next = [...prev, newProduct]
        return next.sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), "es"))
      })
      showNotification("Producto agregado exitosamente")
      return newProduct
    } catch (error) {
      const message = error.response?.data?.message || "Error al agregar producto"
      showNotification(message, "error")
      throw error
    }
  }

  const updateProduct = async (id, data) => {
    try {
      const updated = await productService.update(id, data)
      if (updated?.id) {
        setProducts((prev) =>
          prev
            .map((p) => (p.id === id ? { ...p, ...updated } : p))
            .sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), "es")),
        )
      } else {
        const fresh = await productService.getAll()
        setProducts(fresh)
      }
      showNotification("Producto actualizado exitosamente")
      return updated
    } catch (error) {
      const message = error.response?.data?.message || "Error al actualizar producto"
      showNotification(message, "error")
      throw error
    }
  }

  const deleteProduct = async (id) => {
    try {
      await productService.delete(id)
      setProducts((prev) => prev.filter((p) => p.id !== id))
      showNotification("Producto eliminado exitosamente")
    } catch (error) {
      const message = error.response?.data?.message || "Error al eliminar producto"
      showNotification(message, "error")
      throw error
    }
  }

  const importProducts = async (file) => {
    try {
      const imported = await productService.importFromExcel(file)
      const fresh = await productService.getAll()
      setProducts(fresh)
      showNotification("Importación completada")
      return imported
    } catch (error) {
      const message = error.response?.data?.message || "Error al importar productos"
      showNotification(message, "error")
      throw error
    }
  }

  const addPlantilla = async (plantilla) => {
    try {
      const created = await plantillaService.create(plantilla)
      setPlantillas((prev) => [created, ...prev])
      showNotification("Plantilla creada exitosamente")
      return created
    } catch (error) {
      console.error("[DataContext] Error agregando plantilla:", error)
      throw error
    }
  }

  const updatePlantilla = async (id, data) => {
    try {
      const updated = await plantillaService.update(id, data)
      setPlantillas((prev) => prev.map((p) => (p.id === id ? updated : p)))
      showNotification("Plantilla actualizada exitosamente")
      return updated
    } catch (error) {
      console.error("[DataContext] Error actualizando plantilla:", error)
      throw error
    }
  }

  const deletePlantilla = async (id) => {
    try {
      await plantillaService.delete(id)
      setPlantillas((prev) => prev.filter((p) => p.id !== id))
      showNotification("Plantilla eliminada exitosamente")
    } catch (error) {
      console.error("[DataContext] Error eliminando plantilla:", error)
      throw error
    }
  }

  const addConteo = async (conteo) => {
    try {
      const newConteo = await conteoService.create(conteo)
      setConteos((prev) => [newConteo, ...prev])
      showNotification("Conteo guardado exitosamente")
      return newConteo
    } catch (error) {
      const message = error.response?.data?.message || "Error al guardar conteo"
      showNotification(message, "error")
      throw error
    }
  }

  const getConteoById = async (id) => {
    try {
      return await conteoService.getById(id)
    } catch (error) {
      const message = error.response?.data?.message || "Error al obtener conteo"
      showNotification(message, "error")
      throw error
    }
  }

  const addUser = async (user) => {
    try {
      const newUser = await userService.create(user)
      const fresh = await userService.getAll().catch(() => null)
      if (fresh) setUsers(fresh)
      else setUsers((prev) => [...prev, newUser])
      showNotification("Usuario creado exitosamente")
      return newUser
    } catch (error) {
      const message = error.response?.data?.message || "Error al crear usuario"
      showNotification(message, "error")
      throw error
    }
  }

  const updateUser = async (id, data) => {
    try {
      await userService.update(id, data)
      const fresh = await userService.getAll()
      setUsers(fresh)
      showNotification("Usuario actualizado exitosamente")
    } catch (error) {
      const message = error.response?.data?.message || "Error al actualizar usuario"
      showNotification(message, "error")
      throw error
    }
  }

  const deleteUser = async (id) => {
    try {
      await userService.delete(id)
      setUsers((prev) => prev.filter((u) => u.id !== id))
      showNotification("Usuario eliminado exitosamente")
    } catch (error) {
      const message = error.response?.data?.message || "Error al eliminar usuario"
      showNotification(message, "error")
      throw error
    }
  }

  const value = {
    products,
    plantillas,
    conteos,
    users,
    loading,
    addProduct,
    updateProduct,
    deleteProduct,
    importProducts,
    addPlantilla,
    updatePlantilla,
    deletePlantilla,
    addConteo,
    getConteoById,
    addUser,
    updateUser,
    deleteUser,
    refreshData: loadData,
    refreshNow,
  }

  return (
    <DataContext.Provider value={value}>
      {children}
      <Snackbar
        open={notification.open}
        autoHideDuration={3500}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={handleCloseNotification} severity={notification.severity} sx={{ width: "100%" }}>
          {notification.message}
        </Alert>
      </Snackbar>
    </DataContext.Provider>
  )
}
