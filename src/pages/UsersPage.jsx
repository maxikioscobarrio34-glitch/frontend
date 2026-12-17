"use client"

import { useState } from "react"
import { useData } from "../contexts/DataContext"
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material"
import { Add, Edit, Delete, Person } from "@mui/icons-material"
import { brand } from "../theme/theme"

const UsersPage = () => {
  const { users, addUser, updateUser, deleteUser } = useData()
  const [openDialog, setOpenDialog] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("")
  const [formData, setFormData] = useState({
    usuario: "",
    password: "",
    nombre: "",
    rol: "empleado",
  })

  const activeAdmins = users.filter((u) => u.rol === "admin" && u.activo !== 0)
  const isOnlyAdmin = (user) => user?.rol === "admin" && activeAdmins.length <= 1

  const handleOpenDialog = (user = null) => {
    setFormError("")
    if (user) {
      setEditingUser(user)
      setFormData({
        nombre: user.nombre || "",
        usuario: user.usuario || "",
        password: "",
        rol: user.rol || "empleado",
        activo: user.activo ?? 1,
      })
    } else {
      setEditingUser(null)
      setFormData({ usuario: "", password: "", nombre: "", rol: "empleado", activo: 1 })
    }
    setOpenDialog(true)
  }

  const handleCloseDialog = () => {
    if (saving) return
    setOpenDialog(false)
    setEditingUser(null)
    setFormError("")
    setFormData({ usuario: "", password: "", nombre: "", rol: "empleado", activo: 1 })
  }

  const handleSave = async () => {
    setFormError("")
    setSaving(true)
    try {
      if (editingUser) {
        const updateData = {
          nombre: formData.nombre,
          usuario: formData.usuario,
          rol: formData.rol,
          activo: formData.activo ?? 1,
        }
        if (formData.password) {
          updateData.password = formData.password
        }
        await updateUser(editingUser.id, updateData)
      } else {
        await addUser({
          nombre: formData.nombre,
          usuario: formData.usuario,
          password: formData.password,
          rol: formData.rol,
        })
      }
      handleCloseDialog()
    } catch (error) {
      const message = error.response?.data?.message || "No se pudo guardar el usuario"
      setFormError(message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (user) => {
    if (isOnlyAdmin(user)) {
      alert("No se puede eliminar al único administrador activo")
      return
    }
    if (!window.confirm(`¿Está seguro de eliminar a ${user.nombre}?`)) return

    try {
      await deleteUser(user.id)
    } catch (error) {
      alert(error.response?.data?.message || "No se pudo eliminar el usuario")
    }
  }

  return (
    <Container maxWidth="lg" className="page-enter" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 2, sm: 3 }, pb: 10 }}>
      <Box sx={{ mb: { xs: 2, sm: 3 } }}>
        <Typography className="brand-font" gutterBottom sx={{ fontSize: { xs: "1.45rem", sm: "1.75rem" }, fontWeight: 800 }}>
          Usuarios
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}>
          Administración de usuarios del sistema
        </Typography>
      </Box>

      <Button
        variant="contained"
        startIcon={<Add />}
        onClick={() => handleOpenDialog()}
        fullWidth
        sx={{ mb: 3, minHeight: { xs: 48, sm: 42 }, fontSize: { xs: "0.938rem", sm: "0.875rem" } }}
        size="large"
      >
        Nuevo Usuario
      </Button>

      {users.length === 0 ? (
        <Alert severity="info">No hay usuarios registrados</Alert>
      ) : (
        <Grid container spacing={2}>
          {users.map((user) => (
            <Grid item xs={12} key={user.id}>
              <Card sx={{ transition: "border-color 0.15s ease", "&:active": { bgcolor: "action.hover" } }}>
                <CardContent sx={{ p: { xs: 2, sm: 2 } }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexGrow: 1 }}>
                      <Box
                        sx={{
                          width: 52,
                          height: 52,
                          borderRadius: 2.5,
                          bgcolor: "#E7F0ED",
                          color: brand.forest,
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Person />
                      </Box>
                      <Box>
                        <Typography
                          variant="subtitle1"
                          fontWeight={800}
                          sx={{ fontSize: { xs: "1rem", sm: "1.125rem" } }}
                        >
                          {user.nombre}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ fontSize: { xs: "0.875rem", sm: "0.938rem" } }}
                        >
                          @{user.usuario}
                        </Typography>
                        <Chip
                          label={user.rol === "admin" ? "Administrador" : "Empleado"}
                          size="small"
                          color={user.rol === "admin" ? "primary" : "default"}
                          sx={{ mt: 1, fontSize: { xs: "0.75rem", sm: "0.688rem" } }}
                        />
                      </Box>
                    </Box>
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleOpenDialog(user)}
                        sx={{ p: { xs: 1, sm: 0.5 } }}
                      >
                        <Edit sx={{ fontSize: { xs: "1.25rem", sm: "1.125rem" } }} />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(user)}
                        disabled={isOnlyAdmin(user)}
                        sx={{ p: { xs: 1, sm: 0.5 } }}
                      >
                        <Delete sx={{ fontSize: { xs: "1.25rem", sm: "1.125rem" } }} />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontSize: { xs: "1.125rem", sm: "1.25rem" } }}>
          {editingUser ? "Editar Usuario" : "Nuevo Usuario"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              label="Nombre Completo"
              fullWidth
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              disabled={saving}
              sx={{
                "& .MuiInputBase-input": {
                  fontSize: { xs: "0.938rem", sm: "1rem" },
                  py: { xs: 1.5, sm: 1 },
                },
              }}
            />
            <TextField
              label="Usuario"
              fullWidth
              value={formData.usuario}
              onChange={(e) => setFormData({ ...formData, usuario: e.target.value })}
              disabled={editingUser !== null || saving}
              sx={{
                "& .MuiInputBase-input": {
                  fontSize: { xs: "0.938rem", sm: "1rem" },
                  py: { xs: 1.5, sm: 1 },
                },
              }}
            />
            <TextField
              label={editingUser ? "Nueva Contraseña (dejar vacío para no cambiar)" : "Contraseña"}
              type="password"
              fullWidth
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              disabled={saving}
              helperText={editingUser ? "Si la completás, se actualizará la contraseña" : "Mínimo 6 caracteres"}
              sx={{
                "& .MuiInputBase-input": {
                  fontSize: { xs: "0.938rem", sm: "1rem" },
                  py: { xs: 1.5, sm: 1 },
                },
              }}
            />
            <FormControl fullWidth>
              <InputLabel sx={{ fontSize: { xs: "0.938rem", sm: "1rem" } }}>Rol</InputLabel>
              <Select
                value={formData.rol}
                label="Rol"
                onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                disabled={saving || (editingUser && isOnlyAdmin(editingUser))}
                sx={{
                  "& .MuiSelect-select": {
                    fontSize: { xs: "0.938rem", sm: "1rem" },
                    py: { xs: 1.5, sm: 1 },
                  },
                }}
              >
                <MenuItem value="empleado">Empleado</MenuItem>
                <MenuItem value="admin">Administrador</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleCloseDialog} fullWidth size="large" disabled={saving} sx={{ minHeight: { xs: 48, sm: 42 } }}>
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            fullWidth
            size="large"
            disabled={
              saving ||
              !formData.nombre ||
              !formData.usuario ||
              (!editingUser && !formData.password) ||
              (formData.password && formData.password.length < 6)
            }
            sx={{ minHeight: { xs: 48, sm: 42 } }}
          >
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default UsersPage
