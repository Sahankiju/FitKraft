import axios from "axios";
import type { MeasurementProfile } from "../../types/measurement";

const API_URL = `${import.meta.env.VITE_API_URL}/api/v1/measurement-profiles`;

export async function measurementLoader(): Promise<MeasurementProfile[]> {
    try {
        const response = await axios.get<MeasurementProfile[]>(API_URL, {
            withCredentials: true,
        });

        return response.data;
    } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
            return [];
        }

        throw new Response("Could not load measurement profiles", {
            status: 500,
        });
    }
}