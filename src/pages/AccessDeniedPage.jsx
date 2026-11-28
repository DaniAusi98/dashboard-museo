import { Box, Typography, Button, Paper } from '@mui/material';
import BlockIcon from '@mui/icons-material/Block';
import { useNavigate } from 'react-router-dom';

export default function AccessDeniedPage() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '80vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 2,
      }}
    >
      <Paper
        elevation={2}
        sx={{
          p: 5,
          maxWidth: 450,
          width: '100%',
          textAlign: 'center',
          borderRadius: 3,
        }}
      >
        <BlockIcon
          sx={{
            fontSize: 65,
            color: 'error.main',
            mb: 2,
          }}
        />

        <Typography variant="h5" fontWeight={700} gutterBottom>
          Acceso denegado
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 3 }}>
          No tenés permisos para acceder a esta sección. Si considerás que se
          trata de un error, comunicate con el administrador del sistema.
        </Typography>

        <Button
          variant="contained"
          onClick={() => navigate('/', { replace: true })}
        >
          Volver al inicio
        </Button>
      </Paper>
    </Box>
  );
}
