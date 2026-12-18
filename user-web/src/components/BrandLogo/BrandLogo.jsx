import './BrandLogo.css'

function BrandLogo({ size = 'medium' }) {
  return (
    <img
      src="/logo.svg"
      alt="Sports News"
      className={`brand-logo brand-logo-${size}`}
    />
  )
}

export default BrandLogo
