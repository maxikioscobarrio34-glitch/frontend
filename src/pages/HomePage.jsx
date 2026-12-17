import { useNavigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { useData } from "../contexts/DataContext"
import { Container, Grid, Card, CardContent, Typography, Box, Button, Chip, Stack, Skeleton } from "@mui/material"
import { Inventory, Description, QrCodeScanner, History, CheckCircle, ArrowForward } from "@mui/icons-material"
import FadeIn from "../components/FadeIn"
import { formatDate } from "../utils/dateUtils"
import { brand } from "../theme/theme"

const HomePage = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { products, plantillas, conteos, loading } = useData()

  const ultimoConteo =
    conteos.length > 0
      ? [...conteos].sort((a, b) => {
          const dateA = new Date(a.fecha_inicio || a.fecha_creacion || 0)
          const dateB = new Date(b.fecha_inicio || b.fecha_creacion || 0)
          return dateB - dateA
        })[0]
      : null

  const stats = [
    {
      title: "Productos",
      value: products.length,
      icon: <Inventory />,
      tone: brand.forest,
      soft: "#E7F0ED",
      action: () => navigate("/dashboard/productos"),
    },
    {
      title: "Plantillas",
      value: plantillas.length,
      icon: <Description />,
      tone: brand.forestMid,
      soft: "#EAF3F1",
      action: () => navigate("/dashboard/plantillas"),
    },
    {
      title: "Conteos",
      value: conteos.length,
      icon: <History />,
      tone: brand.accent,
      soft: brand.accentSoft,
      action: () => navigate("/dashboard/historial"),
    },
  ]

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2.5, sm: 3.5 }, px: { xs: 2, sm: 3 } }} className="page-enter">
      <FadeIn>
        <Box sx={{ mb: 3 }}>
          <Typography variant="overline" sx={{ color: brand.muted, fontWeight: 700, letterSpacing: "0.08em" }}>
            Hoy en depósito
          </Typography>
          <Typography className="brand-font" sx={{ fontSize: { xs: "1.65rem", sm: "2rem" }, fontWeight: 800, lineHeight: 1.15 }}>
            Hola, {user?.nombre?.split(" ")[0] || "equipo"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 480 }}>
            Maxikiosco Barrio · Empezá un conteo o revisá el último resultado.
          </Typography>
        </Box>
      </FadeIn>

      <FadeIn delay={0.05}>
        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          {stats.map((stat) => (
            <Grid item xs={4} key={stat.title}>
              <Card
                onClick={stat.action}
                sx={{
                  cursor: "pointer",
                  height: "100%",
                  transition: "transform 0.18s ease, border-color 0.18s ease",
                  "&:active": { transform: "scale(0.98)" },
                  "@media (hover: hover)": {
                    "&:hover": { borderColor: stat.tone },
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 1.5, sm: 2 }, "&:last-child": { pb: { xs: 1.5, sm: 2 } } }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: 2,
                      bgcolor: stat.soft,
                      color: stat.tone,
                      display: "grid",
                      placeItems: "center",
                      mb: 1.25,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  {loading && products.length === 0 ? (
                    <Skeleton width={40} height={36} />
                  ) : (
                    <Typography className="brand-font" sx={{ fontSize: { xs: "1.35rem", sm: "1.75rem" }, fontWeight: 800 }}>
                      {stat.value}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>
                    {stat.title}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </FadeIn>

      <FadeIn delay={0.1}>
        <Typography className="brand-font" sx={{ fontWeight: 800, fontSize: "1.1rem", mb: 1.5 }}>
          Acciones rápidas
        </Typography>
        <Stack spacing={1.25} sx={{ mb: 3 }}>
          <Card
            onClick={() => navigate("/dashboard/conteo")}
            sx={{
              cursor: "pointer",
              bgcolor: brand.forest,
              color: "#fff",
              border: "none",
              transition: "transform 0.18s ease",
              "&:active": { transform: "scale(0.99)" },
            }}
          >
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 2, py: 2.25 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 2.5,
                  bgcolor: "rgba(255,255,255,0.12)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <QrCodeScanner sx={{ fontSize: 30 }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography fontWeight={800} sx={{ fontSize: "1.05rem" }}>
                  Iniciar conteo
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.75)" }}>
                  Escaneá y cargá stock real
                </Typography>
              </Box>
              <ArrowForward />
            </CardContent>
          </Card>

          <Card
            onClick={() => navigate("/dashboard/historial")}
            sx={{ cursor: "pointer", "&:active": { transform: "scale(0.99)" }, transition: "transform 0.18s ease" }}
          >
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 2, py: 2 }}>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 2.5,
                  bgcolor: brand.accentSoft,
                  color: brand.accent,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <History />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={800}>Ver historial</Typography>
                <Typography variant="body2" color="text.secondary">
                  Resultados y exportaciones
                </Typography>
              </Box>
              <ArrowForward color="action" />
            </CardContent>
          </Card>
        </Stack>
      </FadeIn>

      {ultimoConteo && (
        <FadeIn delay={0.15}>
          <Typography className="brand-font" sx={{ fontWeight: 800, fontSize: "1.1rem", mb: 1.5 }}>
            Último conteo
          </Typography>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1} mb={1.25}>
                <Typography fontWeight={800} sx={{ fontSize: "1.05rem" }}>
                  {ultimoConteo.plantilla_nombre || "Sin nombre"}
                </Typography>
                <Chip
                  label={ultimoConteo.estado === "finalizado" ? "Completado" : "En progreso"}
                  color={ultimoConteo.estado === "finalizado" ? "success" : "warning"}
                  size="small"
                  icon={ultimoConteo.estado === "finalizado" ? <CheckCircle /> : undefined}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Por {ultimoConteo.usuario_nombre || "Usuario"}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                {formatDate(ultimoConteo.fecha_inicio || ultimoConteo.fecha_creacion)}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1.25, fontWeight: 600 }}>
                {ultimoConteo.productos_contados || 0} / {ultimoConteo.total_productos || 0} productos
              </Typography>
              <Button
                variant="outlined"
                fullWidth
                sx={{ mt: 2, minHeight: 46 }}
                onClick={() => navigate("/dashboard/historial", { state: { openConteoId: ultimoConteo.id } })}
              >
                Ver detalles
              </Button>
            </CardContent>
          </Card>
        </FadeIn>
      )}
    </Container>
  )
}

export default HomePage
