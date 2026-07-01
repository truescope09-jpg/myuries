# Project notes for Claude

This is a Base44-backed LMS. When editing:
- Respect the entity schemas in `base44/entities/`.
- Auth state comes from `src/lib/AuthContext.jsx`.
- Admin-only routes should be wrapped with role checks in `ProtectedRoute.jsx`.
- Certificates are generated client-side via `src/lib/certificatePdf.js` and
  verified publicly via `src/pages/VerifyCertificate.jsx`.
