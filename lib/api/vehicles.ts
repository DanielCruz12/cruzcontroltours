// Endpoints de vehículos (tabla `vehicles`): el front solo lista
// (GET /vehicles) para la página /cars. El CRUD completo vive en el panel.
//
// Nota: `price` es numeric(10,2) en Postgres, así que llega como string.

import { apiFetch } from "./client";

export type ApiVehicle = {
  id: string;
  title: string;
  description: string | null;
  alias: string;
  price: string;
  images: string[];
  videos: string[];
  createdAt: string;
  updatedAt: string;
};

export function listVehicles(): Promise<ApiVehicle[]> {
  return apiFetch<ApiVehicle[]>("/vehicles");
}

export function getVehicle(id: string): Promise<ApiVehicle> {
  return apiFetch<ApiVehicle>(`/vehicles/${id}`);
}
