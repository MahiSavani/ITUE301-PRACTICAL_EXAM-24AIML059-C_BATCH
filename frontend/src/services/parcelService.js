import api, { getApiErrorMessage } from './api'

function throwApiError(error) {
  const serviceError = new Error(getApiErrorMessage(error))
  serviceError.status = error.response?.status
  throw serviceError
}

export async function createBooking(bookingDetails) {
  try {
    const response = await api.post('/parcels', bookingDetails)
    return response.data
  } catch (error) {
    throwApiError(error)
  }
}

export async function getShipments() {
  try {
    const response = await api.get('/parcels/my')
    return response.data.parcels
  } catch (error) {
    throwApiError(error)
  }
}

export async function getAllParcels(filters = {}) {
  try {
    const response = await api.get('/parcels', { params: filters })
    return response.data
  } catch (error) {
    throwApiError(error)
  }
}

export async function updateParcelStatus(parcelId, update) {
  try {
    const response = await api.patch(
      `/parcels/${encodeURIComponent(parcelId)}/status`,
      update,
    )
    return response.data
  } catch (error) {
    throwApiError(error)
  }
}

export async function trackParcel(trackingId) {
  try {
    const response = await api.get(
      `/parcels/track/${encodeURIComponent(trackingId)}`,
    )
    return response.data.parcel
  } catch (error) {
    throwApiError(error)
  }
}
