import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <span className="eyebrow">404 · Page not found</span>
      <h1>This route took a wrong turn.</h1>
      <p>Let’s get your journey back on track.</p>
      <Link className="button button-primary" to="/">
        Back to home
      </Link>
    </main>
  )
}

export default NotFoundPage
