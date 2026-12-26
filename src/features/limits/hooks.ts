import { useQuery } from '@tanstack/react-query'
import { services } from '../../services'

export const useLimits = () => useQuery({ queryKey: ['limits'], queryFn: () => services.limits.list() })
