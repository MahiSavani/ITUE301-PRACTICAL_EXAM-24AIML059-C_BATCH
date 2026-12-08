import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import StatCard from '../components/StatCard'
import { useAuth } from '../context/useAuth'
import {
  getAllParcels,
  updateParcelStatus,
} from '../services/parcelService'

const parcelStatuses = [
  'Booked',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
]
const pageSize = 10

function formatBookingDate(date) {
  const parsedDate = new Date(date)
  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
}

function statusClass(status) {
  return status.toLowerCase().replaceAll(' ', '-')
}

function OperationsDashboardPage() {
  const { customer } = useAuth()
  const isAdmin = customer?.role === 'admin'
  const [parcels, setParcels] = useState([])
  const [summary, setSummary] = useState({ total: 0, statusCounts: {} })
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 0,
    total: 0,
  })
  const [statusFilter, setStatusFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedStatuses, setSelectedStatuses] = useState({})
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    let active = true

    getAllParcels({
      page,
      limit: pageSize,
      status: statusFilter,
      search,
    })
      .then((result) => {
        if (!active) return
        setParcels(result.parcels)
        setPagination(result.pagination)
        setSummary(result.summary)
        setSelectedStatuses({})
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, refreshKey, search, statusFilter])

  const handleSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
    setLoading(true)
    setError('')
    setNotice(null)
    setRefreshKey((current) => current + 1)
  }

  const handleStatusFilter = (event) => {
    setStatusFilter(event.target.value)
    setPage(1)
    setLoading(true)
    setError('')
    setNotice(null)
  }

  const retryLoading = () => {
    setLoading(true)
    setError('')
    setRefreshKey((current) => current + 1)
  }

  const handleStatusUpdate = async (parcel) => {
    const status = selectedStatuses[parcel._id] || parcel.status
    if (status === parcel.status) return

    setUpdatingId(parcel._id)
    setNotice(null)

    try {
      const result = await updateParcelStatus(parcel._id, { status })
      const updatedParcel = result.parcel
      setParcels((current) =>
        current.map((item) =>
          item._id === parcel._id
            ? {
                ...item,
                status: updatedParcel.status,
                trackingHistory: updatedParcel.trackingHistory,
              }
            : item,
        ),
      )
      setSummary((current) => {
        const statusCounts = { ...current.statusCounts }
        statusCounts[parcel.status] = Math.max(
          0,
          (statusCounts[parcel.status] || 0) - 1,
        )
        statusCounts[updatedParcel.status] =
          (statusCounts[updatedParcel.status] || 0) + 1
        return { ...current, statusCounts }
      })
      setSelectedStatuses((current) => ({
        ...current,
        [parcel._id]: updatedParcel.status,
      }))
      setNotice({
        tone: 'success',
        message: `${updatedParcel.trackingId} updated to ${updatedParcel.status}.`,
      })
    } catch (requestError) {
      setNotice({ tone: 'error', message: requestError.message })
    } finally {
      setUpdatingId('')
    }
  }

  const delivered = summary.statusCounts?.Delivered || 0
  const cancelled = summary.statusCounts?.Cancelled || 0
  const inProgress = Math.max(0, summary.total - delivered - cancelled)

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <span className="eyebrow">{isAdmin ? 'Administrator' : 'Agent'} workspace</span>
          <h1>Parcel operations</h1>
          <p>Review live bookings and record delivery status updates.</p>
        </div>
        <Link className="button button-outline" to="/track">
          <Icon name="pin" size={17} />
          Public tracking
        </Link>
      </section>

      <section aria-label="Parcel operations summary" className="stats-grid">
        <StatCard
          accent="blue"
          icon="package"
          label="Total parcels"
          note="All bookings"
          value={loading ? '…' : error ? '—' : summary.total}
        />
        <StatCard
          accent="amber"
          icon="clock"
          label="In progress"
          note="Not delivered or cancelled"
          value={loading ? '…' : error ? '—' : inProgress}
        />
        <StatCard
          accent="green"
          icon="check"
          label="Delivered"
          note="Completed bookings"
          value={loading ? '…' : error ? '—' : delivered}
        />
      </section>

      {error && (
        <Notice title="Could not load parcel operations" tone="error">
          <p>{error}</p>
          <button
            className="button button-outline retry-button"
            onClick={retryLoading}
            type="button"
          >
            Try again
          </button>
        </Notice>
      )}
      {notice && (
        <Notice title={notice.tone === 'success' ? 'Status updated' : 'Update failed'} tone={notice.tone}>
          {notice.message}
        </Notice>
      )}

      <section aria-label="Manage parcel bookings" className="panel operations-panel">
        <div className="operations-heading">
          <div>
            <span className="eyebrow">Live bookings</span>
            <h2>Manage parcels</h2>
          </div>
          <span className="operations-total">
            {pagination.total} {pagination.total === 1 ? 'parcel' : 'parcels'}
          </span>
        </div>
        <div className="operations-toolbar">
          <form className="operations-search" onSubmit={handleSearch}>
            <label className="sr-only" htmlFor="parcel-search">
              Search parcels
            </label>
            <Icon name="search" size={18} />
            <input
              id="parcel-search"
              maxLength={100}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search tracking ID, receiver or destination"
              value={searchInput}
            />
            <button className="button button-primary button-small" type="submit">
              Search
            </button>
          </form>
          <label className="operations-status-filter">
            <span className="sr-only">Filter by status</span>
            <select onChange={handleStatusFilter} value={statusFilter}>
              <option value="">All statuses</option>
              {parcelStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="table-scroll">
          <table className="shipments-table operations-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Receiver</th>
                <th>Destination</th>
                <th>Date booked</th>
                <th>Status</th>
                <th>Update status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="operations-table-message" colSpan="6">
                    Loading bookings…
                  </td>
                </tr>
              ) : error ? null : parcels.length ? (
                parcels.map((parcel) => (
                  <tr key={parcel._id}>
                    <td>
                      <Link
                        className="operations-tracking-link"
                        to={`/track?trackingId=${encodeURIComponent(parcel.trackingId)}`}
                      >
                        {parcel.trackingId}
                      </Link>
                    </td>
                    <td>
                      <span className="operations-receiver">{parcel.receiverName}</span>
                      <small className="operations-phone">{parcel.receiverPhone}</small>
                    </td>
                    <td className="operations-destination">{parcel.deliveryAddress}</td>
                    <td>{formatBookingDate(parcel.bookingDate)}</td>
                    <td>
                      <span className={`status-pill status-${statusClass(parcel.status)}`}>
                        {parcel.status}
                      </span>
                    </td>
                    <td>
                      <div className="operations-status-control">
                        <label className="sr-only" htmlFor={`status-${parcel._id}`}>
                          New status for {parcel.trackingId}
                        </label>
                        <select
                          id={`status-${parcel._id}`}
                          onChange={(event) =>
                            setSelectedStatuses((current) => ({
                              ...current,
                              [parcel._id]: event.target.value,
                            }))
                          }
                          value={selectedStatuses[parcel._id] || parcel.status}
                        >
                          {parcelStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        <button
                          aria-label={`Save status for ${parcel.trackingId}`}
                          className="button button-outline operations-save-button"
                          disabled={
                            updatingId === parcel._id ||
                            (selectedStatuses[parcel._id] || parcel.status) === parcel.status
                          }
                          onClick={() => handleStatusUpdate(parcel)}
                          type="button"
                        >
                          {updatingId === parcel._id ? 'Saving…' : 'Save'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="operations-table-message" colSpan="6">
                    {pagination.total
                      ? 'No parcels match these filters.'
                      : 'No parcel bookings have been created yet.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!loading && !error && (
          <div className="operations-pagination">
            <span>
              Page {pagination.page} of {Math.max(pagination.pages, 1)}
            </span>
            <div>
              <button
                className="button button-outline"
                disabled={page <= 1}
                onClick={() => {
                  setPage((current) => current - 1)
                  setLoading(true)
                  setError('')
                }}
                type="button"
              >
                Previous
              </button>
              <button
                className="button button-outline"
                disabled={page >= pagination.pages}
                onClick={() => {
                  setPage((current) => current + 1)
                  setLoading(true)
                  setError('')
                }}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default OperationsDashboardPage
