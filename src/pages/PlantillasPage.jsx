"use client"

import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { useData } from "../contexts/DataContext"
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  InputAdornment,
  Paper,
  TablePagination,
  CircularProgress,
  Stack,
  Backdrop,
  Fade,
  Skeleton,
  Tooltip,
  useMediaQuery,
  useTheme,
  List,
  ListItemButton,
} from "@mui/material"
import {
  Add,
  Edit,
  Delete,
  Search,
  Close,
  Description,
  Inventory2,
  WarningAmber,
  PlaylistAdd,
  Save,
  Remove,
  CheckCircle,
  ChevronRight,
} from "@mui/icons-material"
import { brand } from "../theme/theme"

const stockOf = (p) => (p?.stockSistema ?? p?.stock_sistema ?? 0)

const CATALOG_LIMIT = 100

const normalizeQuery = (value) => String(value ?? "").trim().toLowerCase()

// Relevancia de búsqueda (menor = mejor, -1 = no coincide). El código exacto va siempre primero.
const matchRank = (p, q) => {
  const codigo = normalizeQuery(p.codigo)
  if (codigo === q) return 0
  if (codigo.startsWith(q)) return 1
  const nombre = normalizeQuery(p.nombre)
  if (nombre.startsWith(q)) return 2
  if (nombre.includes(q)) return 3
  if (codigo.includes(q)) return 4
  if (normalizeQuery(p.categoria).includes(q)) return 5
  return -1
}

const rankProducts = (list, q) =>
  list
    .map((p) => ({ p, rank: matchRank(p, q) }))
    .filter((x) => x.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.p)

const formatApiError = (error) => {
  const data = error?.response?.data
  if (!data) return error?.message || "No se pudo conectar con el servidor. Comprobá tu red."
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.msg || e.message || JSON.stringify(e)).join(" · ")
  }
  return data.message || "Ocurrió un error inesperado"
}

const normalizeSnapshot = (nombre, descripcion, selectedProducts) =>
  JSON.stringify({
    nombre: (nombre || "").trim(),
    descripcion: (descripcion || "").trim(),
    products: [...selectedProducts]
      .map((p) => ({
        id: p.productoId,
        q: Number(p.cantidadDeseada) || 0,
      }))
      .sort((a, b) => a.id - b.id),
  })

