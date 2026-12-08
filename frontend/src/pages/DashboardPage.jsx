import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import StatCard from '../components/StatCard'
import { useAuth } from '../context/useAuth'
import { getShipments } from '../services/parcelService'

const terminalStatuses = ['Delivered', 'Cancelled']

function formatBookingDate(date) {
  const parsedDate = new Date(date)
  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
}

function DashboardPage() {
  const { customer } = useAuth()
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getShipments()
      .then((result) => {
        if (active) setShipments(Array.isArray(result) ? result : [])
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
  }, [])

  const totalShipments = shipments.length
  const pendingShipments = shipments.filter(
    (shipment) => !terminalStatuses.includes(shipment.status),
  ).length
  const deliveredShipments = shipments.filter(
    (shipment) => shipment.status === 'Delivered',
  ).length

  return (
    <div className="page-stack">
      <section className="page-heading dashboard-welcome">
        <div>
          <span className="eyebrow">Your dashboard</span>
          <h1>Hello, {customer?.name?.split(' ')[0] || 'there'}.</h1>
          <p>Here’s your SwiftParcel space. What would you like to do today?</p>
        </div>
        <Link className="button button-primary" to="/dashboard/book">
          <Icon name="plus" size={18} />
          Book a parcel
        </Link>
      </section>

      {error && <Notice title="Shipment summary is unavailable" tone="error">{error}</Notice>}

      <section aria-label="Shipment summary" className="stats-grid">
        <StatCard accent="blue" icon="package" label="Total shipments" note={loading ? 'Loading' : 'All time'} value={loading ? '…' : error ? '—' : totalShipments} />
        <StatCard accent="amber" icon="clock" label="Pending shipments" note={loading ? 'Loading' : 'In progress'} value={loading ? '…' : error ? '—' : pendingShipments} />
        <StatCard accent="green" icon="check" label="Delivered" note={loading ? 'Loading' : 'Completed'} value={loading ? '…' : error ? '—' : deliveredShipments} />
      </section>

      <section className="dashboard-lower-grid">
        <article className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Your activity</span>
              <h2>Recent bookings</h2>
            </div>
            <Link className="text-link" to="/dashboard/shipments">
              View shipments <Icon name="arrow" size={16} />
            </Link>
          </div>
          {loading ? (
            <div className="loading-state" role="status">Loading recent bookings…</div>
          ) : error ? null : shipments.length ? (
            <div className="recent-booking-list">
              {shipments.slice(0, 4).map((shipment) => (
                <Link
                  className="recent-booking-row"
                  key={shipment._id || shipment.trackingId}
                  to={`/track?trackingId=${encodeURIComponent(shipment.trackingId)}`}
                >
                  <span className="recent-booking-icon"><Icon name="package" size={17} /></span>
                  <span className="recent-booking-info">
                    <strong>{shipment.trackingId}</strong>
                    <small>{shipment.receiverName} · {formatBookingDate(shipment.bookingDate)}</small>
                  </span>
                  <span className="status-pill">{shipment.status}</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state-icon">
                <Icon name="box" size={25} />
              </span>
              <h3>No booking history yet</h3>
              <p>Your new parcel bookings will appear here.</p>
            </div>
          )}
        </article>
        <article className="panel quick-panel">
          <div className="eyebrow">Shortcuts</div>
          <h2>Where to next?</h2>
          <Link className="quick-action" to="/dashboard/book">
            <span className="quick-action-icon">
              <Icon name="plus" size={19} />
            </span>
            <span>
              <strong>Book a parcel</strong>
              <small>Prepare a new delivery</small>
            </span>
            <Icon className="quick-arrow" name="arrow" size={17} />
          </Link>
          <Link className="quick-action" to="/dashboard/track">
            <span className="quick-action-icon quick-action-blue">
              <Icon name="pin" size={19} />
            </span>
            <span>
              <strong>Track a delivery</strong>
              <small>Look up a tracking ID</small>
            </span>
            <Icon className="quick-arrow" name="arrow" size={17} />
          </Link>
        </article>
      </section>
    </div>
  )
}

export default DashboardPage
