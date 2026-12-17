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
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import EditCalendarOutlinedIcon from '@mui/icons-material/EditCalendarOutlined';

import { API_URL } from '../services/api';
import { authService } from '../lib/auth';
import useNotifications from '../components/hooks/notification/useNotifications';
import useDialogs from '../components/hooks/dialog/useDialogs';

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

  const { confirm } = useDialogs();
  const { success, error: showError } = useNotifications();

  const [actividad, setActividad] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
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

  const handleCancel = async () => {
    const confirmed = await confirm(
      '¿Está seguro de que desea cancelar esta actividad educativa?',
      {
        title: 'Cancelar actividad educativa',
        cancelText: 'Volver',
        okText: 'Sí, cancelar',
        severity: 'error',
      }
    );

    if (!confirmed) return;

    try {
      setCancelling(true);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/ActividadEducativa/${id}/cancel`,
        {
          method: 'PUT',
        }
      );

      if (!response.ok) {
        throw new Error('No se pudo cancelar la actividad educativa.');
      }

      success('La actividad educativa fue cancelada correctamente.');
      navigate('/education');
    } catch (err) {
      console.error(err);
      showError(
        err.message || 'Ocurrió un error al cancelar la actividad educativa.'
      );
    } finally {
      setCancelling(false);
    }
  };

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
          onClick={() => navigate('/education')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Volver
        </Button>
      </Stack>
    );
  }

  const inicio = actividad.timeSlot?.inicio;
  const fin = actividad.timeSlot?.fin;
  const nombreProyecto =
    actividad.actividadEducativa ??
    actividad.actividadProyecto ??
    actividad.proyectoVinculado?.nombre;

  const estaCancelada = actividad.estado?.toLowerCase() === 'cancelada';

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
            {getTipoActividad(actividad.tipoActividadEducativa)}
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
            {nombreProyecto}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Espacios y recursos">
          <DetailBlock label="Salas asignadas">
            {actividad.salas?.length ? (
              <Stack spacing={0.75}>
                {actividad.salas.map((sala, index) => (
                  <Box
                    key={sala.id ?? sala.salaId ?? `sala-${index}`}
                    sx={{
                      bgcolor: 'action.hover',
                      px: 1.5,
                      py: 1,
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight={600}>
                      {sala.nombre ?? sala.nombreSala}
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
                {actividad.recursos.map((item, index) => (
                  <Box
                    key={item.recursoId ?? `recurso-${index}`}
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
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
          }}
        >
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/education')}
          >
            Volver
          </Button>

          {!estaCancelada && (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{
                justifyContent: 'flex-end',
                alignItems: 'center',
              }}
            >
              <Button
                color="primary"
                startIcon={<EditCalendarOutlinedIcon />}
                onClick={() =>
                  navigate(`/education/activities/${id}/reprogramar`)
                }
              >
                Reprogramar actividad
              </Button>

              <Button
                variant="contained"
                color="error"
                startIcon={<CancelOutlinedIcon />}
                onClick={handleCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelando...' : 'Cancelar actividad'}
              </Button>
            </Stack>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
