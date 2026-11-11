import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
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
      <Typography sx={{ overflowWrap: 'anywhere' }}>
        {children ?? '-'}
      </Typography>
    </Box>
  );
}

function DetailBlock({ label, children }) {
  return (
    <Stack spacing={1} sx={{ px: 2, py: 1.25 }}>
      <Typography variant="body2" color="text.secondary" fontWeight={600}>
        {label}
      </Typography>
      <Box>{children ?? '-'}</Box>
    </Stack>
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

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('es-AR') : '-';
}

function formatTime(value) {
  return value
    ? new Date(value).toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '-';
}

function getTipoActividad(value) {
  const tipos = {
    1: 'Taller',
    2: 'Actividad educativa',
  };

  return tipos[value] || value || '-';
}

export default function ActividadEducativaDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [actividad, setActividad] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadActividad() {
      try {
        setLoading(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/ActividadEducativa/${id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            'No se pudo obtener el detalle de la actividad educativa.'
          );
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || 'No se pudo obtener la actividad.');
        }

        setActividad(result.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError(err.message || 'Ocurrió un error al cargar la actividad.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadActividad();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !actividad) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">
          {error || 'No se encontró la actividad educativa.'}
        </Alert>

        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/educationalActivities')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Volver
        </Button>
      </Stack>
    );
  }

  const inicio = actividad.timeSlot?.inicio;
  const fin = actividad.timeSlot?.fin;
  const proyecto = actividad.proyectoVinculado;

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Detalles de la Actividad Educativa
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
        <DetailSection title="Datos de la actividad">
          <DetailItem label="Título">{actividad.titulo}</DetailItem>

          <DetailItem label="Tipo de actividad">
            {actividad.tipoActividadEducativa}
          </DetailItem>

          <DetailItem label="Fecha">{formatDate(inicio)}</DetailItem>

          <DetailItem label="Horario">
            {inicio || fin ? `${formatTime(inicio)} - ${formatTime(fin)}` : '-'}
          </DetailItem>

          <DetailItem label="Estado">{actividad.estado}</DetailItem>

          <DetailItem label="Cantidad de personas">
            {actividad.cantidadPersonas}
          </DetailItem>

          <DetailItem label="Público objetivo">
            {actividad.publicoObjetivo}
          </DetailItem>

          <DetailItem label="Institución vinculada">
            {actividad.institucionVinculada}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Proyecto vinculado">
          <DetailItem label="Nombre del proyecto">
            {proyecto?.nombre}
          </DetailItem>

          <DetailItem label="Público del proyecto">
            {proyecto?.publico}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Espacios y recursos">
          <DetailBlock label="Salas asignadas">
            {actividad.salas?.length ? (
              <Stack spacing={0.75}>
                {actividad.salas.map((sala) => (
                  <Box
                    key={sala.salaId}
                    sx={{
                      bgcolor: 'action.hover',
                      px: 1.5,
                      py: 1,
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight={600}>
                      {sala.nombreSala}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              '-'
            )}
          </DetailBlock>

          <DetailBlock label="Recursos técnicos y mobiliarios">
            {actividad.recursos?.length ? (
              <Stack spacing={0.75}>
                {actividad.recursos.map((item) => (
                  <Box
                    key={item.recursoId}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      bgcolor: 'action.hover',
                      px: 1.5,
                      py: 0.75,
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="body2">
                      {item.recurso?.nombreRecurso || 'Recurso sin nombre'}
                    </Typography>

                    <Typography variant="body2" sx={{ mr: 1 }}>
                      Cant.: {item.cantidadAsignada}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              '-'
            )}
          </DetailBlock>
        </DetailSection>
      </Paper>

      <Box sx={{ maxWidth: 900, mx: 'auto', mt: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/educationalActivities')}
        >
          Volver
        </Button>
      </Box>
    </Box>
  );
}
