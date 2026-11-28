import {
  Box,
  Typography,
  Button,
  Stack,
  IconButton,
  Tooltip,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EventRepeatRoundedIcon from '@mui/icons-material/EventRepeatRounded';

import {
  getVisitStatusRowClassName,
  visitStatusGridSx,
} from './visitStatusGridStyles';

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

function formatDate(value) {
  return new Date(value).toLocaleDateString('es-AR');
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export default function GroupVisitsGuidedGrid({
  rows,
  title = 'Visitas guiadas',
}) {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const columns = [
    {
      field: 'fecha',
      headerName: 'Fecha',
      width: 100,
      valueGetter: (_, row) => formatDate(row.fechaInicio),
    },
    {
      field: 'horario',
      headerName: 'Horario',
      width: 120,
      valueGetter: (_, row) =>
        `${formatTime(row.fechaInicio)} - ${formatTime(row.fechaFin)}`,
    },
    {
      field: 'solicitante',
      headerName: 'Solicitante',
      flex: 1.2,
      minWidth: 160,
      valueGetter: (_, row) =>
        [row.nombreSolicitante, row.apellidoSolicitante]
          .filter(Boolean)
          .join(' ') || '-',
    },
    {
      field: 'institucion',
      headerName: 'Institución',
      flex: 1.5,
      minWidth: 160,
      valueGetter: (_, row) => row.institucion || '-',
    },
    {
      field: 'nivelCurso',
      headerName: 'Nivel',
      flex: 1,
      minWidth: 130,
      valueGetter: (_, row) => row.nivelCurso || '-',
    },
    {
      field: 'anioCurso',
      headerName: 'Curso',
      flex: 1,
      minWidth: 100,
      valueGetter: (_, row) => row.anioCurso || '-',
    },
    {
      field: 'cantidadPersonas',
      headerName: 'Personas',
      width: 100,
      type: 'number',
    },
    {
      field: 'estadoConfirmacion',
      headerName: 'Confirmación',
      flex: 1.2,
      minWidth: 120,
      valueGetter: (_, row) => row.estadoConfirmacion || '-',
    },
    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 90,
      sortable: false,
      filterable: false,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) =>
        hasPermission('GuidedVisits.Reschedule') ? (
          <Tooltip title="Reprogramar visita">
            <IconButton
              color="primary"
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/groupVisits/${params.row.id}/reprogramar`);
              }}
            >
              <EventRepeatRoundedIcon />
            </IconButton>
          </Tooltip>
        ) : null,
    },
  ];

  return (
    <Box sx={{ width: '100%', mt: 3 }}>
      {/* ENCABEZADO */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mt: 4,
          mb: 2,
        }}
      >
        <Typography variant="h6">{title}</Typography>

        {hasPermission('GuidedVisits.Create') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/guidedTourForm')}
          >
            Nueva visita
          </Button>
        )}
      </Box>

      <DataGrid
        rows={rows}
        onRowClick={(params) => navigate(`/groupVisits/${params.row.id}`)}
        columns={columns}
        getRowId={(row) => row.id}
        autoHeight
        hideFooter
        getRowClassName={getVisitStatusRowClassName}
        sx={{
          ...visitStatusGridSx,
          '& .MuiDataGrid-row': {
            cursor: 'pointer',
          },
        }}
      />

      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mt: 2,
        }}
      >
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
          <Box
            sx={{
              width: 14,
              height: 14,
              borderRadius: '3px',
              bgcolor: '#edf7ed',
              border: '1px solid #b7d8b7',
            }}
          />
          <Typography variant="body2">Activa</Typography>
        </Stack>

        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
          <Box
            sx={{
              width: 14,
              height: 14,
              borderRadius: '3px',
              bgcolor: '#fff8e1',
              border: '1px solid #ead38b',
            }}
          />
          <Typography variant="body2">Reprogramada</Typography>
        </Stack>

        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
          <Box
            sx={{
              width: 14,
              height: 14,
              borderRadius: '3px',
              bgcolor: '#fdeeee',
              border: '1px solid #e7baba',
            }}
          />
          <Typography variant="body2">Cancelada</Typography>
        </Stack>
      </Stack>
    </Box>
  );
}
