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

export default function EducationalActivityPopover({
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
          `https://localhost:7204/api/v1/ActividadEducativa/${activity.id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            'No se pudo obtener el detalle de la actividad educativa.'
          );
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            'No se pudo obtener el detalle de la actividad educativa.'
          );
        }

        setActividadDetalle(result.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error al obtener actividad educativa:', err);
          setError(
            'No se pudo cargar la información de la actividad educativa.'
          );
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

  const fechaInicio = slot?.inicio || actividadDetalle?.timeSlot?.inicio;
  const fechaFin = slot?.fin || actividadDetalle?.timeSlot?.fin;

  const proyecto = actividadDetalle?.proyectoVinculado;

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
          {activity?.titulo || 'Actividad educativa'}
        </Typography>

        <Typography>Tipo: {activity?.tipoActividad || '-'}</Typography>
        <Typography>Estado: {activity?.estado || '-'}</Typography>
        <Typography>Personas: {activity?.cantidadPersonas ?? '-'}</Typography>

        {loading && (
          <Typography color="text.secondary" sx={{ mt: 2 }}>
            Cargando información de la actividad...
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

            <SectionTitle>Información de la actividad</SectionTitle>

            <Info label="Título" value={actividadDetalle.titulo} />

            <Info
              label="Tipo de actividad"
              value={actividadDetalle.tipoActividadEducativa}
            />

            <Info label="Fecha" value={formatDate(fechaInicio)} />

            <Info
              label="Horario"
              value={`${formatTime(fechaInicio)} a ${formatTime(fechaFin)}`}
            />

            {proyecto && (
              <>
                <Divider sx={{ my: 1 }} />

                <SectionTitle>Proyecto vinculado</SectionTitle>

                <Info label="Nombre" value={proyecto.nombre} />

                <Info label="Público" value={proyecto.publico} />
              </>
            )}

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Institución</SectionTitle>

            <Info
              label="Institución vinculada"
              value={actividadDetalle.institucionVinculada}
            />

            <Divider sx={{ my: 1 }} />

            <SectionTitle>Público objetivo</SectionTitle>

            <Info label="Público" value={actividadDetalle.publicoObjetivo} />
          </>
        )}

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Salas</SectionTitle>

        {activity?.salas?.length > 0 ? (
          activity.salas.map((sala) => (
            <Typography key={sala.salaId} variant="body2">
              • {sala.nombreSala}
            </Typography>
          ))
        ) : (
          <Typography color="text.secondary" variant="body2">
            Sin salas asignadas
          </Typography>
        )}

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Recursos</SectionTitle>

        {actividadDetalle?.recursos?.length > 0 ? (
          actividadDetalle.recursos.map((recurso) => (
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
          onClick={() => navigate(`/education/activity-details/${activity.id}`)}
        >
          Ver detalles
        </Button>
      </Box>
    </Popover>
  );
}
