import Icon from '../icons/Icon'
import Spinner from './Spinner'

/**
 * <Button variant="primary|secondary|success|danger|warning|ghost|soft" size="sm|md"
 *         icon="plus" loading block onClick type>ข้อความ</Button>
 */
export default function Button({
  children, variant = 'primary', size = 'md', icon, iconRight,
  loading = false, block = false, disabled = false, type = 'button',
  className = '', title, ...rest
}) {
  const cls = [
    'btn', `btn-${variant}`,
    size === 'sm' ? 'btn-sm' : '',
    block ? 'btn-block' : '',
    !children && icon ? 'btn-icon' : '',
    className
  ].filter(Boolean).join(' ')
  return (
    <button type={type} className={cls} disabled={disabled || loading} title={title} {...rest}>
      {loading ? <Spinner /> : icon ? <Icon name={icon} size={size === 'sm' ? 15 : 17} /> : null}
      {children}
      {iconRight && !loading ? <Icon name={iconRight} size={size === 'sm' ? 15 : 17} /> : null}
    </button>
  )
}
