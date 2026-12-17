import { useEffect, useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { DataGrid } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';

import { authService } from '../../lib/auth';
import { API_URL } from '../../services/api';
import { useAuth } from '../../auth/AuthContext';

export default function PersonalMuseoGrid() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarPersonal = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/PersonalMuseo/get-all?pageIndex=1&pageSize=10`,
          { method: 'GET' }
        );

        const resultado = await response.json();

        if (!response.ok || !resultado.success) {
          throw new Error(resultado.message || 'Error al obtener el personal.');
        }

        setRows(resultado.data.items || []);
      } catch (err) {
        setError(err.message || 'Error al cargar el personal.');
      } finally {
        setLoading(false);
      }
    };

    cargarPersonal();
  }, []);

  const columns = [
    {
      field: 'nombre',
      headerName: 'Nombre',
      flex: 1,
      minWidth: 130,
    },
    {
      field: 'apellido',
      headerName: 'Apellido',
      flex: 1,
      minWidth: 130,
    },
    {
      field: 'roles',
      headerName: 'Rol',
      flex: 1.2,
      minWidth: 160,
      valueGetter: (_, row) => row.roles?.join(', ') || '-',
    },
    {
      field: 'email',
      headerName: 'Correo electrónico',
      flex: 1.5,
      minWidth: 200,
    },
    {
      field: 'telefono',
      headerName: 'Teléfono',
      width: 140,
    },
  ];

  const handleRowClick = (params) => {
    navigate(`/personal-museo/${params.id}`);
  };

  return (
    <Box sx={{ width: '100%', mt: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 2,
        }}
      >
        <Typography component="h1" variant="h4">
          Personal del museo
        </Typography>
        {hasPermission('Users.Create') && (
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => navigate('/registrarUsuario')}
          >
            Registrar usuario
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        getRowId={(row) => row.id}
        onRowClick={handleRowClick}
        disableRowSelectionOnClick
        autoHeight
        hideFooter
        sx={{
          border: 0,
          '& .MuiDataGrid-row': {
            cursor: 'pointer',
          },
        }}
      />
    </Box>
  );
}
