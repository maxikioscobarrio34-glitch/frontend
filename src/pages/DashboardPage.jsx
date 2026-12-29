import { useState } from "react"
import { Routes, Route, useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { useData } from "../contexts/DataContext"
import conteoService from "../services/conteoService"
import {
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  Avatar,
  Divider,
  ListItemIcon,
  useMediaQuery,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Alert,
  Typography,
} from "@mui/material"
import { Home, Inventory, Description, QrCodeScanner, History, People, Logout, Refresh } from "@mui/icons-material"
import BrandMark from "../components/BrandMark"
import { brand } from "../theme/theme"

import HomePage from "./HomePage"
import ProductsPage from "./ProductsPage"
import PlantillasPage from "./PlantillasPage"
import ConteoPage from "./ConteoPage"
import HistorialPage from "./HistorialPage"
import UsersPage from "./UsersPage"

const DashboardPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout, isAdmin } = useAuth()
  const { refreshData, refreshNow, loading } = useData()
  const [anchorEl, setAnchorEl] = useState(null)
  const [showExitDialog, setShowExitDialog] = useState(false)
  const [pendingNavigation, setPendingNavigation] = useState(null)
  const [busyExit, setBusyExit] = useState(false)

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"))
  const isConteoRoute = location.pathname.includes("/conteo")

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget)
  const handleMenuClose = () => setAnchorEl(null)

  const handleLogout = () => {
    logout()
    navigate("/login", { replace: true })
  }

  const handleCancelarNavegacion = () => setShowExitDialog(false)

  const getNavigationValue = () => {
    const path = location.pathname
    if (path.includes("/productos")) return 1
    if (path.includes("/plantillas")) return 2
    if (path.includes("/conteo")) return 3
    if (path.includes("/historial")) return 4
    if (path.includes("/usuarios")) return 5
    return 0
  }

  const routes = [
    "/dashboard",
    "/dashboard/productos",
    "/dashboard/plantillas",
    "/dashboard/conteo",
    "/dashboard/historial",
    "/dashboard/usuarios",
  ]

  const handleNavigationChange = (_event, newValue) => {
    const conteoActivo = localStorage.getItem("conteo_activo")
    const isInConteo = location.pathname.includes("/conteo")

    if (conteoActivo && isInConteo) {
      setPendingNavigation(routes[newValue])
      setShowExitDialog(true)
      return
    }

    navigate(routes[newValue])
  }

  const handleCancelarConteo = async () => {
    try {
      setBusyExit(true)
      const conteoData = localStorage.getItem("conteo_activo")

      if (!conteoData) {
        localStorage.removeItem("conteo_activo")
        setShowExitDialog(false)
        if (pendingNavigation) {
          navigate(pendingNavigation)
          setPendingNavigation(null)
        }
        return
      }

      const { conteoId } = JSON.parse(conteoData)
      await conteoService.delete(conteoId)
      localStorage.removeItem("conteo_activo")
      await refreshData()
      setShowExitDialog(false)
      if (pendingNavigation) {
        navigate(pendingNavigation)
        setPendingNavigation(null)
      }
    } catch (error) {
      console.error("Error al cancelar conteo:", error)
      alert("Error al cancelar el conteo. Intentá de nuevo.")
    } finally {
      setBusyExit(false)
    }
  }

  const handleContinuarDespues = () => {
    setShowExitDialog(false)
    if (pendingNavigation) {
      navigate(pendingNavigation)
      setPendingNavigation(null)
    }
  }

  const appBarHeight = isMobile ? 58 : 64
  const bottomNavHeight = isMobile ? 68 : 74
  const hideChromeForImmersiveConteo = false

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
      {!hideChromeForImmersiveConteo && (
        <AppBar
          position="fixed"
          sx={{
            top: 0,
            zIndex: theme.zIndex.appBar,
            pt: "var(--safe-top)",
          }}
        >
          <Toolbar sx={{ minHeight: `${appBarHeight}px !important`, gap: 1.5 }}>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <BrandMark size="sm" />
            </Box>
            <Button
              onClick={refreshNow}
              disabled={loading}
              variant="outlined"
              aria-label="actualizar datos"
              sx={{
                minWidth: 44,
                height: 40,
                px: { xs: 0, sm: 1.5 },
                gap: 0.75,
                flexShrink: 0,
                borderColor: brand.line,
                color: brand.forest,
                fontWeight: 700,
              }}
            >
              <Refresh
                fontSize="small"
                sx={{
                  animation: loading ? "refresh-spin 0.8s linear infinite" : "none",
                  "@keyframes refresh-spin": { to: { transform: "rotate(360deg)" } },
                }}
              />
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                {loading ? "Actualizando…" : "Actualizar"}
              </Box>
            </Button>
            <IconButton onClick={handleMenuOpen} aria-label="menú de usuario" sx={{ p: 0.5 }}>
              <Avatar
                sx={{
                  width: 38,
                  height: 38,
                  bgcolor: brand.forest,
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                }}
              >
                {user?.nombre?.charAt(0).toUpperCase() || "U"}
              </Avatar>
            </IconButton>
          </Toolbar>
        </AppBar>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{ sx: { mt: 1, minWidth: 220, border: `1px solid ${brand.line}` } }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography variant="subtitle1" fontWeight={800}>
            {user?.nombre || "Usuario"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.rol === "admin" ? "Administrador" : "Empleado"}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            handleMenuClose()
            handleLogout()
          }}
        >
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Cerrar sesión
        </MenuItem>
      </Menu>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          overflow: "auto",
          pt: `${appBarHeight}px`,
          pb: `calc(${bottomNavHeight}px + var(--safe-bottom) + 8px)`,
          minHeight: "100dvh",
        }}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/productos" element={<ProductsPage />} />
          <Route path="/plantillas" element={<PlantillasPage />} />
          <Route path="/conteo" element={<ConteoPage />} />
          <Route path="/historial" element={<HistorialPage />} />
          {isAdmin() && <Route path="/usuarios" element={<UsersPage />} />}
        </Routes>
      </Box>

      <Paper
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: theme.zIndex.appBar,
          pb: "var(--safe-bottom)",
          borderRadius: 0,
        }}
      >
        <BottomNavigation
          value={getNavigationValue()}
          onChange={handleNavigationChange}
          showLabels
          sx={{
            height: bottomNavHeight,
            "& .MuiBottomNavigationAction-root": {
              minWidth: isMobile ? 0 : 80,
              px: isMobile ? 0.25 : 1,
              "& .MuiBottomNavigationAction-label": {
                fontSize: isMobile ? "0.62rem" : "0.72rem",
                fontWeight: 700,
                mt: 0.25,
              },
              "& .MuiSvgIcon-root": {
                fontSize: isMobile ? "1.45rem" : "1.6rem",
              },
            },
            "& .MuiBottomNavigationAction-root.Mui-selected .MuiSvgIcon-root": {
              transform: "translateY(-1px)",
            },
          }}
        >
          <BottomNavigationAction label="Inicio" icon={<Home />} />
          <BottomNavigationAction label="Productos" icon={<Inventory />} />
          <BottomNavigationAction label="Plantillas" icon={<Description />} />
          <BottomNavigationAction
            label="Conteo"
            icon={<QrCodeScanner />}
            sx={
              isConteoRoute
                ? {
                    color: `${brand.accent} !important`,
                    "& .MuiSvgIcon-root": { color: brand.accent },
                  }
                : undefined
            }
          />
          <BottomNavigationAction label="Historial" icon={<History />} />
          {isAdmin() && <BottomNavigationAction label="Usuarios" icon={<People />} />}
        </BottomNavigation>
      </Paper>

      <Dialog
        open={showExitDialog}
        onClose={handleCancelarNavegacion}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{ sx: { mx: { xs: 0, sm: 2 }, borderRadius: { xs: 0, sm: "10px" } } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Conteo en progreso</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Tenés un conteo activo. Elegí qué hacer antes de salir.
          </Alert>
          <DialogContentText sx={{ mb: 1.5 }}>
            <strong>Continuar más tarde:</strong> queda pendiente y lo retomás desde Historial o Conteo.
          </DialogContentText>
          <DialogContentText>
            <strong>Cancelar conteo:</strong> se elimina y perdés el progreso.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, flexDirection: "column", gap: 1 }}>
          <Button onClick={handleContinuarDespues} variant="contained" fullWidth disabled={busyExit} sx={{ minHeight: 48 }}>
            Continuar más tarde
          </Button>
          <Button onClick={handleCancelarConteo} color="error" variant="outlined" fullWidth disabled={busyExit} sx={{ minHeight: 48 }}>
            Cancelar conteo
          </Button>
          <Button onClick={handleCancelarNavegacion} variant="text" fullWidth disabled={busyExit} sx={{ minHeight: 48 }}>
            Volver al conteo
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default DashboardPage
