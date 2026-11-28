import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';

import { API_URL } from '../services/api';
import { authService } from '../lib/auth';

function DetailItem({ label, children }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'minmax(220px, 1fr) 2fr',
        },
        gap: { xs: 0.25, sm: 2 },
        px: 2,
        py: 1,
      }}
    >
      <Typography variant="body2" color="text.secondary" fontWeight={600}>
        {label}
      </Typography>

      <Typography sx={{ overflowWrap: 'anywhere' }}>
        {children || '-'}
      </Typography>
    </Box>
  );
}

function DetailSection({ title, children }) {
  return (
    <Box component="section" sx={{ py: 1 }}>
      <Typography variant="subtitle1" fontWeight={700} sx={{ px: 2, pt: 1 }}>
        {title}
      </Typography>

      {children}
    </Box>
  );
}

function SecurityAction({ icon, title, description, buttonText, onClick }) {
  return (
    <Box sx={{ px: 2, py: 2 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: 'center',
            flex: 1,
          }}
        >
          {icon}

          <Box>
            <Typography fontWeight={600}>{title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          </Box>
        </Stack>

        <Button
          variant="outlined"
          onClick={onClick}
          sx={{
            alignSelf: { xs: 'stretch', sm: 'center' },
          }}
        >
          {buttonText}
        </Button>
      </Stack>
    </Box>
  );
}

export default function PersonalMuseoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [personal, setPersonal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadPersonal() {
      try {
        setLoading(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/PersonalMuseo/${id}`,
          { signal: controller.signal }
        );

        const resultado = await response.json();

        if (!response.ok || !resultado.success) {
          throw new Error(
            resultado.message || 'No se pudo obtener el detalle del personal.'
          );
        }

        setPersonal(resultado.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError(err.message || 'Ocurrió un error al cargar el personal.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPersonal();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          p: 5,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error || !personal) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">
          {error || 'No se encontró el personal del museo.'}
        </Alert>

        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ alignSelf: 'flex-start' }}
        >
          Volver
        </Button>
      </Stack>
    );
  }

  const rol = personal.roles?.join(', ') || '-';

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Detalle del personal
      </Typography>

      <Paper
        variant="outlined"
        sx={{
          maxWidth: 900,
          mx: 'auto',
          overflow: 'hidden',
          borderRadius: 2,
          '& > section + section': {
            borderTop: 1,
            borderColor: 'divider',
          },
        }}
      >
        {/* ENCABEZADO */}
        <Box sx={{ px: 2, py: 2 }}>
          <Typography variant="overline" color="text.secondary">
            PERSONAL DEL MUSEO / DETALLE
          </Typography>

          <Typography variant="h5" fontWeight={700}>
            {personal.nombre} {personal.apellido}
          </Typography>

          <Typography color="text.secondary">{personal.email}</Typography>
        </Box>

        <Divider />

        {/* DATOS PERSONALES */}
        <DetailSection title="Datos personales">
          <DetailItem label="Nombre">{personal.nombre}</DetailItem>

          <DetailItem label="Apellido">{personal.apellido}</DetailItem>

          <DetailItem label="Teléfono">{personal.telefono}</DetailItem>

          <DetailItem label="Rol asignado">{rol}</DetailItem>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              px: 2,
              py: 2,
            }}
          >
            <Button
              variant="contained"
              startIcon={<EditOutlinedIcon />}
              onClick={() => navigate(`/personal-museo/${id}/editar`)}
            >
              Editar datos personales
            </Button>
          </Box>
        </DetailSection>

        {/* SEGURIDAD Y ACCESO */}
        <DetailSection title="Seguridad y acceso">
          <SecurityAction
            icon={<EmailOutlinedIcon color="action" />}
            title="Cambiar correo electrónico"
            description="El empleado deberá confirmar su nuevo correo."
            buttonText="Cambiar"
            onClick={() => navigate(`/personal-museo/${id}/cambiar-email`)}
          />

          {/*
          <SecurityAction
            icon={<EditOutlinedIcon color="action" />}
            title="Estado de la cuenta"
            description="Desactivar el acceso al sistema."
            buttonText="Desactivar"
            onClick={() => navigate(`/personal-museo/${id}/estado`)}
          />
          */}
        </DetailSection>
      </Paper>

      <Box sx={{ maxWidth: 900, mx: 'auto', mt: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
          Volver
        </Button>
      </Box>
    </Box>
  );
}
