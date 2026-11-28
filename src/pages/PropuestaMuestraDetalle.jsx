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
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import EditCalendarOutlinedIcon from '@mui/icons-material/EditCalendarOutlined';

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

      <Box
        sx={{
          overflowWrap: 'anywhere',
          minWidth: 0,
        }}
      >
        {children ?? '-'}
      </Box>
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

export default function PropuestaMuestraDetallesPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [propuesta, setPropuesta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const controller = new AbortController();

    async function loadPropuesta() {
      try {
        setLoading(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/PropuestaEvento/${id}/muestra`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo obtener el detalle de la propuesta.');
        }

        const data = await response.json();

        if (!data.success || !data.data) {
          throw new Error(data.message || 'No se encontró la propuesta.');
        }

        setPropuesta(data.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError(err.message || 'Ocurrió un error al cargar la propuesta.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPropuesta();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !propuesta) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">
          {error || 'No se encontró la propuesta.'}
        </Alert>

        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/eventProposal')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Volver
        </Button>
      </Stack>
    );
  }

  const muestra = propuesta.muestraDto;
  const horario = muestra?.horario;
  const logistica = muestra?.logisticaMuestraTemporal;
  const handleEliminarPropuesta = async () => {
    const confirmar = window.confirm(
      '¿Estás seguro de que deseas eliminar esta propuesta de muestra?'
    );

    if (!confirmar) return;

    try {
      setDeleting(true);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/PropuestaEvento/delete-muestra/${id}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        throw new Error('No se pudo eliminar la propuesta de muestra.');
      }

      navigate('/eventProposal', {
        state: {
          mensaje: 'Propuesta de muestra eliminada correctamente.',
        },
      });
    } catch (error) {
      console.error(error);
      setError(error.message || 'Error al eliminar la propuesta.');
    } finally {
      setDeleting(false);
    }
  };
  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Detalles de la propuesta de muestra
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
          <DetailItem label="Nombre">
            {muestra?.nombreApellidoResponsable}
          </DetailItem>

          <DetailItem label="Email">
            {muestra?.emailResponsable?.valor}
          </DetailItem>

          <DetailItem label="Teléfono">
            {muestra?.telefonoResponsable?.valor}
          </DetailItem>

          <DetailItem label="Institución organizadora">
            {muestra?.institucion}
          </DetailItem>

          <DetailItem label="Email de la institución">
            {muestra?.emailInstitucion?.valor}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Datos de la muestra">
          <DetailItem label="Título">{muestra?.tituloPropuesta}</DetailItem>

          <DetailItem label="Fecha de inicio">
            {formatDate(horario?.inicio)}
          </DetailItem>

          <DetailItem label="Fecha de finalización">
            {formatDate(horario?.fin)}
          </DetailItem>

          <DetailItem label="Horario">
            {horario?.inicio || horario?.fin
              ? `${formatTime(horario?.inicio)} - ${formatTime(horario?.fin)}`
              : '-'}
          </DetailItem>

          <DetailItem label="Público">{muestra?.publico}</DetailItem>

          <DetailItem label="Descripción">
            {muestra?.descripcionMuestra}
          </DetailItem>

          <DetailItem label="Fundamentación">
            {muestra?.fundamentacionMuestra}
          </DetailItem>

          <DetailItem label="Estado de la muestra">
            {muestra?.estadoActividad}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Logística de montaje y desmontaje">
          <DetailItem label="Inicio de montaje">
            {`${formatDate(logistica?.fechaMontaje)} - ${formatTime(logistica?.fechaMontaje)}`}
          </DetailItem>

          <DetailItem label="Fin de montaje">
            {`${formatDate(logistica?.fechaMontajeHasta)} - ${formatTime(logistica?.fechaMontajeHasta)}`}
          </DetailItem>

          <DetailItem label="Inicio de desmontaje">
            {`${formatDate(logistica?.fechaDesmontaje)} - ${formatTime(logistica?.fechaDesmontaje)}`}
          </DetailItem>

          <DetailItem label="Fin de desmontaje">
            {`${formatDate(logistica?.fechaDesmontajeHasta)} - ${formatTime(logistica?.fechaDesmontajeHasta)}`}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Espacios asignados">
          <DetailBlock label="Salas">
            {muestra?.salaDtos?.length ? (
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5 }}>
                {muestra.salaDtos.map((sala) => (
                  <Chip key={sala.id} label={sala.nombre} variant="outlined" />
                ))}
              </Stack>
            ) : (
              '-'
            )}
          </DetailBlock>
        </DetailSection>

        <DetailSection title="Información adicional">
          <DetailItem label="Requiere difusión">
            {formatBoolean(muestra?.requiereDifusion)}
          </DetailItem>

          <DetailItem label="Solicita flyer">
            {formatBoolean(muestra?.solicitaFlyer)}
          </DetailItem>

          <DetailItem label="Imágenes">
            {muestra?.urlImagenes?.length
              ? muestra.urlImagenes.join(', ')
              : 'Sin imágenes'}
          </DetailItem>
        </DetailSection>

        <DetailSection title="Estado de la propuesta">
          <DetailItem label="Formulario completado">
            <Chip
              size="small"
              color={propuesta.formularioCompletado ? 'success' : 'warning'}
              label={
                propuesta.formularioCompletado ? 'Completado' : 'Pendiente'
              }
            />
          </DetailItem>

          <DetailItem label="Formulario enviado">
            <Chip
              size="small"
              color={propuesta.formularioEnviado ? 'success' : 'default'}
              label={propuesta.formularioEnviado ? 'Enviado' : 'No enviado'}
            />
          </DetailItem>

          <DetailItem label="Fecha de envío">
            {propuesta.fechaEnvioFormulario
              ? `${formatDate(propuesta.fechaEnvioFormulario)} - ${formatTime(propuesta.fechaEnvioFormulario)}`
              : '-'}
          </DetailItem>
        </DetailSection>
      </Paper>

      <Box sx={{ maxWidth: 900, mx: 'auto', mt: 3 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2,
          }}
        >
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/eventProposal')}
          >
            Volver
          </Button>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Button
              color="primary"
              startIcon={<EditCalendarOutlinedIcon />}
              onClick={() =>
                navigate(
                  `/exhibition-details/${propuesta.muestraTemporalId}/reprogramar`
                )
              }
              disabled={!propuesta.muestraTemporalId}
            >
              Reprogramar muestra
            </Button>

            <Button
              variant="contained"
              color="error"
              startIcon={<CancelOutlinedIcon />}
              onClick={handleEliminarPropuesta}
              disabled={deleting}
            >
              {deleting ? 'Eliminando...' : 'Eliminar propuesta'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}
