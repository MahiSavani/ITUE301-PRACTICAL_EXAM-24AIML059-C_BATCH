import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import { trackParcel } from '../services/parcelService'

function formatDate(date) {
  const parsedDate = new Date(date)
  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
}

function statusClass(status) {
  return status.toLowerCase().replaceAll(' ', '-')
}

function TrackParcelPage() {
  const [searchParams] = useSearchParams()
  const [trackingId, setTrackingId] = useState(
    () => searchParams.get('trackingId') || '',
  )
  const [parcel, setParcel] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const loadTracking = async (value) => {
    const requestedTrackingId = value.trim()
    if (!requestedTrackingId) return

    setLoading(true)
    setParcel(null)
    setError(null)

    try {
      const result = await trackParcel(requestedTrackingId)
      setParcel(result)
    } catch (requestError) {
      setError({
        status: requestError.status,
        message: requestError.message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    loadTracking(trackingId)
  }

  const trackingHistory = parcel
    ? [...parcel.trackingHistory].sort(
        (first, second) =>
          new Date(first.updatedAt).getTime() -
          new Date(second.updatedAt).getTime(),
      )
    : []

  return (
    <div className="tracking-page">
      <section className="tracking-hero">
        <div className="tracking-copy">
          <div className="eyebrow">A little peace of mind</div>
          <h1>Every parcel has a story. Follow yours.</h1>
          <p>Enter your tracking ID to see the latest journey details for your delivery.</p>
          <form className="tracking-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="tracking-id">
              Tracking ID
            </label>
            <Icon name="search" size={20} />
            <input
              id="tracking-id"
              onChange={(event) => setTrackingId(event.target.value)}
              placeholder="e.g. SP-123456"
              required
              value={trackingId}
            />
            <button className="button button-primary" disabled={loading} type="submit">
              {loading ? 'Checking…' : 'Track parcel'}
              {!loading && <Icon name="arrow" size={16} />}
            </button>
          </form>
          {error && (
            <Notice title={error.status === 404 ? 'Parcel not found' : 'Unable to track parcel'} tone="error">
              {error.status === 404
                ? 'Check the tracking ID and try again.'
                : error.message}
            </Notice>
          )}
        </div>
        <div className="tracking-art" aria-hidden="true">
          <div className="tracking-art-circle">
            <Icon name="package" size={64} />
          </div>
          <span className="tracking-art-dot dot-a" />
          <span className="tracking-art-dot dot-b" />
          <span className="tracking-art-route" />
          <span className="tracking-art-label">Journey details</span>
        </div>
      </section>

      {loading ? (
        <div className="tracking-result-placeholder loading-state" role="status">
          Looking up tracking details…
        </div>
      ) : parcel ? (
        <section aria-label="Parcel tracking details" className="tracking-details">
          <div className="tracking-summary panel">
            <div className="tracking-summary-heading">
              <span className="tracking-placeholder-icon">
                <Icon name="package" size={22} />
              </span>
              <div>
                <span className="eyebrow">Tracking ID</span>
                <h2>{parcel.trackingId}</h2>
              </div>
              <span className={`status-pill status-${statusClass(parcel.status)}`}>
                {parcel.status}
              </span>
            </div>
            <div className="tracking-facts">
              <div>
                <span>Service</span>
                <strong>{parcel.parcelType}</strong>
              </div>
              <div>
                <span>Weight</span>
                <strong>{parcel.weightKg} kg</strong>
              </div>
              <div>
                <span>Booked</span>
                <strong>{formatDate(parcel.bookingDate)}</strong>
              </div>
            </div>
          </div>

          <div className="tracking-timeline panel">
            <div className="tracking-timeline-heading">
              <span className="eyebrow">Journey updates</span>
              <h2>Tracking history</h2>
            </div>
            {trackingHistory.length ? (
              <ol className="timeline-list">
                {trackingHistory.map((entry, index) => (
                  <li
                    className={`timeline-entry${index === trackingHistory.length - 1 ? ' timeline-entry-current' : ''}`}
                    key={`${entry.status}-${entry.updatedAt}-${index}`}
                  >
                    <span className="timeline-marker">
                      {index === trackingHistory.length - 1 && <Icon name="check" size={13} />}
                    </span>
                    <div className="timeline-copy">
                      <div className="timeline-entry-heading">
                        <strong>{entry.status}</strong>
                        <time dateTime={entry.updatedAt}>{formatDate(entry.updatedAt)}</time>
                      </div>
                      <p>{entry.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="timeline-empty">No tracking updates have been recorded yet.</p>
            )}
          </div>
        </section>
      ) : (
        !error && (
          <section className="tracking-result-placeholder">
            <div className="tracking-placeholder-icon">
              <Icon name="pin" size={23} />
            </div>
            <div>
              <span className="eyebrow">Shipment timeline</span>
              <h2>Updates, when your parcel moves.</h2>
              <p>Enter a tracking ID to view its current status and delivery history.</p>
            </div>
          </section>
        )
      )}
    </div>
  )
}

export default TrackParcelPage
