import { Box, Typography } from '@mui/material';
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

export default function ActivitiesReportGrid({ rows, loading }) {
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
        width: 120,
        valueGetter: (_, row) =>
          `${formatTime(row.start)} - ${formatTime(row.end)}`,
      },
      {
        field: 'titulo',
        headerName: 'Título',
        minWidth: 180,
        flex: 1,
        valueGetter: (_, row) => row.actividad?.titulo || '-',
      },
      {
        field: 'actividad',
        headerName: 'Actividad',
        minWidth: 140,
        flex: 1,
        valueGetter: (_, row) =>
          getActivityTypeLabel(row.actividad?.tipoActividad),
      },
      {
        field: 'cantidadPersonas',
        headerName: 'Personas',
        width: 100,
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
        onRowClick={handleRowClick}
        disableRowSelectionOnClick
        loading={loading}
        hideFooter
        sx={{
          '& .MuiDataGrid-row': {
            cursor: 'pointer',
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
    </Box>
  );
}
