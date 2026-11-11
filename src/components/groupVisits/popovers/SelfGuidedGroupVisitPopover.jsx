import { Box, Button, Divider, Popover, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
function formatDateTime(value) {
  if (!value) return '-';

  return new Date(value).toLocaleString('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export default function SelfGuidedGroupVisitPopover({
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
        <Typography variant="h6">Visita autoguiada</Typography>

        <Typography>Personas: {visit?.cantidadPersonas ?? '-'}</Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Institución</Typography>
        <Typography>{visit?.institucion || '-'}</Typography>

        <Typography>Email: {visit?.emailInstitucion || '-'}</Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Solicitante</Typography>
        <Typography>Nombre: {solicitante || '-'}</Typography>
        <Typography>Email: {visit?.emailSolicitante?.valor || '-'}</Typography>
        <Typography>
          Teléfono: {visit?.telefonoSolicitante?.valor || '-'}
        </Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Horario</Typography>
        <Typography>Inicio: {formatDateTime(visit?.fechaInicio)}</Typography>
        <Typography>Fin: {formatDateTime(visit?.fechaFin)}</Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Información adicional</Typography>
        <Typography>
          Diversidad funcional: {visit?.descripcionDiscapacidad || '-'}
        </Typography>

        <Divider sx={{ my: 1 }} />

        <Typography fontWeight="bold">Estado</Typography>
        <Typography>{visit?.estado || '-'}</Typography>
        <Typography>
          Confirmación: {visit?.estadoConfirmacion || '-'}
        </Typography>

        <Button
          fullWidth
          sx={{ mt: 2 }}
          onClick={() => {
            onClose();
            navigate(`/selfGuidedVisits/${visit.id}`);
          }}
        >
          Ver detalles
        </Button>
      </Box>
    </Popover>
  );
}
