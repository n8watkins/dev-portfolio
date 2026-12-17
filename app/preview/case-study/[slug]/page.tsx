import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FloatingNav } from '@/components/layout/FloatingNav'
import Footer from '@/components/layout/Footer'
import CaseStudyPage from '@/components/case-study/CaseStudyPage'
import { caseStudies, getCaseStudy } from '@/data/caseStudies'
import { projects } from '@/data/projects'
import { subpageNavItems } from '@/data/navigation'

// A project's case study, for the owner to explore as a template before any
// goes live (2026-12-16): NetTrailers' first. Unlisted: no link leads here, it
// is not in the sitemap, and search engines are told to skip it. The project
// pages themselves are unchanged.
export const dynamicParams = false

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }))
}

const find = (slug: string) => {
  const study = getCaseStudy(slug)
  const project = study && projects.find((p) => p.slug === study.project)
  return study && project ? { study, project } : null
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const found = find(slug)
  return {
    title: found?.study.title ?? 'Case study',
    description: found?.study.description,
    robots: { index: false, follow: false },
  }
}

export default async function CaseStudyPreview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const found = find(slug)
  if (!found) notFound()
  return (
    <>
      <FloatingNav navItems={subpageNavItems} />
      <CaseStudyPage study={found.study} project={found.project} />
      <div className="relative overflow-hidden bg-darkBlue">
        <div className="mx-auto max-w-md sm:max-w-xl md:max-w-3xl lg:max-w-4xl xl:max-w-6xl 2xl:max-w-7xl">
          <Footer />
        </div>
      </div>
    </>
  )
}
