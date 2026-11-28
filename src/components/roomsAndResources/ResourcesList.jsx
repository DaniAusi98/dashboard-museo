import { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Button,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../services/api';
import { authService } from '../../lib/auth';

const ResourcesList = () => {
  const [recursos, setRecursos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const navigate = useNavigate();

  const cargarRecursos = useCallback(async () => {
    try {
      setLoading(true);

      const { page, pageSize } = paginationModel;

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Recurso/get-all?pageIndex=1&pageSize=10`
      );

      if (!response.ok) {
        throw new Error('Error al obtener los recursos');
      }

      const resultado = await response.json();

      setRecursos(resultado.data?.items || []);
      setTotalRows(resultado.data?.count || 0);
    } catch (error) {
      console.error('Error al cargar recursos:', error);
    } finally {
      setLoading(false);
    }
  }, [paginationModel]);

  useEffect(() => {
    cargarRecursos();
  }, [cargarRecursos]);

  const columnas = [
    {
      field: 'nombreRecurso',
      headerName: 'Nombre',
      flex: 1.5,
      minWidth: 220,
    },
    {
      field: 'tipoRecurso',
      headerName: 'Tipo de recurso',
      flex: 1,
      minWidth: 160,
    },
    {
      field: 'cantidadTotal',
      headerName: 'Cantidad total',
      width: 130,
      align: 'center',
      headerAlign: 'center',
    },
    {
      field: 'estado',
      headerName: 'Estado',
      width: 140,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === 'Disponible'
              ? 'success'
              : params.value === 'NoDisponible'
                ? 'error'
                : 'default'
          }
          size="small"
        />
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%', p: 2 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
          gap: 2,
        }}
      >
        <Typography variant="h5" fontWeight="bold">
          Recursos del museo
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Actualizar recursos">
            <IconButton
              onClick={cargarRecursos}
              disabled={loading}
              color="primary"
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            onClick={() => navigate('/roomsAndResources/create-resource')}
          >
            Crear recurso
          </Button>
        </Box>
      </Box>

      <DataGrid
        rows={recursos}
        columns={columnas}
        getRowId={(row) => row.id}
        loading={loading}
        autoHeight
        rowCount={totalRows}
        pagination
        paginationMode="server"
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[5, 10, 25]}
        disableRowSelectionOnClick
        localeText={{
          noRowsLabel: 'No hay recursos registrados',
          footerRowSelected: (count) =>
            count !== 1
              ? `${count.toLocaleString()} filas seleccionadas`
              : `${count.toLocaleString()} fila seleccionada`,
          MuiTablePagination: {
            labelRowsPerPage: 'Filas por página:',
            labelDisplayedRows: ({ from, to, count }) =>
              `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`,
          },
        }}
      />
    </Box>
  );
};

export default ResourcesList;