const PlantillasPage = () => {
  const theme = useTheme()
  const isXs = useMediaQuery(theme.breakpoints.down("sm"))
  const isMdUp = useMediaQuery(theme.breakpoints.up("md"))
  const { plantillas, products, conteos, addPlantilla, updatePlantilla, deletePlantilla, loading: contextLoading } = useData()
  const [searchTerm, setSearchTerm] = useState("")
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(12)

  const [openEditor, setOpenEditor] = useState(false)
  const [editingPlantilla, setEditingPlantilla] = useState(null)
  const [formData, setFormData] = useState({ nombre: "", descripcion: "" })
  const [selectedProducts, setSelectedProducts] = useState([])
  const [formError, setFormError] = useState("")
  const [saving, setSaving] = useState(false)
  const [savePhase, setSavePhase] = useState(0)

  const [productQuery, setProductQuery] = useState("")
  const [debouncedProductQuery, setDebouncedProductQuery] = useState("")
  const [selectedQuery, setSelectedQuery] = useState("")
  const [lastAddedId, setLastAddedId] = useState(null)
  const [flashId, setFlashId] = useState(null)

  const [showWarningDialog, setShowWarningDialog] = useState(false)
  const [warningMessage, setWarningMessage] = useState("")

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [unsavedDialog, setUnsavedDialog] = useState(false)

  const snapshotRef = useRef(null)
  const catalogSearchRef = useRef(null)
  const selectedListRef = useRef(null)
  const qtyInputRefs = useRef(new Map())

  useEffect(() => {
    const t = setTimeout(() => setDebouncedProductQuery(productQuery), 220)
    return () => clearTimeout(t)
  }, [productQuery])

  useEffect(() => {
    if (!saving) return
    const steps = ["Validando datos…", "Sincronizando con el servidor…", "Actualizando productos…", "Finalizando…"]
    setSavePhase(0)
    const id = setInterval(() => setSavePhase((p) => (p + 1) % steps.length), 850)
    return () => clearInterval(id)
  }, [saving])

  const filteredPlantillas = useMemo(
    () => plantillas.filter((p) => p.nombre?.toLowerCase().includes(searchTerm.toLowerCase())),
    [plantillas, searchTerm],
  )

  const paginatedPlantillas = filteredPlantillas.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  const handleChangePage = (event, newPage) => setPage(newPage)
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(Number.parseInt(event.target.value, 10))
    setPage(0)
  }

  const isPlantillaEnUso = useCallback(
    (plantillaId) => conteos.some((c) => c.plantilla_id === plantillaId && c.estado === "en_progreso"),
    [conteos],
  )

  const mapPlantillaProducts = useCallback((plantilla) => {
    if (!Array.isArray(plantilla?.productos)) return []
    return plantilla.productos.map((p) => ({
      productoId: p.producto_id,
      nombre: p.nombre,
      codigo: p.codigo,
      cantidadDeseada: p.cantidad_deseada || 0,
      cantidadSistema: stockOf(p),
    }))
  }, [])

  const openEditorWith = useCallback(
    (plantilla = null) => {
      setFormError("")
      setProductQuery("")
      setSelectedQuery("")
      if (plantilla) {
        if (isPlantillaEnUso(plantilla.id)) {
          setWarningMessage(
            `No se puede editar la plantilla «${plantilla.nombre}» porque hay un conteo en progreso que la usa. Finalizá o cancelá ese conteo desde Historial.`,
          )
          setShowWarningDialog(true)
          return
        }
        setEditingPlantilla(plantilla)
        const nombre = plantilla.nombre || ""
        const descripcion = plantilla.descripcion || ""
        setFormData({ nombre, descripcion })
        const mapped = mapPlantillaProducts(plantilla)
        setSelectedProducts(mapped)
        snapshotRef.current = normalizeSnapshot(nombre, descripcion, mapped)
      } else {
        setEditingPlantilla(null)
        setFormData({ nombre: "", descripcion: "" })
        setSelectedProducts([])
        snapshotRef.current = normalizeSnapshot("", "", [])
      }
      setOpenEditor(true)
    },
    [isPlantillaEnUso, mapPlantillaProducts],
  )

  const isDirty = useMemo(() => {
    if (!openEditor || !snapshotRef.current) return false
    return snapshotRef.current !== normalizeSnapshot(formData.nombre, formData.descripcion, selectedProducts)
  }, [openEditor, formData.nombre, formData.descripcion, selectedProducts])

  const performCloseEditor = useCallback(() => {
    setOpenEditor(false)
    setEditingPlantilla(null)
    setFormData({ nombre: "", descripcion: "" })
    setSelectedProducts([])
    setFormError("")
    setProductQuery("")
    setSelectedQuery("")
    setLastAddedId(null)
    setFlashId(null)
    snapshotRef.current = null
  }, [])

  const requestCloseEditor = useCallback(() => {
    if (saving) return
    if (isDirty) {
      setUnsavedDialog(true)
      return
    }
    performCloseEditor()
  }, [saving, isDirty, performCloseEditor])

  const confirmDiscard = useCallback(() => {
    setUnsavedDialog(false)
    performCloseEditor()
  }, [performCloseEditor])

  const selectedIds = useMemo(() => new Set(selectedProducts.map((p) => p.productoId)), [selectedProducts])

  const sortedProducts = useMemo(() => {
    const collator = new Intl.Collator("es", { sensitivity: "base" })
    return [...products].sort((a, b) => collator.compare(a.nombre || "", b.nombre || ""))
  }, [products])

  const searchCatalog = useCallback(
    (query) => {
      const q = normalizeQuery(query)
      const available = sortedProducts.filter((p) => !selectedIds.has(p.id))
      return q ? rankProducts(available, q) : available
    },
    [sortedProducts, selectedIds],
  )

  const catalogMatches = useMemo(() => searchCatalog(debouncedProductQuery), [searchCatalog, debouncedProductQuery])
  const catalogOptions = useMemo(() => catalogMatches.slice(0, CATALOG_LIMIT), [catalogMatches])

  // El catálogo oculta lo ya agregado: si el código buscado está en la plantilla, hay que avisarlo
  const findSelectedByCode = useCallback(
    (query) => {
      const q = normalizeQuery(query)
      return q ? selectedProducts.find((p) => normalizeQuery(p.codigo) === q) : undefined
    },
    [selectedProducts],
  )
  const alreadySelected = findSelectedByCode(debouncedProductQuery)

  const focusQty = useCallback((productoId) => {
    requestAnimationFrame(() => {
      const el = qtyInputRefs.current.get(productoId)
      if (el) {
        el.focus()
        el.select()
      }
      const row = document.getElementById(`plantilla-row-${productoId}`)
      row?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    })
  }, [])

  const flashRow = useCallback((productoId) => {
    setFlashId(productoId)
    window.setTimeout(() => setFlashId((id) => (id === productoId ? null : id)), 900)
  }, [])

  const goToSelected = useCallback(
    (productoId) => {
      setSelectedQuery("")
      setProductQuery("")
      flashRow(productoId)
      focusQty(productoId)
    },
    [flashRow, focusQty],
  )

  const handleAddProduct = useCallback(
    (product, { keepQuery = false } = {}) => {
      if (!product?.id || selectedIds.has(product.id)) return
      setSelectedProducts((prev) => {
        if (prev.some((p) => p.productoId === product.id)) return prev
        return [
          {
            productoId: product.id,
            nombre: product.nombre,
            codigo: product.codigo,
            cantidadDeseada: 1,
            cantidadSistema: stockOf(product),
          },
          ...prev,
        ]
      })
      setLastAddedId(product.id)
      flashRow(product.id)
      if (!keepQuery) setProductQuery("")
      focusQty(product.id)
      // Volver al buscador para seguir agregando rápido
      window.setTimeout(() => catalogSearchRef.current?.focus(), 40)
    },
    [focusQty, flashRow, selectedIds],
  )

  const handleRemoveProduct = useCallback((productoId) => {
    setSelectedProducts((prev) => prev.filter((p) => p.productoId !== productoId))
    qtyInputRefs.current.delete(productoId)
  }, [])

  const handleUpdateCantidadDeseada = useCallback((productoId, value) => {
    const raw = String(value).replace(/\D/g, "")
    const n = raw === "" ? 0 : Number.parseInt(raw, 10)
    setSelectedProducts((prev) =>
      prev.map((p) => (p.productoId === productoId ? { ...p, cantidadDeseada: Number.isFinite(n) ? n : 0 } : p)),
    )
  }, [])

  const bumpCantidad = useCallback((productoId, delta) => {
    setSelectedProducts((prev) =>
      prev.map((p) => {
        if (p.productoId !== productoId) return p
        const next = Math.max(1, (Number(p.cantidadDeseada) || 0) + delta)
        return { ...p, cantidadDeseada: next }
      }),
    )
  }, [])

  const handleCatalogKeyDown = useCallback(
    (e) => {
      if (e.key !== "Enter") return
      e.preventDefault()
      // Usa el texto actual y no el demorado: un lector de códigos escribe y da Enter al instante
      if (!productQuery.trim()) return
      const existing = findSelectedByCode(productQuery)
      if (existing) {
        goToSelected(existing.productoId)
        return
      }
      const [first] = searchCatalog(productQuery)
      if (first) handleAddProduct(first)
    },
    [productQuery, findSelectedByCode, goToSelected, searchCatalog, handleAddProduct],
  )

  const invalidQuantities = useMemo(
    () => selectedProducts.filter((p) => !p.cantidadDeseada || p.cantidadDeseada <= 0),
    [selectedProducts],
  )

  const filteredSelectedProducts = useMemo(() => {
    const q = normalizeQuery(selectedQuery)
    return q ? rankProducts(selectedProducts, q) : selectedProducts
  }, [selectedProducts, selectedQuery])

  const handleSave = async () => {
    setFormError("")
    const nombre = (formData.nombre || "").trim()
    if (!nombre) {
      setFormError("El nombre de la plantilla es obligatorio.")
      return
    }
    if (selectedProducts.length === 0) {
      setFormError("Agregá al menos un producto a la plantilla.")
      return
    }
    if (invalidQuantities.length > 0) {
      setFormError("Cada producto debe tener una cantidad deseada mayor a 0.")
      return
    }

    const plantillaData = {
      nombre,
      descripcion: (formData.descripcion || "").trim(),
      productos: selectedProducts,
    }

    try {
      setSaving(true)
      if (editingPlantilla) {
        await updatePlantilla(editingPlantilla.id, plantillaData)
      } else {
        await addPlantilla(plantillaData)
      }
      performCloseEditor()
    } catch (error) {
      setFormError(formatApiError(error))
    } finally {
      setSaving(false)
    }
  }

  const requestDelete = (plantilla) => {
    if (isPlantillaEnUso(plantilla.id)) {
      setWarningMessage(
        `No se puede eliminar «${plantilla.nombre}» porque hay un conteo en progreso. Finalizá o cancelá ese conteo desde Historial.`,
      )
      setShowWarningDialog(true)
      return
    }
    setDeleteTarget(plantilla)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await deletePlantilla(deleteTarget.id)
      setDeleteTarget(null)
    } catch (error) {
      setWarningMessage(formatApiError(error))
      setShowWarningDialog(true)
    } finally {
      setDeleting(false)
    }
  }

  const savePhaseLabels = ["Validando datos…", "Sincronizando con el servidor…", "Actualizando productos…", "Finalizando…"]

  const listLoading = contextLoading && plantillas.length === 0

  return (
    <Container maxWidth="lg" className="page-enter" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 2, sm: 3 }, pb: 12 }}>
      <Backdrop
        open={saving}
        sx={{
          zIndex: (t) => t.zIndex.modal + 2,
          backdropFilter: "blur(5px)",
          bgcolor: "rgba(10, 47, 40, 0.42)",
        }}
      >
        <Fade in={saving}>
          <Paper
            elevation={0}
            sx={{
              px: 4,
              py: 3,
              maxWidth: 380,
              textAlign: "center",
              borderRadius: "10px",
              border: "1px solid",
              borderColor: "divider",
              boxShadow: "0 8px 28px rgba(12,26,22,0.12)",
            }}
          >
            <Box sx={{ position: "relative", display: "inline-flex", mb: 2 }}>
              <CircularProgress size={68} thickness={3} />
              <Save sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", fontSize: 26 }} />
            </Box>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Guardando plantilla
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ minHeight: 40 }}>
              {savePhaseLabels[savePhase]}
            </Typography>
            <Box sx={{ mt: 1, height: 4, bgcolor: "grey.200", borderRadius: 2, overflow: "hidden" }}>
              <Box
                sx={{
                  height: "100%",
                  width: "35%",
                  bgcolor: "primary.main",
                  borderRadius: 2,
                  animation: "slide 1.1s ease-in-out infinite",
                  "@keyframes slide": {
                    "0%": { transform: "translateX(-120%)" },
                    "100%": { transform: "translateX(320%)" },
                  },
                }}
              />
            </Box>
          </Paper>
        </Fade>
      </Backdrop>

      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2} sx={{ mb: 2 }}>
        <Box>
          <Typography className="brand-font" sx={{ fontSize: { xs: "1.45rem", sm: "1.75rem" }, fontWeight: 800 }}>
            Plantillas de conteo
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Armá listas de productos para iniciar conteos más rápido
          </Typography>
        </Box>
        <Chip icon={<Inventory2 />} label={`${plantillas.length} plantillas`} variant="outlined" sx={{ display: { xs: "none", sm: "flex" } }} />
      </Stack>

      <Stack spacing={1.5} sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar plantilla por nombre…"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setPage(0)
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        <Button
          variant="contained"
          size="large"
          startIcon={<Add />}
          onClick={() => openEditorWith(null)}
          fullWidth
          sx={{ py: 1.25, fontWeight: 600 }}
        >
          Nueva plantilla
        </Button>
      </Stack>

      {listLoading ? (
        <Stack spacing={1}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} variant="rounded" height={64} sx={{ borderRadius: "8px" }} />
          ))}
        </Stack>
      ) : filteredPlantillas.length === 0 ? (
        <Alert severity="info" icon={<Description />}>
          {plantillas.length === 0
            ? "Todavía no hay plantillas. Creá la primera para agrupar productos y acelerar el conteo."
            : "Ninguna plantilla coincide con la búsqueda."}
        </Alert>
      ) : (
        <Paper
          variant="outlined"
          sx={{
            borderRadius: "10px",
            overflow: "hidden",
            borderColor: brand.line,
          }}
        >
          {/* Cabecera desktop */}
          <Box
            sx={{
              display: { xs: "none", sm: "grid" },
              gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1fr) 110px 88px",
              gap: 1.5,
              px: 2,
              py: 1.1,
              bgcolor: "#F7FAF8",
              borderBottom: `1px solid ${brand.line}`,
            }}
          >
            <Typography variant="caption" fontWeight={800} color="text.secondary">
              Plantilla
            </Typography>
            <Typography variant="caption" fontWeight={800} color="text.secondary">
              Descripción
            </Typography>
            <Typography variant="caption" fontWeight={800} color="text.secondary" textAlign="center">
              Productos
            </Typography>
            <Typography variant="caption" fontWeight={800} color="text.secondary" textAlign="right">
              Acciones
            </Typography>
          </Box>

          <Stack divider={<Box sx={{ borderBottom: `1px solid ${brand.line}` }} />}>
            {paginatedPlantillas.map((plantilla) => {
              const enUso = isPlantillaEnUso(plantilla.id)
              const n = plantilla.productos?.length ?? 0
              return (
                <Box
                  key={plantilla.id}
                  role="button"
                  tabIndex={enUso ? -1 : 0}
                  aria-disabled={enUso}
                  onClick={() => {
                    if (!enUso) openEditorWith(plantilla)
                  }}
                  onKeyDown={(e) => {
                    if (enUso) return
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      openEditorWith(plantilla)
                    }
                  }}
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "minmax(0, 1fr) auto",
                      sm: "minmax(0, 1.4fr) minmax(0, 1fr) 110px 88px",
                    },
                    gap: { xs: 1, sm: 1.5 },
                    alignItems: "center",
                    px: { xs: 1.5, sm: 2 },
                    py: { xs: 1.35, sm: 1.25 },
                    minHeight: { xs: 68, sm: 64 },
                    cursor: enUso ? "not-allowed" : "pointer",
                    bgcolor: enUso ? "rgba(180, 83, 9, 0.04)" : "background.paper",
                    opacity: enUso ? 0.88 : 1,
                    transition: "background-color 0.12s ease",
                    "@media (hover: hover)": {
                      "&:hover": enUso
                        ? undefined
                        : {
                            bgcolor: "#F3F7F5",
                          },
                    },
                    "&:active": enUso
                      ? undefined
                      : {
                          bgcolor: "#EAF2EF",
                        },
                    outline: "none",
                    "&:focus-visible": {
                      bgcolor: "#EAF2EF",
                      boxShadow: `inset 0 0 0 2px ${brand.forest}`,
                    },
                  }}
                >
                  {/* Nombre + meta móvil */}
                  <Box sx={{ minWidth: 0 }}>
                    <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
                      <Typography
                        fontWeight={800}
                        sx={{
                          fontSize: { xs: "0.98rem", sm: "1rem" },
                          lineHeight: 1.25,
                          wordBreak: "break-word",
                        }}
                      >
                        {plantilla.nombre}
                      </Typography>
                      {enUso && (
                        <Chip
                          size="small"
                          icon={<WarningAmber sx={{ "&&": { fontSize: 15 } }} />}
                          label="En uso"
                          color="warning"
                          sx={{ height: 22, fontWeight: 700 }}
                        />
                      )}
                    </Stack>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={600}
                      sx={{ display: { xs: "block", sm: "none" }, mt: 0.35 }}
                      noWrap
                    >
                      {n} producto{n !== 1 ? "s" : ""}
                      {plantilla.descripcion ? ` · ${plantilla.descripcion}` : ""}
                    </Typography>
                  </Box>

                  {/* Descripción desktop */}
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    noWrap
                    sx={{ display: { xs: "none", sm: "block" } }}
                  >
                    {plantilla.descripcion || "—"}
                  </Typography>

                  {/* Cantidad desktop */}
                  <Box sx={{ display: { xs: "none", sm: "flex" }, justifyContent: "center" }}>
                    <Chip
                      size="small"
                      label={`${n}`}
                      sx={{
                        minWidth: 40,
                        fontWeight: 800,
                        bgcolor: "#E7F0ED",
                        color: brand.forest,
                      }}
                    />
                  </Box>

                  {/* Acciones */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="flex-end"
                    spacing={0.25}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Tooltip title={enUso ? "Hay un conteo activo con esta plantilla" : "Eliminar"}>
                      <span>
                        <IconButton
                          color="error"
                          size="small"
                          disabled={enUso}
                          aria-label="eliminar plantilla"
                          onClick={() => requestDelete(plantilla)}
                          sx={{ width: 40, height: 40 }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Box
                      sx={{
                        display: { xs: "grid", sm: "none" },
                        placeItems: "center",
                        color: enUso ? "text.disabled" : brand.muted,
                        width: 28,
                      }}
                      aria-hidden
                    >
                      <ChevronRight />
                    </Box>
                    <Tooltip title={enUso ? "No se puede editar mientras haya un conteo activo" : "Editar"}>
                      <Box
                        sx={{
                          display: { xs: "none", sm: "grid" },
                          placeItems: "center",
                          color: enUso ? "text.disabled" : brand.forest,
                          width: 28,
                        }}
                        aria-hidden
                      >
                        <Edit fontSize="small" />
                      </Box>
                    </Tooltip>
                  </Stack>
                </Box>
              )
            })}
          </Stack>

          <Box sx={{ borderTop: `1px solid ${brand.line}` }}>
            <TablePagination
              component="div"
              count={filteredPlantillas.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[12, 24, 48]}
              labelRowsPerPage={isXs ? "Filas" : "Por página:"}
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
              sx={{
                "& .MuiTablePagination-toolbar": {
                  minHeight: 56,
                  px: { xs: 1, sm: 2 },
                },
              }}
            />
          </Box>
        </Paper>
      )}

      <Dialog
        open={openEditor}
        onClose={(_, reason) => {
          if (reason === "backdropClick" || reason === "escapeKeyDown") requestCloseEditor()
        }}
        maxWidth="lg"
        fullWidth
        fullScreen={isXs}
        TransitionProps={{
          onExited: () => setUnsavedDialog(false),
          onEntered: () => catalogSearchRef.current?.focus(),
        }}
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: "10px" },
            height: { md: "min(860px, 92vh)" },
            maxHeight: { xs: "100%", md: "92vh" },
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <DialogTitle sx={{ pr: 6, pb: 1.5, flexShrink: 0 }}>
          <Stack direction="row" alignItems="center" gap={1.25}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: "8px",
                bgcolor: "#E7F0ED",
                color: brand.forest,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <PlaylistAdd />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography className="brand-font" sx={{ fontWeight: 800, fontSize: "1.2rem", lineHeight: 1.2 }}>
                {editingPlantilla ? "Editar plantilla" : "Nueva plantilla"}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                Buscá a la izquierda · Ajustá cantidades a la derecha
              </Typography>
            </Box>
            <IconButton aria-label="cerrar" onClick={requestCloseEditor} disabled={saving} sx={{ position: "absolute", right: 8, top: 8 }}>
              <Close />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent
          dividers
          sx={{
            p: { xs: 1.5, sm: 2.5 },
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            overflow: "hidden",
          }}
        >
          {formError && (
            <Alert severity="error" sx={{ flexShrink: 0 }} onClose={() => setFormError("")}>
              {formError}
            </Alert>
          )}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ flexShrink: 0 }}>
            <TextField
              label="Nombre"
              required
              fullWidth
              value={formData.nombre}
              onChange={(e) => setFormData((f) => ({ ...f, nombre: e.target.value }))}
              placeholder="Ej.: Bebidas sin alcohol"
              disabled={saving}
              sx={{ "& .MuiInputBase-root": { minHeight: 48 } }}
            />
            <TextField
              label="Descripción (opcional)"
              fullWidth
              value={formData.descripcion}
              onChange={(e) => setFormData((f) => ({ ...f, descripcion: e.target.value }))}
              disabled={saving}
              sx={{ "& .MuiInputBase-root": { minHeight: 48 } }}
            />
          </Stack>

          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 1.5,
              alignItems: "stretch",
            }}
          >
            {/* Columna: catálogo */}
            <Paper
              variant="outlined"
              sx={{
                borderRadius: "10px",
                display: "flex",
                flexDirection: "column",
                minHeight: { xs: 280, md: 0 },
                overflow: "hidden",
                borderColor: brand.line,
              }}
            >
              <Box sx={{ p: 1.5, pb: 1, borderBottom: `1px solid ${brand.line}`, bgcolor: "#F7FAF8" }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography fontWeight={800} sx={{ fontSize: "0.95rem" }}>
                    Catálogo
                  </Typography>
                  <Chip
                    size="small"
                    label={
                      catalogMatches.length > CATALOG_LIMIT
                        ? `${CATALOG_LIMIT} de ${catalogMatches.length}`
                        : `${catalogMatches.length} disponibles`
                    }
                    sx={{ bgcolor: "#E7F0ED", color: brand.forest, fontWeight: 700 }}
                  />
                </Stack>
                <TextField
                  inputRef={catalogSearchRef}
                  fullWidth
                  size="small"
                  placeholder="Buscar por nombre, código o rubro…"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  onKeyDown={handleCatalogKeyDown}
                  disabled={saving || products.length === 0}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: productQuery ? (
                      <InputAdornment position="end">
                        <IconButton size="small" aria-label="limpiar" onClick={() => setProductQuery("")}>
                          <Close fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  helperText={isMdUp ? "Enter agrega el primero de la lista" : "Tocá un producto para agregarlo"}
                  FormHelperTextProps={{ sx: { mx: 0, mt: 0.75 } }}
                />
              </Box>

              <Box sx={{ flex: 1, overflow: "auto", minHeight: 0 }}>
                {alreadySelected && (
                  <Alert
                    severity="info"
                    sx={{ m: 1 }}
                    action={
                      <Button color="inherit" size="small" onClick={() => goToSelected(alreadySelected.productoId)}>
                        Ver
                      </Button>
                    }
                  >
                    <strong>{alreadySelected.nombre}</strong> ya está en la plantilla
                  </Alert>
                )}
                {products.length === 0 ? (
                  <Alert severity="warning" sx={{ m: 1.5 }}>
                    No hay productos en el catálogo. Cargalos desde Productos.
                  </Alert>
                ) : catalogOptions.length === 0 ? (
                  <Box sx={{ p: 2.5, textAlign: "center" }}>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      {debouncedProductQuery.trim()
                        ? "Sin coincidencias (o ya están todos en la plantilla)"
                        : "Todos los productos del catálogo ya están en la plantilla"}
                    </Typography>
                  </Box>
                ) : (
                  <List disablePadding dense>
                    {catalogOptions.map((option) => (
                      <ListItemButton
                        key={option.id}
                        disabled={saving}
                        onClick={() => handleAddProduct(option)}
                        sx={{
                          py: 1.15,
                          px: 1.5,
                          gap: 1,
                          borderBottom: `1px solid ${brand.line}`,
                          "&:active": { bgcolor: "action.selected" },
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography fontWeight={700} sx={{ fontSize: "0.92rem", lineHeight: 1.25 }} noWrap>
                            {option.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontWeight={600} noWrap display="block">
                            {option.codigo} · Stock {stockOf(option)}
                            {option.categoria ? ` · ${option.categoria}` : ""}
                          </Typography>
                        </Box>
                        <Box
                          component="span"
                          sx={{
                            width: 34,
                            height: 34,
                            borderRadius: "6px",
                            bgcolor: brand.accentSoft,
                            color: brand.accent,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Add fontSize="small" />
                        </Box>
                      </ListItemButton>
                    ))}
                  </List>
                )}
              </Box>
            </Paper>

            {/* Columna: seleccionados */}
            <Paper
              variant="outlined"
              sx={{
                borderRadius: "10px",
                display: "flex",
                flexDirection: "column",
                minHeight: { xs: 280, md: 0 },
                overflow: "hidden",
                borderColor: brand.line,
              }}
            >
              <Box sx={{ p: 1.5, pb: 1, borderBottom: `1px solid ${brand.line}`, bgcolor: brand.accentSoft }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ mb: 1 }}>
                  <Box>
                    <Typography fontWeight={800} sx={{ fontSize: "0.95rem" }}>
                      En la plantilla
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {selectedQuery.trim()
                        ? `${filteredSelectedProducts.length} de ${selectedProducts.length}`
                        : `${selectedProducts.length} producto${selectedProducts.length === 1 ? "" : "s"}`}
                      {lastAddedId && !selectedQuery.trim() ? " · último agregado arriba" : ""}
                    </Typography>
                  </Box>
                  {invalidQuantities.length > 0 ? (
                    <Chip size="small" color="error" label={`${invalidQuantities.length} cant. inválida`} />
                  ) : selectedProducts.length > 0 ? (
                    <Chip
                      size="small"
                      icon={<CheckCircle sx={{ fontSize: "16px !important" }} />}
                      label="Listo"
                      sx={{ bgcolor: "#ECFDF3", color: brand.ok, fontWeight: 700 }}
                    />
                  ) : null}
                </Stack>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Buscar en la plantilla…"
                  value={selectedQuery}
                  onChange={(e) => setSelectedQuery(e.target.value)}
                  disabled={saving || selectedProducts.length === 0}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: selectedQuery ? (
                      <InputAdornment position="end">
                        <IconButton size="small" aria-label="limpiar" onClick={() => setSelectedQuery("")}>
                          <Close fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                />
              </Box>

              <Box ref={selectedListRef} sx={{ flex: 1, overflow: "auto", minHeight: 0, p: 1 }}>
                {selectedProducts.length === 0 ? (
                  <Box sx={{ p: 3, textAlign: "center" }}>
                    <Inventory2 sx={{ fontSize: 40, color: brand.line, mb: 1 }} />
                    <Typography fontWeight={700} gutterBottom>
                      Todavía vacío
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Elegí productos del catálogo{isMdUp ? " de la izquierda" : " de arriba"}.
                    </Typography>
                  </Box>
                ) : filteredSelectedProducts.length === 0 ? (
                  <Box sx={{ p: 3, textAlign: "center" }}>
                    <Typography fontWeight={700} gutterBottom>
                      Sin coincidencias
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      No hay productos en la plantilla con «{selectedQuery.trim()}»
                    </Typography>
                  </Box>
                ) : (
                  <Stack spacing={1}>
                    {filteredSelectedProducts.map((row) => {
                      const bad = !row.cantidadDeseada || row.cantidadDeseada <= 0
                      const isFlash = flashId === row.productoId
                      return (
                        <Paper
                          key={row.productoId}
                          id={`plantilla-row-${row.productoId}`}
                          variant="outlined"
                          sx={{
                            p: 1.25,
                            borderRadius: "8px",
                            borderColor: bad ? brand.danger : isFlash ? brand.accent : brand.line,
                            bgcolor: bad ? "#FEF2F2" : isFlash ? "#FFF7F0" : "background.paper",
                            transition: "border-color 0.25s ease, background-color 0.25s ease",
                          }}
                        >
                          <Stack direction="row" alignItems="flex-start" gap={1}>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography fontWeight={800} sx={{ fontSize: "0.95rem", lineHeight: 1.25 }} noWrap>
                                {row.nombre}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                {row.codigo} · Stock sist. {row.cantidadSistema}
                              </Typography>
                            </Box>
                            <IconButton
                              size="small"
                              color="error"
                              aria-label="quitar"
                              disabled={saving}
                              onClick={() => handleRemoveProduct(row.productoId)}
                              sx={{ mt: -0.25 }}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Stack>

                          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1.1 }} gap={1}>
                            <Typography variant="caption" fontWeight={700} color="text.secondary">
                              Cant. deseada
                            </Typography>
                            <Stack direction="row" alignItems="center" spacing={0.5}>
                              <IconButton
                                size="small"
                                disabled={saving || (row.cantidadDeseada || 0) <= 1}
                                onClick={() => bumpCantidad(row.productoId, -1)}
                                sx={{
                                  border: `1px solid ${brand.line}`,
                                  borderRadius: "6px",
                                  width: 36,
                                  height: 36,
                                }}
                              >
                                <Remove fontSize="small" />
                              </IconButton>
                              <TextField
                                inputRef={(el) => {
                                  if (el) qtyInputRefs.current.set(row.productoId, el)
                                  else qtyInputRefs.current.delete(row.productoId)
                                }}
                                value={row.cantidadDeseada}
                                onChange={(e) => handleUpdateCantidadDeseada(row.productoId, e.target.value)}
                                onFocus={(e) => e.target.select()}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault()
                                    catalogSearchRef.current?.focus()
                                  }
                                }}
                                disabled={saving}
                                inputProps={{
                                  inputMode: "numeric",
                                  pattern: "[0-9]*",
                                  style: { textAlign: "center", fontWeight: 800, fontSize: "1.05rem" },
                                }}
                                sx={{
                                  width: 72,
                                  "& .MuiInputBase-root": {
                                    minHeight: 36,
                                    bgcolor: bad ? "#FEE2E2" : "#fff",
                                  },
                                }}
                              />
                              <IconButton
                                size="small"
                                disabled={saving}
                                onClick={() => bumpCantidad(row.productoId, 1)}
                                sx={{
                                  border: `1px solid ${brand.line}`,
                                  borderRadius: "6px",
                                  width: 36,
                                  height: 36,
                                  bgcolor: brand.accentSoft,
                                }}
                              >
                                <Add fontSize="small" />
                              </IconButton>
                            </Stack>
                          </Stack>
                        </Paper>
                      )
                    })}
                  </Stack>
                )}
              </Box>
            </Paper>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 2, flexDirection: { xs: "column-reverse", sm: "row" }, gap: 1, flexShrink: 0 }}>
          <Button fullWidth variant="outlined" onClick={requestCloseEditor} disabled={saving} sx={{ minHeight: 48 }}>
            Cancelar
          </Button>
          <Button
            fullWidth
            variant="contained"
            startIcon={saving ? undefined : <Save />}
            onClick={handleSave}
            disabled={saving || !formData.nombre?.trim() || selectedProducts.length === 0 || invalidQuantities.length > 0}
            sx={{ minHeight: 48, fontWeight: 800 }}
          >
            {saving ? (
              <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                <CircularProgress size={18} color="inherit" />
                <span>Guardando…</span>
              </Stack>
            ) : editingPlantilla ? (
              "Guardar cambios"
            ) : (
              "Crear plantilla"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={showWarningDialog} onClose={() => setShowWarningDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Aviso</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {warningMessage}
          </Typography>
          <Alert severity="info" variant="outlined">
            En <strong>Historial</strong> podés finalizar o cancelar el conteo en progreso y luego volver a editar la plantilla.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="contained" fullWidth onClick={() => setShowWarningDialog(false)}>
            Entendido
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar plantilla</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            ¿Eliminar <strong>{deleteTarget?.nombre}</strong>? Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2, gap: 1 }}>
          <Button fullWidth onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancelar
          </Button>
          <Button fullWidth color="error" variant="contained" onClick={confirmDelete} disabled={deleting}>
            {deleting ? <CircularProgress size={22} color="inherit" /> : "Eliminar"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={unsavedDialog} onClose={() => setUnsavedDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>¿Descartar cambios?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">Tenés cambios sin guardar en esta plantilla.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2, flexDirection: "column", gap: 1 }}>
          <Button fullWidth variant="contained" onClick={() => setUnsavedDialog(false)}>
            Seguir editando
          </Button>
          <Button fullWidth color="inherit" onClick={confirmDiscard}>
            Descartar y salir
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default PlantillasPage
