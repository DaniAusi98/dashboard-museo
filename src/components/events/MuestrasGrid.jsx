import { useNavigate } from 'react-router-dom';
import { Box, Button, Stack, IconButton } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import { useAuth } from '../../auth/AuthContext';

// Formatear fecha y hora.
function formatDateTime(value) {
  if (!value) return '-';

  const fecha = new Date(value);

  if (Number.isNaN(fecha.getTime())) return '-';

  return fecha.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export default function MuestrasGrid({ rows = [], loading }) {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const filas = rows.map((muestra) => ({
    id: muestra.muestraId,
    desde: formatDateTime(muestra.horario?.inicio),
    hasta: formatDateTime(muestra.horario?.fin),
    titulo: muestra.tituloPropuesta || 'Sin título',
    responsable: muestra.nombreApellidoResponsable || '-',
    institucion: muestra.institucion || '-',
    salas:
      muestra.salaDtos?.length > 0
        ? muestra.salaDtos.map((sala) => sala.nombre).join(', ')
        : 'Sin salas',
  }));

  const columns = [
    {
      field: 'desde',
      headerName: 'Desde',
      width: 180,
    },
    {
      field: 'hasta',
      headerName: 'Hasta',
      width: 180,
    },
    {
      field: 'titulo',
      headerName: 'Título',
      flex: 1.5,
      minWidth: 220,
    },
    {
      field: 'responsable',
      headerName: 'Responsable',
      flex: 1.2,
      minWidth: 190,
    },
    {
      field: 'institucion',
      headerName: 'Institución',
      flex: 1,
      minWidth: 160,
    },
    {
      field: 'salas',
      headerName: 'Salas',
      flex: 1.2,
      minWidth: 180,
    },
    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (params) =>
        hasPermission('TemporaryExhibitions.Reschedule') ? (
          <IconButton
            size="small"
            color="primary"
            onClick={(event) => {
              event.stopPropagation();
              navigate(`/exhibition-details/${params.row.id}/reprogramar`);
            }}
            title="Reprogramar muestra"
          >
            <EventRepeatIcon />
          </IconButton>
        ) : null,
    },
  ];

  const handleRowClick = (params) => {
    navigate(`/exhibition-details/${params.row.id}`);
  };

  return (
    <Stack spacing={2} sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        {hasPermission('TemporaryExhibitions.Create') && (
          <Button
            variant="contained"
            onClick={() => navigate('/exhibitions/new')}
          >
            Crear muestra
          </Button>
        )}
      </Box>

      <Box sx={{ width: '100%' }}>
        <DataGrid
          rows={filas}
          columns={columns}
          loading={loading}
          onRowClick={handleRowClick}
          disableRowSelectionOnClick
          autoHeight
          hideFooter
          sx={{
            border: 0,
            '& .MuiDataGrid-row': {
              cursor: 'pointer',
            },
            '& .MuiDataGrid-cell': {
              display: 'flex',
              alignItems: 'center',
            },
          }}
        />
      </Box>
    </Stack>
  );
}
