import { Box } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('es-AR') : '-';
}

function formatTime(value) {
  return value
    ? new Date(value).toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '-';
}

const columns = [
  {
    field: 'salas',
    headerName: 'Sala',
    flex: 1.2,
    minWidth: 220,
    renderCell: (params) => (
      <Box sx={{ py: 1 }}>
        {params.value?.map((sala, index) => (
          <div key={index}>{sala}</div>
        ))}
      </Box>
    ),
  },
  {
    field: 'fecha',
    headerName: 'Fecha',
    width: 120,
  },
  {
    field: 'horario',
    headerName: 'Horario',
    width: 150,
  },
  {
    field: 'tipoEvento',
    headerName: 'Tipo',
    width: 140,
  },
  {
    field: 'titulo',
    headerName: 'Título',
    flex: 1.5,
    minWidth: 220,
  },
  {
    field: 'cantidadPersonas',
    headerName: 'Personas',
    width: 110,
    type: 'number',
  },
];

export default function EventsByRoomGrid({ rows, loading }) {
  const navigate = useNavigate();

  // Comprobar qué datos recibe el componente.
  console.log('ROWS RECIBIDAS:', rows);

  const filas = rows.map((evento) => {
    const inicio = evento.horario?.inicio;
    const fin = evento.horario?.fin;

    return {
      id: evento.id,
      fecha: formatDate(inicio),
      horario: inicio ? `${formatTime(inicio)} - ${formatTime(fin)} hs` : '-',
      tipoEvento: evento.tipoEvento || '-',
      titulo: evento.titulo || 'Sin título',
      salas:
        evento.salaDtos?.length > 0
          ? evento.salaDtos.map((sala) => sala.nombre)
          : ['Sin salas'],
      cantidadPersonas: evento.cantidadPersonas ?? '-',
    };
  });

  const handleRowClick = (params) => {
    console.log('ID enviado al detalle:', params.id);
    console.log('Fila completa:', params.row);

    navigate(`/event-details/${params.id}`);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <DataGrid
        rows={filas}
        columns={columns}
        loading={loading}
        disableRowSelectionOnClick
        autoHeight
        hideFooter
        getRowHeight={() => 'auto'}
        onRowClick={handleRowClick}
        sx={{
          '& .MuiDataGrid-row': {
            cursor: 'pointer',
          },
        }}
      />
    </Box>
  );
}
