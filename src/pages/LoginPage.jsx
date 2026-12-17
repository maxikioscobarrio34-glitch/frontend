import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
} from "@mui/material"
import { Visibility, VisibilityOff } from "@mui/icons-material"
import { motion } from "framer-motion"
import BrandMark from "../components/BrandMark"
import { brand } from "../theme/theme"

const LoginPage = () => {
  const navigate = useNavigate()
  const { user, login } = useAuth()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true })
    }
  }, [user, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (!username || !password) {
      setError("Completá usuario y contraseña")
      setLoading(false)
      return
    }

    try {
      const result = await login(username, password)
      if (result.success) {
        navigate("/dashboard", { replace: true })
      } else {
        setError(result.error || "Error al iniciar sesión")
      }
    } catch {
      setError("Error de conexión. Verificá que el servidor esté disponible.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "minmax(280px, 0.95fr) 1.05fr" },
      }}
    >
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          bgcolor: brand.forest,
          color: "#fff",
          p: { md: 5, lg: 6 },
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
            pointerEvents: "none",
          }}
        />
        <BrandMark size="lg" light />
        <Box sx={{ position: "relative", maxWidth: 420 }}>
          <Typography
            className="brand-font"
            sx={{ fontSize: { md: "2.4rem", lg: "2.8rem" }, fontWeight: 800, lineHeight: 1.05, mb: 2 }}
          >
            Inventario claro.
            <br />
            Conteo ágil.
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.78)", fontSize: "1.05rem", lineHeight: 1.55 }}>
            Pensado para el depósito: escaneá, cargá cantidades y cerrá el día con diferencias útiles.
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.55)", position: "relative" }}>
          Maxikiosco Barrio · Colector
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 2, sm: 3 },
          py: { xs: 4, sm: 5 },
          bgcolor: brand.mist,
          backgroundImage: "radial-gradient(rgba(10, 47, 40, 0.055) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <Container maxWidth="xs" disableGutters sx={{ width: "100%" }}>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <Box sx={{ display: { xs: "flex", md: "none" }, justifyContent: "center", mb: 3 }}>
              <BrandMark size="lg" stacked />
            </Box>

            <Paper
              sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: "10px",
                border: `1px solid ${brand.line}`,
                boxShadow: "0 8px 28px rgba(12,26,22,0.08)",
              }}
            >
              <Typography className="brand-font" sx={{ fontSize: "1.45rem", fontWeight: 800, mb: 0.5 }}>
                Ingresar
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Usá tu usuario del sistema para continuar
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <TextField
                  label="Usuario"
                  fullWidth
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoFocus
                  disabled={loading}
                  inputProps={{ style: { fontSize: "1rem" } }}
                />

                <TextField
                  label="Contraseña"
                  fullWidth
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" aria-label="mostrar contraseña">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  sx={{ mt: 1, minHeight: 54, fontSize: "1.05rem" }}
                >
                  {loading ? <CircularProgress size={22} color="inherit" /> : "Entrar"}
                </Button>
              </Box>
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </Box>
  )
}

export default LoginPage
