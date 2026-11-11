import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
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

      <Box sx={{ overflowWrap: 'anywhere' }}>{children ?? '-'}</Box>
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

const diasSemana = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

function formatTime(value) {
  return value ? value.substring(0, 5) : '-';
}

export default function GuideDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGuide() {
      try {
        setLoading(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/Guia/${id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo obtener el detalle del guía.');
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || 'No se pudo obtener el guía.');
        }

        setGuide(result.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError(err.message || 'Ocurrió un error al cargar el guía.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadGuide();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !guide) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">{error || 'No se encontró el guía.'}</Alert>

        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/guides')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Volver a guías
        </Button>
      </Stack>
    );
  }

  const horarios = [...(guide.horarios || [])].sort(
    (a, b) => a.diaAsignado - b.diaAsignado
  );

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Detalles del guía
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
        <DetailSection title="Datos personales">
          <DetailItem label="Nombre">{guide.nombre}</DetailItem>

          <DetailItem label="Apellido">{guide.apellido}</DetailItem>

          <DetailItem label="Email">{guide.email}</DetailItem>

          <DetailItem label="Teléfono">{guide.telefono}</DetailItem>

          <DetailItem label="Estado">
            <Chip
              label={guide.activo ? 'Activo' : 'Inactivo'}
              color={guide.activo ? 'success' : 'default'}
              size="small"
            />
          </DetailItem>
        </DetailSection>

        <DetailSection title="Vinculación con el sistema">
          <DetailItem label="Usuario asociado">
            {guide.userId ? 'Sí' : 'No'}
          </DetailItem>

          {guide.userId && (
            <DetailItem label="ID de usuario">{guide.userId}</DetailItem>
          )}
        </DetailSection>

        <DetailSection title="Horarios de disponibilidad">
          {horarios.length > 0 ? (
            <Stack spacing={1} sx={{ px: 2, py: 1 }}>
              {horarios.map((horario, index) => (
                <Box
                  key={`${horario.diaAsignado}-${index}`}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                    bgcolor: 'action.hover',
                    px: 2,
                    py: 1.25,
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" fontWeight={600}>
                    {diasSemana[horario.diaAsignado] || 'Día no definido'}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    {formatTime(horario.horaInicio)} -{' '}
                    {formatTime(horario.horaFin)}
                  </Typography>
                </Box>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" sx={{ px: 2, py: 1 }}>
              No tiene horarios asignados.
            </Typography>
          )}
        </DetailSection>
      </Paper>

      <Box sx={{ maxWidth: 900, mx: 'auto', mt: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/guides')}
        >
          Volver a guías
        </Button>
      </Box>
    </Box>
  );
}
