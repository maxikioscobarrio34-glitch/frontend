import { Navigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { Box } from "@mui/material"
import PageLoader from "./PageLoader"

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <Box sx={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
        <PageLoader label="Preparando sesión…" />
      </Box>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
