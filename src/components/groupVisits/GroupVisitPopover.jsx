import { Box, Divider, Popover, Typography } from '@mui/material';

function formatDateTime(value) {
  if (!value) return '-';

  return new Date(value).toLocaleString('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export default function GroupVisitPopover({ open, position, visit, onClose }) {
  const solicitante =
    `${visit?.nombreSolicitante || ''} ${visit?.apellidoSolicitante || ''}`.trim();

  return (
    <Popover
      open={open}
      onClose={onClose}
      anchorReference="anchorPosition"
      anchorPosition={position ?? undefined}
    >
      <Box
        sx={{
          p: 2,
          minWidth: { xs: 280, sm: 350 },
          maxWidth: 400,
        }}
      >
        <Typography variant="h6">{visit?.titulo || 'Visita grupal'}</Typography>

        <Typography>Tipo: {visit?.tipoActividad || '-'}</Typography>

        <Typography>Institución: {visit?.institucion || '-'}</Typography>

        <Typography>Personas: {visit?.cantidadPersonas ?? '-'}</Typography>

        <Typography>Estado: {visit?.estado || '-'}</Typography>

        <Typography>
          Confirmación: {visit?.estadoConfirmacion || '-'}
        </Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Solicitante</Typography>

        <Typography>Nombre: {solicitante || '-'}</Typography>

        <Typography>Email: {visit?.emailSolicitante?.valor || '-'}</Typography>

        <Typography>
          Teléfono: {visit?.telefonoSolicitante?.valor || '-'}
        </Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Ubicación</Typography>

        <Typography>Provincia: {visit?.provinciaInstitucion || '-'}</Typography>

        <Typography>Ciudad: {visit?.ciudadInstitucion || '-'}</Typography>

        <Typography>País: {visit?.paisInstitucion || '-'}</Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Horario</Typography>

        <Typography>Inicio: {formatDateTime(visit?.fechaInicio)}</Typography>

        <Typography>Fin: {formatDateTime(visit?.fechaFin)}</Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Diversidad funcional</Typography>

        <Typography>
          {visit?.descripcionDiscapacidad || 'Sin información'}
        </Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Temáticas</Typography>

        {visit?.tematicasDto?.length ? (
          visit.tematicasDto.map((tematica) => (
            <Typography key={tematica.id}>• {tematica.nombre}</Typography>
          ))
        ) : (
          <Typography>-</Typography>
        )}
      </Box>
    </Popover>
  );
}
