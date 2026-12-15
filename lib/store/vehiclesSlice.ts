// Slice de vehículos del front: solo listado contra el backend
// (GET /vehicles) para la página /cars. El CRUD vive en el panel.
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  listVehicles as apiListVehicles,
  type ApiVehicle,
} from "@/lib/api/vehicles";
import { toErrorMessage } from "@/lib/api/client";
import type { RequestStatus } from "./customersSlice";

export type VehiclesState = {
  items: ApiVehicle[];
  listStatus: RequestStatus;
  listError: string | null;
};

const initialState: VehiclesState = {
  items: [],
  listStatus: "idle",
  listError: null,
};

export const fetchVehicles = createAsyncThunk<
  ApiVehicle[],
  void,
  { rejectValue: string }
>("vehicles/fetchAll", async (_, { rejectWithValue }) => {
  try {
    return await apiListVehicles();
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const vehiclesSlice = createSlice({
  name: "vehicles",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVehicles.pending, (state) => {
        state.listStatus = "loading";
        state.listError = null;
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.listStatus = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchVehicles.rejected, (state, action) => {
        state.listStatus = "failed";
        state.listError =
          action.payload ?? "No se pudieron cargar los vehículos.";
      });
  },
});

export default vehiclesSlice.reducer;
