import Image from 'next/image'
import type { Project } from '@/lib/types'

/** A project's icon beside its name. `className` sizes the tile. */
export default function ProjectIcon({
  project,
  size,
  className,
}: {
  project: Project
  size: number
  className: string
}) {
  return (
    <Image
      src={project.icon}
      alt=""
      width={size}
      height={size}
      unoptimized={project.icon.endsWith('.svg')}
      className={`shrink-0 rounded-2xl shadow-lg shadow-black/40 ${className}`}
    />
  )
}
