import { createFileRoute } from '@tanstack/react-router';
import { SiteHeader } from '@/components/skillproof/brand';
import { CandidateAssessment } from '@/components/skillproof/candidate-assessment';
import { pageHead } from '@/lib/employer';
export const Route=createFileRoute('/assess/')({head:()=>pageHead('JavaScript skill test','Prove your skills with an anonymous multilingual assessment.'),component:()=> <><SiteHeader/><CandidateAssessment/></>});
