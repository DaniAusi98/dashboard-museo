import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import { DataGrid } from '@mui/x-data-grid';
import { useAuth } from '../../../auth/AuthContext';
function formatDate(value) {
  if (!value) return '-';

  const fecha = new Date(value);

  if (Number.isNaN(fecha.getTime())) return '-';

  return fecha.toLocaleDateString('es-AR');
}

function formatTime(value) {
  if (!value) return '-';

  const fecha = new Date(value);

  if (Number.isNaN(fecha.getTime())) return '-';

  return fecha.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export default function EducActivitiesDataGrid({
  rows = [],
  title = 'Actividades Educativas',
}) {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const handleRowClick = (params) => {
    navigate(`/education/activity-details/${params.row.id}`);
  };

  const columns = [
    {
      field: 'fecha',
      headerName: 'Fecha',
      width: 120,
      valueGetter: (_, row) => formatDate(row.timeSlot?.inicio),
    },
    {
      field: 'horario',
      headerName: 'Horario',
      width: 150,
      valueGetter: (_, row) => {
        const inicio = row.timeSlot?.inicio;
        const fin = row.timeSlot?.fin;

        return inicio && fin
          ? `${formatTime(inicio)} - ${formatTime(fin)}`
          : '-';
      },
    },
    {
      field: 'titulo',
      headerName: 'Título',
      flex: 1.5,
      minWidth: 180,
      valueGetter: (_, row) => row.titulo || '-',
    },
    {
      field: 'tipoActividadEducativa',
      headerName: 'Tipo',
      flex: 1,
      minWidth: 130,
      valueGetter: (_, row) => row.tipoActividadEducativa ?? '-',
    },
    {
      field: 'institucionVinculada',
      headerName: 'Institución',
      flex: 1.3,
      minWidth: 160,
      valueGetter: (_, row) => row.institucionVinculada || '-',
    },
    {
      field: 'publicoObjetivo',
      headerName: 'Público objetivo',
      flex: 1.2,
      minWidth: 160,
      valueGetter: (_, row) => row.publicoObjetivo || '-',
    },
    {
      field: 'salas',
      headerName: 'Salas utilizadas',
      flex: 1.5,
      minWidth: 200,
      renderCell: (params) => (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
            py: 1,
            width: '100%',
          }}
        >
          {params.row.salas?.length
            ? params.row.salas.map((sala) => (
                <Typography key={sala.id} variant="body2">
                  {sala.nombre}
                </Typography>
              ))
            : '-'}
        </Box>
      ),
    },
    {
      field: 'cantidadPersonas',
      headerName: 'Personas',
      width: 110,
      type: 'number',
      valueGetter: (_, row) => row.cantidadPersonas ?? '-',
    },
    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 90,
      sortable: false,
      filterable: false,
      renderCell: (params) =>
        hasPermission('EducationalActivities.Reschedule') ? (
          <Tooltip title="Reprogramar actividad">
            <IconButton
              color="primary"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/education/activities/${params.row.id}/reprogramar`);
              }}
            >
              <EventRepeatIcon />
            </IconButton>
          </Tooltip>
        ) : null,
    },
  ];

  return (
    <Box sx={{ width: '100%', mt: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mt: 4,
          mb: 2,
        }}
      >
        <Typography variant="h6">{title}</Typography>

        {hasPermission('EducationalActivities.Create') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/education/activityForm')}
          >
            Nueva actividad
          </Button>
        )}
      </Box>

      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={(row) => `${row.id}-${row.timeSlot?.inicio}`}
        onRowClick={handleRowClick}
        sx={{
          '& .MuiDataGrid-row': {
            cursor: 'pointer',
          },
        }}
        disableRowSelectionOnClick
        autoHeight
        hideFooter
        getRowHeight={() => 'auto'}
      />
    </Box>
  );
}
