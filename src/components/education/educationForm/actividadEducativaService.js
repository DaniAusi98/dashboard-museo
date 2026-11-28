import { authService } from '../../../lib/auth';
import { API_URL } from '../../../services/api';

export async function validarRecurrenciaActividadEducativa({
  inicio,
  fin,
  rrule,
  salasIds,
  actividadEducativaIdExcluir,
}) {
  const params = new URLSearchParams({
    inicio,
    fin,
    rrule,
  });

  (salasIds ?? []).forEach((salaId) => params.append('salasIds', salaId));

  if (actividadEducativaIdExcluir) {
    params.append('actividadEducativaIdExcluir', actividadEducativaIdExcluir);
  }

  const response = await authService.authenticatedFetch(
    `${API_URL}/api/v1/ActividadEducativa/validar-recurrencia?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error('No se pudo validar la recurrencia de la actividad educativa.');
  }

  const respuesta = await response.json();
  const resultado = respuesta?.data ?? respuesta;
  const errores = resultado?.errores ?? resultado?.Errores ?? [];

  return {
    esValida: (resultado?.isValid ?? resultado?.IsValid) === true,
    mensaje:
      errores[0]?.message ??
      errores[0]?.Message ??
      'La recurrencia de la actividad educativa no está disponible.',
  };
}
