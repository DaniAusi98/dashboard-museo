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

function formatNivelCurso(value) {
  if (!value) return '';

  return value.replace(/^Nivel/, '');
}

export default function GuidedVisitPopover({
  open,
  position,
  activity,
  slot,
  onClose,
}) {
  const [actividadDetalle, setActividadDetalle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!open || !activity?.id) {
      setActividadDetalle(null);
      setError('');
      return;
    }

    const controller = new AbortController();

    async function fetchDetalle() {
      setLoading(true);
      setActividadDetalle(null);
      setError('');

      try {
        const response = await fetch(
          `https://localhost:7204/api/v1/VisitasGuiadas/${activity.id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo obtener el detalle de la visita.');
        }

        const data = await response.json();
        setActividadDetalle(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error al obtener visita guiada:', err);
          setError('No se pudo cargar la información de la visita.');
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

  const nombreSolicitante = [
    actividadDetalle?.nombreSolicitante,
    actividadDetalle?.apellidoSolicitante,
  ]
    .filter(Boolean)
    .join(' ');

  const nivelCurso = formatNivelCurso(actividadDetalle?.nivelCurso);

  const mostrarDiscapacidad = actividadDetalle?.descripcionDiscapacidad?.trim();

  const fechaInicio = slot?.inicio || actividadDetalle?.fechaInicio;
  const fechaFin = slot?.fin || actividadDetalle?.fechaFin;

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
          {activity?.titulo || 'Visita guiada'}
        </Typography>

        <Typography>Tipo: {activity?.tipoActividad || '-'}</Typography>
        <Typography>Estado: {activity?.estado || '-'}</Typography>
        <Typography>Personas: {activity?.cantidadPersonas ?? '-'}</Typography>

        {loading && (
          <Typography color="text.secondary" sx={{ mt: 2 }}>
            Cargando información de la visita...
          </Typography>
        )}

        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}

        {actividadDetalle && (
          <>
            <Divider sx={{ my: 1 }} />

            <SectionTitle>Información de la visita</SectionTitle>

            <Info
              label="Confirmación"
              value={actividadDetalle.estadoConfirmacion}
            />

            <Info label="Fecha" value={formatDate(fechaInicio)} />

            <Info
              label="Horario"
              value={`${formatTime(fechaInicio)} a ${formatTime(fechaFin)}`}
            />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Solicitante</SectionTitle>

            <Info label="Nombre" value={nombreSolicitante} />

            <Info
              label="Email"
              value={actividadDetalle.emailSolicitante?.valor}
            />

            <Info
              label="Teléfono"
              value={actividadDetalle.telefonoSolicitante?.valor}
            />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Institución</SectionTitle>

            <Info label="Institución" value={actividadDetalle.institucion} />

            <Info label="Nivel" value={nivelCurso} />

            <Info
              label="Año"
              value={
                actividadDetalle.anioCurso
                  ? `${actividadDetalle.anioCurso}° grado`
                  : ''
              }
            />

            {mostrarDiscapacidad && (
              <>
                <Divider sx={{ my: 1 }} />

                <SectionTitle>Información adicional</SectionTitle>

                <Info
                  label="Discapacidad"
                  value={actividadDetalle.descripcionDiscapacidad}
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
          onClick={() => navigate(`/groupVisits/${activity.id}`)}
        >
          Ver detalles
        </Button>
      </Box>
    </Popover>
  );
}
