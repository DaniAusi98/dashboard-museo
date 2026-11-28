import { API_URL } from '../../services/api';
import { authService } from '../../lib/auth';

export async function getEventsReport(desde, hasta) {
  const params = new URLSearchParams();

  params.append('desde', desde);

  if (hasta) {
    params.append('hasta', hasta);
  }

  const response = await fetch(
    `${API_URL}/api/v1/Eventos/reporteEventos?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error('Error al obtener el reporte de eventos');
  }

  return await response.json();
}

export async function getEventsByRoomReport(desde, hasta) {
  const params = new URLSearchParams();

  params.append('desde', desde);

  if (hasta) {
    params.append('hasta', hasta);
  }

  const response = await fetch(
    `${API_URL}/api/v1/Eventos/reporteEventoPorSala?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error('Error al obtener el reporte de eventos por sala');
  }

  return await response.json();
}

export async function getMuestrasTemporalesReport(desde, hasta) {
  const params = new URLSearchParams();

  params.append('desde', desde);

  if (hasta) {
    params.append('hasta', hasta);
  }

  const response = await fetch(
    `${API_URL}/api/v1/Eventos/muestras-temporales?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error('Error al obtener el reporte de muestras temporales');
  }

  return await response.json();
}
export const getEventsByType = async (desde, hasta) => {
  const response = await authService.authenticatedFetch(
    `${API_URL}/api/v1/Eventos/reporteEventoPorTipo?desde=${desde}&hasta=${hasta}`
  );

  if (!response.ok) {
    throw new Error('Error al obtener el reporte de eventos por tipo');
  }

  return await response.json();
};

export async function validarRecurrenciaEvento({
  inicio,
  fin,
  rrule,
  salasIds,
  eventoIdExcluir,
}) {
  const params = new URLSearchParams({
    inicio,
    fin,
    rrule,
  });

  (salasIds ?? []).forEach((salaId) => params.append('salasIds', salaId));

  if (eventoIdExcluir) {
    params.append('eventoIdExcluir', eventoIdExcluir);
  }

  const response = await authService.authenticatedFetch(
    `${API_URL}/api/v1/Eventos/validar-recurrencia?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error('No se pudo validar la recurrencia.');
  }

  const respuesta = await response.json();
  const resultado = respuesta?.data ?? respuesta;
  const errores = resultado?.errores ?? resultado?.Errores ?? [];

  return {
    esValida: (resultado?.isValid ?? resultado?.IsValid) === true,
    mensaje:
      errores[0]?.message ??
      errores[0]?.Message ??
      'La recurrencia no está disponible.',
  };
}
