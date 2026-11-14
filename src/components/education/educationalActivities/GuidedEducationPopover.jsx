import { Box, Divider, Popover, Typography } from '@mui/material';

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
  if (!value) return '-';

  return value.replace(/^Nivel/, '');
}

export default function GuidedEducationPopover({
  open,
  position,
  visit,
  onClose,
}) {
  const nombreSolicitante = [
    visit?.nombreSolicitante,
    visit?.apellidoSolicitante,
  ]
    .filter(Boolean)
    .join(' ');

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
        <Typography variant="h6">{visit?.titulo || 'Visita guiada'}</Typography>

        <Info label="Tipo" value={visit?.tipoActividad} />
        <Info label="Estado" value={visit?.estado} />
        <Info label="Personas" value={visit?.cantidadPersonas} />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Solicitante</SectionTitle>

        <Info label="Nombre" value={nombreSolicitante} />
        <Info label="Email" value={visit?.emailSolicitante?.valor} />
        <Info label="Teléfono" value={visit?.telefonoSolicitante?.valor} />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Institución</SectionTitle>

        <Info label="Institución" value={visit?.institucion} />
        <Info label="Email" value={visit?.emailInstitucion} />
        <Info label="Teléfono" value={visit?.telefonoInstitucion} />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Ubicación</SectionTitle>

        <Info label="País" value={visit?.paisInstitucion} />
        <Info label="Provincia" value={visit?.provinciaInstitucion} />
        <Info label="Ciudad" value={visit?.ciudadInstitucion} />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Información del curso</SectionTitle>

        <Info label="Nivel" value={formatNivelCurso(visit?.nivelCurso)} />
        <Info label="Año" value={visit?.anioCurso} />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Horario</SectionTitle>

        <Info label="Fecha" value={formatDate(visit?.fechaInicio)} />

        <Info
          label="Horario"
          value={`${formatTime(visit?.fechaInicio)} a ${formatTime(visit?.fechaFin)}`}
        />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Temáticas</SectionTitle>

        {visit?.tematicasDto?.length > 0 ? (
          visit.tematicasDto.map((tematica) => (
            <Box key={tematica.id} sx={{ mb: 1 }}>
              <Typography variant="body2">• {tematica.nombre}</Typography>

              {tematica.descripcion && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ ml: 2 }}
                >
                  {tematica.descripcion}
                </Typography>
              )}
            </Box>
          ))
        ) : (
          <Typography variant="body2" color="text.secondary">
            Sin temáticas asignadas
          </Typography>
        )}

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Estado de la visita</SectionTitle>

        <Info label="Confirmación" value={visit?.estadoConfirmacion} />
        <Info label="Estado" value={visit?.estado} />

        <Divider sx={{ my: 1 }} />

        <SectionTitle>Información adicional</SectionTitle>

        <Info label="Motivo de visita" value={visit?.motivoVisita} />
        <Info label="Discapacidad" value={visit?.descripcionDiscapacidad} />
        <Info label="Observaciones" value={visit?.observaciones} />
      </Box>
    </Popover>
  );
}
