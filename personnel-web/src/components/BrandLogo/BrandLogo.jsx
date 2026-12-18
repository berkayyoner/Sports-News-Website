import './BrandLogo.css'

export default function BrandLogo({ size = 'medium' }) {
  return <img src="/logo.svg" alt="Sports News" className={`brand-logo brand-logo-${size}`} />
}
