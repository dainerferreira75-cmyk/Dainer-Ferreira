export interface PortalUser {
  id: number;
  nombre: string;
  correo: string;
  creadoEn: string;
}

export interface LoginRecord {
  id: number;
  fechaHora: string;
}

export interface PortalSessionData {
  user: PortalUser;
  ultimoAcceso: string | null;
  totalAccesos: number;
  historialAccesos: LoginRecord[];
}

export interface HealthResponse {
  ok: boolean;
  databaseConnected: boolean;
  message?: string;
}

export interface StudentSubmissionDraft {
  nombreCompleto: string;
  enlaceVercel: string;
  enlaceGithub: string;
  observaciones: string;
}
