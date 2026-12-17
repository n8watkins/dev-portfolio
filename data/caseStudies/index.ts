import { netTrailers } from './netTrailers.ts'
import type { CaseStudy } from './types.ts'

/** Every case study, each previewed at /preview/case-study/<slug> (unlisted). */
export const caseStudies: CaseStudy[] = [netTrailers]

export const getCaseStudy = (slug: string) => caseStudies.find((study) => study.slug === slug)
