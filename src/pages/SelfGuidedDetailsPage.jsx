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
import { useAuth } from '../auth/AuthContext';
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

export default function SelfGuidedDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { confirm } = useDialogs();
  const { success, error: showError } = useNotifications();

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadReservation() {
      try {
        setLoading(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/VisitaAutoguiada/${id}`
        );

        if (!response.ok) {
          throw new Error('No se pudo obtener el detalle de la visita.');
        }

        const data = await response.json();
        setReservation(data);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Ocurrió un error al cargar la visita.');
        setReservation(null);
      } finally {
        setLoading(false);
      }
    }

    loadReservation();
  }, [id]);

  const handleCancel = async () => {
    const confirmed = await confirm(
      '¿Está seguro de que desea cancelar esta visita?',
      {
        title: 'Cancelar visita autoguiada',
        cancelText: 'Volver',
        okText: 'Sí, cancelar',
        severity: 'error',
      }
    );

    if (!confirmed) return;

    try {
      setCancelling(true);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/VisitaAutoguiada/${id}/cancel`,
        {
          method: 'PUT',
        }
      );

      if (!response.ok) {
        throw new Error('No se pudo cancelar la visita.');
      }

      success('La visita autoguiada fue cancelada correctamente.');
      navigate('/selfGuidedVisits');
    } catch (err) {
      console.error(err);
      showError(err.message || 'Ocurrió un error al cancelar la visita.');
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

  if (error || !reservation) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">{error || 'No se encontró la visita.'}</Alert>

        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/selfGuidedVisits')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Volver a visitas
        </Button>
      </Stack>
    );
  }

  const estaCancelada = reservation.estado?.toLowerCase() === 'cancelada';

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Detalle de visita autoguiada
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
        <DetailSection title="Datos de la visita">
          <DetailItem label="Fecha">
            {formatDate(reservation.fechaInicio)}
          </DetailItem>

          <DetailItem label="Horario">
            {formatTime(reservation.fechaInicio)} -{' '}
            {formatTime(reservation.fechaFin)}
          </DetailItem>

          <DetailItem label="Estado">{reservation.estado || '-'}</DetailItem>

          <DetailItem label="Confirmación">
            {reservation.estadoConfirmacion || '-'}
          </DetailItem>

          <DetailItem label="Temáticas">
            {reservation.tematicasDto?.length
              ? reservation.tematicasDto.map((t) => t.nombre).join(', ')
              : '-'}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Datos de la institución">
          <DetailItem label="Institución">{reservation.institucion}</DetailItem>

          <DetailItem label="País">{reservation.paisInstitucion}</DetailItem>

          <DetailItem label="Provincia">
            {reservation.provinciaInstitucion}
          </DetailItem>

          <DetailItem label="Localidad">
            {reservation.ciudadInstitucion}
          </DetailItem>

          <DetailItem label="Email">{reservation.emailInstitucion}</DetailItem>
        </DetailSection>

        <DetailSection title="Datos del solicitante y del grupo">
          <DetailItem label="Nombre">
            {reservation.nombreSolicitante}
          </DetailItem>

          <DetailItem label="Apellido">
            {reservation.apellidoSolicitante}
          </DetailItem>

          <DetailItem label="Email">
            {reservation.emailSolicitante?.valor}
          </DetailItem>

          <DetailItem label="Teléfono">
            {reservation.telefonoSolicitante?.valor}
          </DetailItem>

          <DetailItem label="Cantidad de personas">
            {reservation.cantidadPersonas}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Información adicional">
          <DetailItem label="Discapacidad o diversidad funcional">
            {reservation.descripcionDiscapacidad}
          </DetailItem>

          <DetailItem label="Observaciones">
            {reservation.observaciones}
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
            onClick={() => navigate('/selfGuidedVisits')}
          >
            Volver a visitas
          </Button>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{
              justifyContent: 'flex-end',
              alignItems: 'center',
            }}
          >
            {hasPermission('SelfGuidedVisits.Reschedule') && (
              <Button
                color="primary"
                startIcon={<EditCalendarOutlinedIcon />}
                onClick={() => navigate(`/selfGuidedVisits/${id}/reprogramar`)}
              >
                Reprogramar visita
              </Button>
            )}

            {!estaCancelada && hasPermission('SelfGuidedVisits.Cancel') && (
              <Button
                variant="contained"
                color="error"
                startIcon={<CancelOutlinedIcon />}
                onClick={handleCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelando...' : 'Cancelar visita'}
              </Button>
            )}
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}
