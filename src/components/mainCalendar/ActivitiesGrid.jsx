import { Box, Typography, Stack } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

function getActivityDetailsPath(activity) {
  if (!activity?.id) return null;

  switch (activity.tipoActividad) {
    case 'VisitaGrupalGuiada':
      return `/groupVisits/${activity.id}`;

    case 'VisitaGrupalAutoguiada':
      return `/selfGuidedVisits/${activity.id}`;

    case 'EventoActividadExterna':
      return `/event-details/${activity.id}`;

    case 'MuestraExposicionTemporal':
      return `/exhibition-details/${activity.id}`;

    case 'ActividadEducativa':
      return `/education/activity-details/${activity.id}`;

    default:
      return null;
  }
}

function getActivityTypeLabel(type) {
  const labels = {
    VisitaGrupalGuiada: 'Visita guiada',
    VisitaGrupalAutoguiada: 'Visita autoguiada',
    EventoActividadExterna: 'Evento externo',
    ActividadEducativa: 'Actividad educativa',
    MuestraExposicionTemporal: 'Muestra temporal',
    EventoEspecial: 'Evento especial',
  };

  return labels[type] || type || '-';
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
    hour12: false,
  });
}

function getStatusClassName(estado) {
  switch (estado) {
    case 'Activa':
      return 'estado-activa';
    case 'Reprogramada':
      return 'estado-reprogramada';
    case 'Cancelada':
      return 'estado-cancelada';
    default:
      return '';
  }
}

function StatusLegendItem({ color, label }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <Box
        sx={{
          width: 12,
          height: 12,
          borderRadius: '3px',
          bgcolor: color,
        }}
      />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  );
}

export default function ActivityTodayGrid({ rows, loading }) {
  const navigate = useNavigate();

  const columns = useMemo(
    () => [
      {
        field: 'fecha',
        headerName: 'Fecha',
        width: 120,
        valueGetter: (_, row) => formatDate(row.start),
      },
      {
        field: 'horario',
        headerName: 'Horario',
        width: 140,
        valueGetter: (_, row) =>
          `${formatTime(row.start)} - ${formatTime(row.end)}`,
      },
      {
        field: 'actividad',
        headerName: 'Actividad',
        minWidth: 170,
        flex: 1,
        valueGetter: (_, row) =>
          getActivityTypeLabel(row.actividad?.tipoActividad),
      },
      {
        field: 'cantidadPersonas',
        headerName: 'Personas',
        width: 110,
        type: 'number',
        valueGetter: (_, row) => row.actividad?.cantidadPersonas ?? '-',
      },
      {
        field: 'salas',
        headerName: 'Salas',
        minWidth: 220,
        flex: 1.5,
        valueGetter: (_, row) => {
          const salas = row.actividad?.salas;

          if (!salas?.length) return '-';

          return salas.map((sala) => sala.nombre).join(', ');
        },
      },
    ],
    []
  );

  const handleRowClick = (params) => {
    const path = getActivityDetailsPath(params.row.actividad);

    if (path) {
      navigate(path);
    }
  };

  return (
    <Box sx={{ width: '100%', mt: 3 }}>
      <DataGrid
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        getRowClassName={(params) =>
          getStatusClassName(params.row.actividad?.estado)
        }
        onRowClick={handleRowClick}
        disableRowSelectionOnClick
        loading={loading}
        hideFooter
        sx={{
          '& .MuiDataGrid-row': {
            cursor: 'pointer',
          },
          '& .MuiDataGrid-row.estado-activa': {
            backgroundColor: '#e8f5e9',
          },
          '& .MuiDataGrid-row.estado-activa:hover': {
            backgroundColor: '#c8e6c9',
          },
          '& .MuiDataGrid-row.estado-reprogramada': {
            backgroundColor: '#fff8e1',
          },
          '& .MuiDataGrid-row.estado-reprogramada:hover': {
            backgroundColor: '#ffecb3',
          },
          '& .MuiDataGrid-row.estado-cancelada': {
            backgroundColor: '#ffebee',
          },
          '& .MuiDataGrid-row.estado-cancelada:hover': {
            backgroundColor: '#ffcdd2',
          },
          '& .MuiDataGrid-cell': {
            lineHeight: 1.4,
            py: 1.5,
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 600,
          },
        }}
      />

      <Stack
        direction="row"
        spacing={3}
        sx={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          mt: 2,
          flexWrap: 'wrap',
          rowGap: 1,
        }}
      >
        <StatusLegendItem color="#a5d6a7" label="Activa" />
        <StatusLegendItem color="#ffe082" label="Reprogramada" />
        <StatusLegendItem color="#ef9a9a" label="Cancelada" />
      </Stack>
    </Box>
  );
}
