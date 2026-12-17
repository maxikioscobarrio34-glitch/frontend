import { useEffect, useState, useCallback } from "react"
import { Alert, Box, Button, Snackbar, Slide, Stack, Typography, Paper, IconButton } from "@mui/material"
import { CloudOff, SystemUpdateAlt, GetApp, Close, Wifi } from "@mui/icons-material"
import { brand } from "../theme/theme"

const DISMISS_INSTALL_KEY = "pwa_install_dismissed_at"
const DISMISS_DAYS = 14

function SlideUp(props) {
  return <Slide {...props} direction="up" />
}

function daysSince(ts) {
  return (Date.now() - Number(ts || 0)) / (1000 * 60 * 60 * 24)
}

/**
 * Offline + actualización SW + instalar PWA.
 */
const PwaStatus = () => {
  const [offline, setOffline] = useState(typeof navigator !== "undefined" ? !navigator.onLine : false)
  const [backOnline, setBackOnline] = useState(false)
  const [needRefresh, setNeedRefresh] = useState(false)
  const [offlineReady, setOfflineReady] = useState(false)
  const [updateSW, setUpdateSW] = useState(null)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showInstall, setShowInstall] = useState(false)
  const [standalone, setStandalone] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(display-mode: standalone)")
    const iosStandalone = window.navigator.standalone === true
    const check = () => setStandalone(mq.matches || iosStandalone)
    check()
    mq.addEventListener?.("change", check)
    return () => mq.removeEventListener?.("change", check)
  }, [])

  useEffect(() => {
    const onOffline = () => {
      setOffline(true)
      setBackOnline(false)
    }
    const onOnline = () => {
      setOffline(false)
      setBackOnline(true)
    }
    window.addEventListener("offline", onOffline)
    window.addEventListener("online", onOnline)
    return () => {
      window.removeEventListener("offline", onOffline)
      window.removeEventListener("online", onOnline)
    }
  }, [])

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      const dismissedAt = localStorage.getItem(DISMISS_INSTALL_KEY)
      if (!dismissedAt || daysSince(dismissedAt) >= DISMISS_DAYS) {
        setShowInstall(true)
      }
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall)
    window.addEventListener("appinstalled", () => {
      setShowInstall(false)
      setDeferredPrompt(null)
      localStorage.removeItem(DISMISS_INSTALL_KEY)
    })
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall)
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { registerSW } = await import("virtual:pwa-register")
        const update = registerSW({
          immediate: true,
          onNeedRefresh() {
            if (!cancelled) setNeedRefresh(true)
          },
          onOfflineReady() {
            if (!cancelled) setOfflineReady(true)
          },
          onRegisteredSW(_url, registration) {
            if (!registration || cancelled) return

            // Primera instalación: activar SW si aún no controla la página
            if (registration.waiting && !navigator.serviceWorker.controller) {
              registration.waiting.postMessage({ type: "SKIP_WAITING" })
            }

            const onVisible = () => {
              if (document.visibilityState === "visible") registration.update().catch(() => {})
            }
            document.addEventListener("visibilitychange", onVisible)
            const id = window.setInterval(() => registration.update().catch(() => {}), 45 * 60 * 1000)

            registration.__pwaCleanup = () => {
              document.removeEventListener("visibilitychange", onVisible)
              clearInterval(id)
            }
          },
        })
        if (!cancelled) setUpdateSW(() => update)
      } catch {
        /* plugin no disponible fuera de Vite */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const handleUpdate = useCallback(() => {
    setNeedRefresh(false)
    if (typeof updateSW === "function") updateSW(true)
    else window.location.reload()
  }, [updateSW])

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    setShowInstall(false)
    if (outcome !== "accepted") {
      localStorage.setItem(DISMISS_INSTALL_KEY, String(Date.now()))
    }
  }, [deferredPrompt])

  const dismissInstall = () => {
    setShowInstall(false)
    localStorage.setItem(DISMISS_INSTALL_KEY, String(Date.now()))
  }

  const bottomOffset = { xs: "calc(88px + var(--safe-bottom))", sm: 24 }

  return (
    <>
      <Snackbar
        open={offline}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        TransitionComponent={SlideUp}
        sx={{ top: { xs: "calc(12px + var(--safe-top))", sm: 16 } }}
      >
        <Alert
          icon={<CloudOff fontSize="inherit" />}
          severity="warning"
          variant="filled"
          sx={{ width: "100%", bgcolor: brand.warn, alignItems: "center", fontWeight: 600 }}
        >
          Sin conexión · Podés seguir en pantallas ya cargadas
        </Alert>
      </Snackbar>

      <Snackbar
        open={backOnline && !offline}
        autoHideDuration={2800}
        onClose={() => setBackOnline(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        TransitionComponent={SlideUp}
        sx={{ top: { xs: "calc(12px + var(--safe-top))", sm: 16 } }}
      >
        <Alert
          icon={<Wifi fontSize="inherit" />}
          severity="success"
          variant="filled"
          onClose={() => setBackOnline(false)}
          sx={{ width: "100%", bgcolor: brand.ok, fontWeight: 600 }}
        >
          Conexión restablecida
        </Alert>
      </Snackbar>

      <Snackbar
        open={offlineReady && !standalone}
        autoHideDuration={4200}
        onClose={() => setOfflineReady(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        TransitionComponent={SlideUp}
        sx={{ bottom: bottomOffset }}
      >
        <Alert severity="info" variant="outlined" onClose={() => setOfflineReady(false)} sx={{ bgcolor: "#fff", fontWeight: 600 }}>
          Listo para usar sin conexión (shell)
        </Alert>
      </Snackbar>

      <Snackbar
        open={needRefresh}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        TransitionComponent={SlideUp}
        sx={{ bottom: bottomOffset }}
      >
        <Alert
          icon={<SystemUpdateAlt fontSize="inherit" />}
          severity="info"
          variant="filled"
          sx={{ width: "100%", bgcolor: brand.forest, alignItems: "center", gap: 1 }}
          action={
            <Button color="inherit" size="small" onClick={handleUpdate} sx={{ fontWeight: 800, whiteSpace: "nowrap" }}>
              Actualizar
            </Button>
          }
        >
          <Box component="span" sx={{ fontWeight: 600 }}>
            Hay una versión nueva
          </Box>
        </Alert>
      </Snackbar>

      {showInstall && !standalone && deferredPrompt ? (
        <Paper
          elevation={0}
          sx={{
            position: "fixed",
            left: 12,
            right: 12,
            bottom: { xs: "calc(84px + var(--safe-bottom))", sm: 24 },
            zIndex: (t) => t.zIndex.snackbar,
            maxWidth: 440,
            mx: "auto",
            p: 2,
            borderRadius: "10px",
            border: `1px solid ${brand.line}`,
            boxShadow: "0 8px 28px rgba(12,26,22,0.14)",
            bgcolor: brand.paper,
          }}
        >
          <Stack direction="row" alignItems="flex-start" gap={1.5}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                bgcolor: brand.forest,
                color: "#fff",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <GetApp />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography fontWeight={800} sx={{ lineHeight: 1.2 }}>
                Instalar Colector
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                Acceso rápido desde el inicio, como una app. Ideal para el depósito.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                <Button variant="contained" size="small" onClick={handleInstall} sx={{ fontWeight: 800, minHeight: 40 }}>
                  Instalar
                </Button>
                <Button variant="text" size="small" onClick={dismissInstall} sx={{ fontWeight: 700, minHeight: 40 }}>
                  Ahora no
                </Button>
              </Stack>
            </Box>
            <IconButton size="small" aria-label="cerrar" onClick={dismissInstall}>
              <Close fontSize="small" />
            </IconButton>
          </Stack>
        </Paper>
      ) : null}
    </>
  )
}

export default PwaStatus
