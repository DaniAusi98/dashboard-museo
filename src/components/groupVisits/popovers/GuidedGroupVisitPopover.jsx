import { Box, Button, Divider, Popover, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
function formatDateTime(value) {
  if (!value) return '-';

  return new Date(value).toLocaleString('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export default function GuidedGroupVisitPopover({
  open,
  position,
  visit,
  onClose,
}) {
  const solicitante =
    `${visit?.nombreSolicitante || ''} ${visit?.apellidoSolicitante || ''}`.trim();
  const navigate = useNavigate();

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
        <Typography variant="h6">Visita guiada</Typography>

        <Typography>Nivel: {visit?.nivelCurso || '-'}</Typography>
        <Typography>Año: {visit?.anioCurso || '-'}</Typography>
        <Typography fontWeight="bold">
          Estado: {visit?.estado || '-'}
        </Typography>
        <Typography></Typography>
        <Typography>
          Confirmación: {visit?.estadoConfirmacion || '-'}
        </Typography>
        <Typography>Personas: {visit?.cantidadPersonas ?? '-'}</Typography>
        <Divider sx={{ my: 1 }} />
        <Typography fontWeight="bold">Solicitante</Typography>
        <Typography>Nombre: {solicitante || '-'}</Typography>
        <Typography>Email: {visit?.emailSolicitante?.valor || '-'}</Typography>
        <Typography>
          Teléfono: {visit?.telefonoSolicitante?.valor || '-'}
        </Typography>
        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Institución</Typography>

        <Typography>{visit?.institucion || '-'}</Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Horario</Typography>

        <Typography>Inicio: {formatDateTime(visit?.fechaInicio)}</Typography>
        <Typography>Fin: {formatDateTime(visit?.fechaFin)}</Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Temáticas</Typography>

        {visit?.tematicasDto?.length ? (
          visit.tematicasDto.map((tematica) => (
            <Typography key={tematica.id}>• {tematica.nombre}</Typography>
          ))
        ) : (
          <Typography>-</Typography>
        )}

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Diversidad funcional</Typography>
        <Typography>{visit?.descripcionDiscapacidad || '-'}</Typography>
        <Button
          fullWidth
          sx={{ mt: 2 }}
          onClick={() => {
            onClose();
            navigate(`/groupVisits/${visit.id}`);
          }}
        >
          Ver detalles
        </Button>
      </Box>
    </Popover>
  );
}
