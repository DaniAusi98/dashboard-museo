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

function formatDateTimeRange(inicio, fin) {
  if (!inicio && !fin) return '-';

  return `${formatDate(inicio)} ${formatTime(inicio)} - ${formatDate(fin)} ${formatTime(fin)}`;
}

function formatBoolean(value) {
  if (typeof value === 'boolean') {
    return value ? 'Sí' : 'No';
  }

  return '-';
}

export default function MuestraDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { confirm } = useDialogs();
  const { success, error: showError } = useNotifications();

  const [muestra, setMuestra] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadMuestra() {
      try {
        setLoading(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/Eventos/get-muestra-by?id=${id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo obtener el detalle de la muestra.');
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || 'No se pudo obtener la muestra.');
        }

        setMuestra(result.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError(err.message || 'Ocurrió un error al cargar la muestra.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadMuestra();

    return () => controller.abort();
  }, [id]);

  const handleCancel = async () => {
    const confirmed = await confirm(
      '¿Está seguro de que desea cancelar esta muestra?',
      {
        title: 'Cancelar muestra',
        cancelText: 'Volver',
        okText: 'Sí, cancelar',
        severity: 'error',
      }
    );

    if (!confirmed) return;

    try {
      setCancelling(true);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Eventos/${id}/cancelar-muestra`,
        {
          method: 'PUT',
        }
      );

      if (!response.ok) {
        throw new Error('No se pudo cancelar la muestra.');
      }

      success('La muestra fue cancelada correctamente.');

      navigate('/eventsActivities');
    } catch (err) {
      console.error(err);
      showError(err.message || 'Ocurrió un error al cancelar la muestra.');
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

  if (error || !muestra) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">{error || 'No se encontró la muestra.'}</Alert>

        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/eventsActivities')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Volver
        </Button>
      </Stack>
    );
  }

  const horario = muestra.horario;
  const logistica = muestra.logisticaMuestraTemporal;

  const estaCancelada = muestra.estadoActividad?.toLowerCase() === 'cancelada';

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Detalles de la Muestra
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
        <DetailSection title="Datos del responsable">
          <DetailItem label="Nombre y apellido">
            {muestra.nombreApellidoResponsable}
          </DetailItem>

          <DetailItem label="Email">
            {muestra.emailResponsable?.valor}
          </DetailItem>

          <DetailItem label="Teléfono">
            {muestra.telefonoResponsable?.valor}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Datos de la institución">
          <DetailItem label="Institución">{muestra.institucion}</DetailItem>

          <DetailItem label="Email de la institución">
            {muestra.emailInstitucion?.valor}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Datos de la muestra">
          <DetailItem label="Título">{muestra.tituloPropuesta}</DetailItem>

          <DetailItem label="Descripción">
            {muestra.descripcionMuestra}
          </DetailItem>

          <DetailItem label="Fundamentación">
            {muestra.fundamentacionMuestra}
          </DetailItem>

          <DetailItem label="Público">{muestra.publico}</DetailItem>

          <DetailItem label="Fecha de inicio">
            {formatDate(horario?.inicio)}
          </DetailItem>

          <DetailItem label="Fecha de finalización">
            {formatDate(horario?.fin)}
          </DetailItem>

          <DetailItem label="Estado">{muestra.estadoActividad}</DetailItem>
        </DetailSection>

        <DetailSection title="Logística de la muestra">
          <DetailItem label="Montaje">
            {formatDateTimeRange(
              logistica?.fechaMontaje,
              logistica?.fechaMontajeHasta
            )}
          </DetailItem>

          <DetailItem label="Desmontaje">
            {formatDateTimeRange(
              logistica?.fechaDesmontaje,
              logistica?.fechaDesmontajeHasta
            )}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Espacios asignados">
          <DetailBlock label="Salas">
            {muestra.salaDtos?.length ? (
              <Stack spacing={0.75}>
                {muestra.salaDtos.map((sala, index) => (
                  <Box
                    key={sala.id ?? `sala-${index}`}
                    sx={{
                      bgcolor: 'action.hover',
                      px: 1.5,
                      py: 1,
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight={600}>
                      {sala.nombre}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {sala.tipoSala} · {sala.ubicacion}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      Capacidad: {sala.capacidad}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              '-'
            )}
          </DetailBlock>
        </DetailSection>

        <DetailSection title="Imágenes de la muestra">
          <DetailBlock label="Imágenes adjuntas">
            {muestra.urlImagenes?.length ? (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                  },
                  gap: 2,
                }}
              >
                {muestra.urlImagenes.map((url, index) => (
                  <Box
                    key={`${url}-${index}`}
                    component="img"
                    src={`${API_URL}${url}`}
                    alt={`Imagen de la muestra ${index + 1}`}
                    sx={{
                      width: '100%',
                      height: 220,
                      objectFit: 'contain',
                      borderRadius: 1,
                      bgcolor: 'action.hover',
                    }}
                  />
                ))}
              </Box>
            ) : (
              '-'
            )}
          </DetailBlock>
        </DetailSection>

        <DetailSection title="Información adicional">
          <DetailItem label="Requiere difusión">
            {formatBoolean(muestra.requiereDifusion)}
          </DetailItem>

          <DetailItem label="Solicita flyer">
            {formatBoolean(muestra.solicitaFlyer)}
          </DetailItem>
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
            onClick={() => navigate('/eventsActivities')}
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
                  navigate(`/exhibition-details/${id}/reprogramar`)
                }
              >
                Reprogramar muestra
              </Button>

              <Button
                variant="contained"
                color="error"
                startIcon={<CancelOutlinedIcon />}
                onClick={handleCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelando...' : 'Cancelar muestra'}
              </Button>
            </Stack>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
