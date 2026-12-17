import { Box, Typography } from "@mui/material"
import { brand } from "../theme/theme"

const BrandMark = ({ size = "md", stacked = false, light = false }) => {
  const dim = size === "lg" ? 56 : size === "sm" ? 32 : 42
  const titleSize = size === "lg" ? "1.65rem" : size === "sm" ? "1rem" : "1.2rem"

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: stacked ? "column" : "row",
        alignItems: stacked ? "center" : "center",
        gap: stacked ? 1.25 : 1.25,
        textAlign: stacked ? "center" : "left",
      }}
    >
      <Box
        sx={{
          width: dim,
          height: dim,
          borderRadius: 2.5,
          bgcolor: light ? "rgba(255,255,255,0.14)" : brand.forest,
          color: "#fff",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          border: light ? "1px solid rgba(255,255,255,0.25)" : "none",
        }}
        aria-hidden
      >
        <svg width={dim * 0.52} height={dim * 0.52} viewBox="0 0 24 24" fill="none">
          <path
            d="M4 8.5L12 4l8 4.5v7L12 20l-8-4.5v-7z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 12v8M12 12L4.5 8M12 12l7.5-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          className="brand-font"
          sx={{
            fontSize: titleSize,
            fontWeight: 800,
            lineHeight: 1.05,
            color: light ? "#fff" : brand.ink,
            letterSpacing: "-0.02em",
          }}
        >
          Colector
        </Typography>
        <Typography
          variant="caption"
          sx={{
            display: "block",
            color: light ? "rgba(255,255,255,0.78)" : brand.muted,
            fontWeight: 600,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            fontSize: size === "lg" ? "0.7rem" : "0.62rem",
          }}
        >
          Maxikiosco Barrio
        </Typography>
      </Box>
    </Box>
  )
}

export default BrandMark
