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

export default function ExhibitionPopover({
  open,
  position,
  activity,
  slot,
  onClose,
}) {
  const [muestraDetalle, setMuestraDetalle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (!open || !activity?.id) {
      setMuestraDetalle(null);
      setError('');
      return;
    }

    const controller = new AbortController();

    async function fetchDetalle() {
      setLoading(true);
      setMuestraDetalle(null);
      setError('');

      try {
        const response = await fetch(
          `https://localhost:7204/api/v1/Eventos/get-muestra-by?id=${activity.id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo obtener el detalle de la muestra.');
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error('No se pudo obtener el detalle de la muestra.');
        }

        setMuestraDetalle(result.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error al obtener muestra:', err);
          setError('No se pudo cargar la información de la muestra.');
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

  const fechaInicio = slot?.inicio || muestraDetalle?.horario?.inicio;
  const fechaFin = slot?.fin || muestraDetalle?.horario?.fin;

  const descripcion = truncateText(muestraDetalle?.descripcionMuestra);

  const logistica = muestraDetalle?.logisticaMuestraTemporal;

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
        <Typography variant="h6">
          {activity?.titulo || 'Muestra temporal'}
        </Typography>

        <Typography>Tipo: {activity?.tipoActividad || '-'}</Typography>
        <Typography>Estado: {activity?.estado || '-'}</Typography>

        {loading && (
          <Typography color="text.secondary" sx={{ mt: 2 }}>
            Cargando información de la muestra...
          </Typography>
        )}

        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}

        {muestraDetalle && (
          <>
            <Divider sx={{ my: 1 }} />

            <SectionTitle>Información de la muestra</SectionTitle>

            <Info label="Título" value={muestraDetalle.tituloPropuesta} />

            <Info label="Fecha de inicio" value={formatDate(fechaInicio)} />

            <Info label="Fecha de finalización" value={formatDate(fechaFin)} />

            <Info
              label="Horario"
              value={`${formatTime(fechaInicio)} a ${formatTime(fechaFin)}`}
            />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Responsable</SectionTitle>

            <Info
              label="Nombre"
              value={muestraDetalle.nombreApellidoResponsable}
            />

            <Info
              label="Email"
              value={muestraDetalle.emailResponsable?.valor}
            />

            <Info
              label="Teléfono"
              value={muestraDetalle.telefonoResponsable?.valor}
            />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Institución</SectionTitle>

            <Info label="Institución" value={muestraDetalle.institucion} />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Descripción</SectionTitle>

            <Typography variant="body2">{descripcion || '-'}</Typography>

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Público destinatario</SectionTitle>

            <Info label="Público" value={muestraDetalle.publico} />

            {logistica && (
              <>
                <Divider sx={{ my: 1 }} />

                <SectionTitle>Logística</SectionTitle>

                <Typography
                  variant="body2"
                  fontWeight="medium"
                  sx={{ mb: 0.5 }}
                >
                  Montaje
                </Typography>

                <Info
                  label="Desde"
                  value={`${formatDate(logistica.fechaMontaje)} - ${formatTime(logistica.fechaMontaje)}`}
                />

                <Info
                  label="Hasta"
                  value={`${formatDate(logistica.fechaMontajeHasta)} - ${formatTime(logistica.fechaMontajeHasta)}`}
                />

                <Typography
                  variant="body2"
                  fontWeight="medium"
                  sx={{ mt: 1, mb: 0.5 }}
                >
                  Desmontaje
                </Typography>

                <Info
                  label="Desde"
                  value={`${formatDate(logistica.fechaDesmontaje)} - ${formatTime(logistica.fechaDesmontaje)}`}
                />

                <Info
                  label="Hasta"
                  value={`${formatDate(logistica.fechaDesmontajeHasta)} - ${formatTime(logistica.fechaDesmontajeHasta)}`}
                />
              </>
            )}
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
          onClick={() => navigate(`/exhibition-details/${activity.id}`)}
        >
          Ver detalles
        </Button>
      </Box>
    </Popover>
  );
}
