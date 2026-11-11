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

function formatBoolean(value) {
  if (typeof value === 'boolean') {
    return value ? 'Sí' : 'No';
  }
  return value ?? '-';
}

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadReservation() {
      try {
        setLoading(true);
        setError('');
        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/Eventos/${id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo obtener el detalle del evento.');
        }

        const data = await response.json();
        setReservation(data.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError(err.message || 'Ocurrió un error al cargar el evento.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadReservation();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !reservation) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">{error || 'No se encontró el evento.'}</Alert>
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

  const inicio = reservation.horario?.inicio;
  const fin = reservation.horario?.fin;

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Detalles del Evento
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
        {/* Datos del Responsable */}
        <DetailSection title="Datos del responsable">
          <DetailItem label="Nombre">
            {reservation.nombreyApellidoResponsable}
          </DetailItem>
          <DetailItem label="Email">
            {reservation.emailResponsable?.valor}
          </DetailItem>
          <DetailItem label="Teléfono">
            {reservation.telefonoResponsable?.valor}
          </DetailItem>
        </DetailSection>

        {/* Datos del Evento */}
        <DetailSection title="Datos del Evento">
          <DetailItem label="Título">{reservation.titulo}</DetailItem>
          <DetailItem label="Fecha">{formatDate(inicio)}</DetailItem>
          <DetailItem label="Horario">
            {inicio || fin ? `${formatTime(inicio)} - ${formatTime(fin)}` : '-'}
          </DetailItem>
          <DetailItem label="Tipo de actividad">
            {reservation.tipoEvento}
          </DetailItem>
          <DetailItem label="Tipo de público">
            {reservation.tipoPublico}
          </DetailItem>
          <DetailItem label="Concurrencia estimada">
            {reservation.cantidadPersonas}
          </DetailItem>
          <DetailItem label="Descripción de la actividad">
            {reservation.descripcionEvento}
          </DetailItem>
          <DetailItem label="Fundamentación del evento">
            {reservation.fundamentacionEvento}
          </DetailItem>
          <DetailItem label="Cantidad de personas">
            {reservation.cantidadEstimada ?? reservation.cantidadPersonas}
          </DetailItem>
          <DetailItem label="Institución organizadora">
            {reservation.institucion}
          </DetailItem>
          <DetailItem label="Estado">{reservation.estado}</DetailItem>
        </DetailSection>

        {/* Espacios y recursos del Evento */}
        <DetailSection title="Espacios y Recursos">
          <DetailBlock label="Sala asignada">
            {reservation.salaDtos?.length ? (
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5 }}>
                {reservation.salaDtos.map((sala) => (
                  <Typography key={sala.id} variant="body2">
                    {sala.nombre}
                  </Typography>
                ))}
              </Stack>
            ) : (
              '-'
            )}
          </DetailBlock>

          <DetailBlock label="Recursos técnicos y mobiliarios">
            {reservation.recursos?.length ? (
              <Stack spacing={0.75}>
                {reservation.recursos.map((item) => (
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

        {/* Información adicional del Evento */}
        <DetailSection title="Información adicional">
          <DetailItem label="Requiere difusión">
            {formatBoolean(reservation.requiereDifusion)}
          </DetailItem>
          <DetailItem label="Solicita flyer">
            {formatBoolean(reservation.solicitaFlyer)}
          </DetailItem>
          <DetailItem label="Recurrencia (RRule)">
            {reservation.rRule}
          </DetailItem>
        </DetailSection>
      </Paper>

      <Box sx={{ maxWidth: 900, mx: 'auto', mt: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/eventsActivities')}
        >
          Volver
        </Button>
      </Box>
    </Box>
  );
}
