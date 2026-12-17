import { Box, CircularProgress, Typography } from "@mui/material"
import { motion } from "framer-motion"
import { brand } from "../theme/theme"

const PageLoader = ({ label = "Cargando…" }) => {
  return (
    <Box
      sx={{
        minHeight: "40vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        py: 6,
      }}
    >
      <motion.div
        initial={{ opacity: 0.4, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, repeat: Infinity, repeatType: "reverse" }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "10px",
            bgcolor: brand.forest,
            display: "grid",
            placeItems: "center",
            position: "relative",
          }}
        >
          <CircularProgress size={28} thickness={5} sx={{ color: "#fff" }} />
        </Box>
      </motion.div>
      <Typography variant="body2" color="text.secondary" fontWeight={600}>
        {label}
      </Typography>
    </Box>
  )
}

export default PageLoader
