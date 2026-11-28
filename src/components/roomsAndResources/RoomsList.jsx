import { useEffect, useState, useCallback } from 'react';
import { Box, Typography, Chip, Button } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../services/api';
import { authService } from '../../lib/auth';

const RoomsList = () => {
  const [salas, setSalas] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const cargarSalas = useCallback(async () => {
    try {
      setLoading(true);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Sala/get-all`
      );

      if (!response.ok) {
        throw new Error('Error al obtener las salas');
      }

      const resultado = await response.json();

      setSalas(resultado.data?.items || []);
    } catch (error) {
      console.error('Error al cargar salas:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarSalas();
  }, [cargarSalas]);

  const columnas = [
    {
      field: 'nombre',
      headerName: 'Nombre',
      flex: 1.5,
      minWidth: 200,
    },
    {
      field: 'tipoSala',
      headerName: 'Tipo de sala',
      flex: 1.3,
      minWidth: 180,
    },
    {
      field: 'ubicacion',
      headerName: 'Ubicación',
      flex: 1,
      minWidth: 140,
    },
    {
      field: 'capacidad',
      headerName: 'Capacidad',
      width: 110,
      align: 'center',
      headerAlign: 'center',
    },
    {
      field: 'estado',
      headerName: 'Estado',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={params.value === 'Activa' ? 'success' : 'default'}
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
          Salas del museo
        </Typography>

        <Button
          variant="contained"
          onClick={() => navigate('/roomsAndResources/create-room')}
        >
          Crear sala
        </Button>
      </Box>

      <DataGrid
        rows={salas}
        columns={columnas}
        getRowId={(row) => row.id}
        loading={loading}
        autoHeight
        pageSizeOptions={[5, 10, 25]}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 10,
              page: 0,
            },
          },
        }}
        disableRowSelectionOnClick
        localeText={{
          noRowsLabel: 'No hay salas registradas',
        }}
      />
    </Box>
  );
};

export default RoomsList;
