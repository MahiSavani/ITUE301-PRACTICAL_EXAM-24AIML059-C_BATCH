import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import { getShipments } from '../services/parcelService'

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

function ShipmentsPage() {
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [shipments, setShipments] = useState([])

  const retryShipments = async () => {
    setLoading(true)
    setMessage('')

    try {
      const result = await getShipments()
      setShipments(Array.isArray(result) ? result : [])
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    getShipments()
      .then((result) => {
        if (active) setShipments(Array.isArray(result) ? result : [])
      })
      .catch((error) => {
        if (active) setMessage(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <span className="eyebrow">Your deliveries</span>
          <h1>My shipments</h1>
          <p>Keep an eye on your parcel bookings and their progress.</p>
        </div>
        <Link className="button button-primary" to="/dashboard/book">
          <Icon name="plus" size={18} />
          Book a parcel
        </Link>
      </section>

      {message && (
        <Notice title="Could not load shipments" tone="error">
          <p>{message}</p>
          <button className="button button-outline retry-button" onClick={retryShipments} type="button">
            Try again
          </button>
        </Notice>
      )}

      <section aria-label="Shipment history" className="panel shipments-panel">
        {loading ? (
          <div className="loading-state" role="status">
            Loading your shipments…
          </div>
        ) : message ? null : shipments.length ? (
          <div className="table-scroll">
            <table className="shipments-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Receiver</th>
                  <th>Destination</th>
                  <th>Date booked</th>
                  <th>Status</th>
                  <th aria-label="Track shipment" />
                </tr>
              </thead>
              <tbody>
                {shipments.map((shipment) => (
                  <tr key={shipment._id || shipment.trackingId}>
                    <td>{shipment.trackingId}</td>
                    <td>{shipment.receiverName}</td>
                    <td>{shipment.deliveryAddress}</td>
                    <td>{formatBookingDate(shipment.bookingDate)}</td>
                    <td>
                      <span className="status-pill">{shipment.status}</span>
                    </td>
                    <td>
                      <Link
                        aria-label={`Track parcel ${shipment.trackingId}`}
                        className="table-track-link"
                        to={`/track?trackingId=${encodeURIComponent(shipment.trackingId)}`}
                      >
                        Track <Icon name="arrow" size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state shipments-empty">
            <span className="empty-state-icon">
              <Icon name="package" size={25} />
            </span>
            <h2>No shipments yet</h2>
            <p>Your parcel bookings will appear here after you book a delivery.</p>
            <Link className="button button-primary empty-state-action" to="/dashboard/book">
              Book your first parcel <Icon name="arrow" size={16} />
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}

export default ShipmentsPage
