import { Box, Divider, Popover, Typography, Button } from '@mui/material';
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
  actividad,
  onClose,
}) {
  const navigate = useNavigate();

  const proyecto = actividad?.proyectoVinculado;
  const fechaInicio = actividad?.timeSlot?.inicio;
  const fechaFin = actividad?.timeSlot?.fin;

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
          {actividad?.titulo || 'Actividad educativa'}
        </Typography>

        <Info label="Tipo" value={actividad?.tipoActividadEducativa} />
        <Info label="Estado" value={actividad?.estado} />
        <Info label="Personas" value={actividad?.cantidadPersonas} />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Información de la actividad</SectionTitle>

        <Info label="Título" value={actividad?.titulo} />
        <Info
          label="Tipo de actividad"
          value={actividad?.tipoActividadEducativa}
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
            <Info
              label="Fecha de inicio"
              value={formatDate(proyecto.fechaInicio)}
            />
            <Info
              label="Fecha de finalización"
              value={formatDate(proyecto.fechaFin)}
            />

            {proyecto.equipoTrabajoResponsable?.length > 0 && (
              <>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  sx={{ mt: 1, mb: 0.5 }}
                >
                  Equipo responsable
                </Typography>

                {proyecto.equipoTrabajoResponsable.map((responsable, index) => (
                  <Box
                    key={`${responsable.proyectoId}-${index}`}
                    sx={{ mb: 0.5 }}
                  >
                    <Typography variant="body2">
                      • {responsable.nombreCompleto}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ ml: 2 }}
                    >
                      {responsable.institucionPerteneciente}
                    </Typography>
                  </Box>
                ))}
              </>
            )}
          </>
        )}

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Institución</SectionTitle>

        <Info
          label="Institución vinculada"
          value={actividad?.institucionVinculada}
        />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Público objetivo</SectionTitle>

        <Info label="Público" value={actividad?.publicoObjetivo} />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Salas</SectionTitle>

        {actividad?.salas?.length > 0 ? (
          actividad.salas.map((sala) => (
            <Box key={sala.salaId} sx={{ mb: 0.5 }}>
              <Typography variant="body2">• {sala.nombreSala}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                {sala.tipoSala} - {sala.ubicacion}
              </Typography>
            </Box>
          ))
        ) : (
          <Typography color="text.secondary" variant="body2">
            Sin salas asignadas
          </Typography>
        )}

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Recursos</SectionTitle>

        {actividad?.recursos?.length > 0 ? (
          actividad.recursos.map((recurso) => (
            <Box key={recurso.recursoId} sx={{ mb: 0.5 }}>
              <Typography variant="body2">
                • {recurso.recurso?.nombreRecurso || 'Recurso'}
                {` (${recurso.cantidadAsignada})`}
              </Typography>
            </Box>
          ))
        ) : (
          <Typography color="text.secondary" variant="body2">
            Sin recursos asignados
          </Typography>
        )}

        <Button
          fullWidth
          sx={{ mt: 2 }}
          onClick={() =>
            navigate(`/education/activity-details/${actividad.id}`)
          }
        >
          Ver detalles
        </Button>
      </Box>
    </Popover>
  );
}
