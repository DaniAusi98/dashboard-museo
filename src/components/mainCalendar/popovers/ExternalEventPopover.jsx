import { useEffect, useState } from 'react';
import { Popover, Box, Typography, Divider, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
function SectionTitle({ children }) {
  return (
    <Typography fontWeight="bold" sx={{ mb: 0.5 }}>
      {children}
    </Typography>
  );
}

function Info({ label, value }) {
  if (value === null || value === undefined || value === '') return null;

  return (
    <Typography variant="body2" sx={{ mb: 0.5 }}>
      <strong>{label}:</strong> {value}
    </Typography>
  );
}

function formatDate(value) {
  if (!value) return '-';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('es-AR');
}

function formatTime(value) {
  if (!value) return '-';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function truncateText(value, maxLength = 180) {
  if (!value) return '';

  const text = value.trim();

  return text.length > maxLength
    ? `${text.slice(0, maxLength).trimEnd()}...`
    : text;
}

export default function ExternalEventPopover({
  open,
  position,
  activity,
  slot,
  onClose,
}) {
  const [eventoDetalle, setEventoDetalle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!open || !activity?.id) {
      setEventoDetalle(null);
      setError('');
      return;
    }

    const controller = new AbortController();

    async function fetchDetalle() {
      setLoading(true);
      setEventoDetalle(null);
      setError('');

      try {
        const response = await fetch(
          `https://localhost:7204/api/v1/Eventos/${activity.id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo obtener el detalle del evento.');
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error('No se pudo obtener el detalle del evento.');
        }

        setEventoDetalle(result.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error al obtener evento:', err);
          setError('No se pudo cargar la información del evento.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDetalle();

    return () => controller.abort();
  }, [open, activity?.id]);

  const fechaInicio = slot?.inicio || eventoDetalle?.horario?.inicio;
  const fechaFin = slot?.fin || eventoDetalle?.horario?.fin;

  return (
    <Popover
      open={open}
      onClose={onClose}
      anchorReference="anchorPosition"
      anchorPosition={position ?? undefined}
      slotProps={{
        paper: {
          sx: {
            width: { xs: 'calc(100% - 32px)', sm: 380 },
            maxWidth: 450,
            maxHeight: '80vh',
            overflowY: 'auto',
            borderRadius: 2,
          },
        },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="h6">{activity?.titulo || 'Evento'}</Typography>

        <Typography>Tipo: {activity?.tipoActividad || '-'}</Typography>
        <Typography>Estado: {activity?.estado || '-'}</Typography>
        <Typography>Personas: {activity?.cantidadPersonas ?? '-'}</Typography>

        {loading && (
          <Typography color="text.secondary" sx={{ mt: 2 }}>
            Cargando información del evento...
          </Typography>
        )}

        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}

        {eventoDetalle && (
          <>
            <Divider sx={{ my: 1 }} />

            <SectionTitle>Información del evento</SectionTitle>

            <Info label="Tipo de evento" value={eventoDetalle.tipoEvento} />

            <Info label="Fecha" value={formatDate(fechaInicio)} />

            <Info
              label="Horario"
              value={`${formatTime(fechaInicio)} a ${formatTime(fechaFin)}`}
            />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Responsable</SectionTitle>

            <Info
              label="Nombre"
              value={eventoDetalle.nombreyApellidoResponsable}
            />

            <Info label="Email" value={eventoDetalle.emailResponsable?.valor} />

            <Info
              label="Teléfono"
              value={eventoDetalle.telefonoResponsable?.valor}
            />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Institución</SectionTitle>

            <Info label="Institución" value={eventoDetalle.institucion} />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Descripción</SectionTitle>

            <Typography variant="body2">
              {truncateText(eventoDetalle.descripcionEvento) || '-'}
            </Typography>

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Público destinatario</SectionTitle>

            <Info label="Tipo de público" value={eventoDetalle.tipoPublico} />
          </>
        )}

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Salas</SectionTitle>

        {activity?.salas?.length > 0 ? (
          activity.salas.map((sala) => (
            <Typography key={sala.id} variant="body2">
              • {sala.nombre}
            </Typography>
          ))
        ) : (
          <Typography color="text.secondary" variant="body2">
            Sin salas asignadas
          </Typography>
        )}

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Recursos</SectionTitle>

        {activity?.recursos?.length > 0 ? (
          activity.recursos.map((recurso) => (
            <Typography key={recurso.recursoId} variant="body2">
              • {recurso.recurso?.nombreRecurso || 'Recurso'}
              {recurso.cantidadAsignada ? ` (${recurso.cantidadAsignada})` : ''}
            </Typography>
          ))
        ) : (
          <Typography color="text.secondary" variant="body2">
            Sin recursos asignados
          </Typography>
        )}

        <Button
          fullWidth
          sx={{ mt: 2 }}
          onClick={() => navigate(`/event-details/${activity.id}`)}
        >
          Ver detalles
        </Button>
      </Box>
    </Popover>
  );
}
