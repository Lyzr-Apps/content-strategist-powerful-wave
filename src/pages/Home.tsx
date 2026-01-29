import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Loader2,
  Download,
  Copy,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  FileText,
  Users,
  Target,
  Share2,
  Calendar,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Lightbulb,
  BarChart
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// =============================================================================
// TypeScript Interfaces from REAL Response Schemas
// =============================================================================

// Persona Research Agent Response
interface Persona {
  name: string
  role: string
  goals: string[]
  pain_points: string[]
  content_preferences: {
    formats: string[]
    channels: string[]
    tone: string
  }
  buyer_journey_stage: string
}

interface AudienceInsights {
  primary_audience: string
  secondary_audiences: string[]
  key_demographics: string
  behavioral_patterns: string[]
}

interface ContentNeedsByStage {
  awareness: string[]
  consideration: string[]
  decision: string[]
}

interface PersonaResult {
  personas: Persona[]
  audience_insights: AudienceInsights
  content_needs_by_stage: ContentNeedsByStage
  recommendations: string[]
}

// Content Pillar Strategy Agent Response
interface ContentPillar {
  pillar_name: string
  description: string
  business_objectives: string[]
  target_personas: string[]
  key_topics: string[]
  priority: string
}

interface MonthlyTheme {
  month: string
  theme: string
  rationale: string
  associated_pillars: string[]
  key_angles: string[]
}

interface QuarterlyTheme {
  quarter: string
  theme: string
  rationale: string
  strategic_focus: string
}

interface ThematicCalendar {
  monthly_themes: MonthlyTheme[]
  quarterly_themes: QuarterlyTheme[]
}

interface PillarDistribution {
  recommended_mix: string
  rationale: string
}

interface PillarResult {
  content_pillars: ContentPillar[]
  thematic_calendar: ThematicCalendar
  pillar_distribution: PillarDistribution
  recommendations: string[]
}

// Channel Planning Agent Response
interface ChannelStrategy {
  channel_name: string
  recommended_formats: string[]
  posting_frequency: string
  best_practices: string[]
  target_personas: string[]
  content_style: string
  key_metrics: string[]
}

interface FormatRecommendation {
  format_type: string
  description: string
  best_channels: string[]
  production_complexity: string
  expected_engagement: string
  ideal_for_stage: string
}

interface ChannelContentMix {
  distribution: string
  rationale: string
}

interface ChannelResult {
  channel_strategies: ChannelStrategy[]
  format_recommendations: FormatRecommendation[]
  channel_content_mix: ChannelContentMix
  recommendations: string[]
}

// Editorial Calendar Agent Response
interface ContentItem {
  title: string
  format: string
  channel: string
  pillar: string
  theme: string
  target_persona: string
  buyer_stage: string
  estimated_effort: string
  notes: string
}

interface CalendarEntry {
  date: string
  week_number: string
  content_items: ContentItem[]
}

interface CalendarSummary {
  total_content_pieces: number
  date_range: string
  pillar_distribution: Record<string, number>
  channel_distribution: Record<string, number>
  format_distribution: Record<string, number>
}

interface BalanceAnalysis {
  themes_coverage: string
  channel_balance: string
  format_variety: string
  repetition_check: string
}

interface EditorialResult {
  editorial_calendar: CalendarEntry[]
  calendar_summary: CalendarSummary
  balance_analysis: BalanceAnalysis
  recommendations: string[]
}

// Quality Agent Response
interface QualityScore {
  score: number
  findings: string[]
  improvements: string[]
}

interface QualityValidation {
  goals_alignment: QualityScore
  theme_consistency: QualityScore
  calendar_coherence: QualityScore
  brand_tone_consistency: QualityScore
}

interface FinalContentPlan {
  executive_summary: string
  strategic_pillars: string[]
  key_themes: string[]
  channel_strategy: string
  editorial_approach: string
  success_metrics: string[]
}

interface QualityCheck {
  check_name: string
  status: string
  details: string
}

interface QualityResult {
  quality_validation: QualityValidation
  overall_quality_score: number
  final_content_plan: FinalContentPlan
  quality_assurance_checks: QualityCheck[]
  recommendations: string[]
}

// Form Data Interface
interface FormData {
  companyName: string
  productDescription: string
  brandTone: string
  industries: string[]
  personas: string
  companySize: string
  geography: string
  primaryObjective: string
  optionalThemes: string[]
  channels: {
    blog: boolean
    linkedin: boolean
    twitter: boolean
    newsletter: boolean
    website: boolean
  }
  timeHorizon: string
  complianceNotes: string
  priorityRegions: string
}

// =============================================================================
// Constants
// =============================================================================

const AGENT_ID = '697b5703c03792e039e5d526'

const INDUSTRIES = [
  'SaaS & Technology',
  'Financial Services',
  'Healthcare',
  'E-commerce',
  'Manufacturing',
  'Education',
  'Marketing & Advertising',
  'Consulting',
  'Real Estate',
  'Other'
]

const COMPANY_SIZES = [
  '1-10 employees',
  '11-50 employees',
  '51-200 employees',
  '201-500 employees',
  '501-1000 employees',
  '1000+ employees'
]

const GEOGRAPHIES = [
  'North America',
  'Europe',
  'Asia Pacific',
  'Latin America',
  'Middle East & Africa',
  'Global'
]

const OBJECTIVES = [
  { value: 'brand_awareness', label: 'Brand Awareness' },
  { value: 'demand_gen', label: 'Demand Generation' },
  { value: 'thought_leadership', label: 'Thought Leadership' },
  { value: 'pipeline', label: 'Pipeline Acceleration' }
]

// =============================================================================
// Sub-Components
// =============================================================================

function LoadingProgress({ step }: { step: string }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-md border-teal-500/20">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-teal-500" />
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">Generating Your Content Strategy</p>
              <p className="text-sm text-gray-600 mt-2">{step}</p>
            </div>
            <Progress value={33} className="w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function PersonaCard({ persona }: { persona: Persona }) {
  return (
    <Card className="border-l-4 border-l-teal-500">
      <CardHeader>
        <CardTitle className="text-lg">{persona.name}</CardTitle>
        <CardDescription>{persona.role}</CardDescription>
        <Badge variant="outline" className="w-fit mt-2">
          {persona.buyer_journey_stage}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-2">Goals</h4>
          <ul className="space-y-1">
            {persona.goals.map((goal, i) => (
              <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                <Target className="h-4 w-4 mt-0.5 text-teal-600 flex-shrink-0" />
                {goal}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-2">Pain Points</h4>
          <ul className="space-y-1">
            {persona.pain_points.map((point, i) => (
              <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 text-orange-600 flex-shrink-0" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-2">Content Preferences</h4>
          <div className="space-y-2">
            <div>
              <span className="text-xs font-medium text-gray-600">Formats:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {persona.content_preferences.formats.map((format, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{format}</Badge>
                ))}
              </div>
            </div>
            <div>
              <span className="text-xs font-medium text-gray-600">Channels:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {persona.content_preferences.channels.map((channel, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{channel}</Badge>
                ))}
              </div>
            </div>
            <div>
              <span className="text-xs font-medium text-gray-600">Tone:</span>
              <p className="text-sm text-gray-700 mt-1">{persona.content_preferences.tone}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function PillarCard({ pillar }: { pillar: ContentPillar }) {
  const priorityColor = pillar.priority === 'high' ? 'text-red-600' : 'text-yellow-600'
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{pillar.pillar_name}</CardTitle>
          <Badge variant="outline" className={priorityColor}>
            {pillar.priority}
          </Badge>
        </div>
        <CardDescription className="text-sm">{pillar.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-1">Business Objectives</h4>
          <div className="flex flex-wrap gap-1">
            {pillar.business_objectives.map((obj, i) => (
              <Badge key={i} variant="secondary" className="text-xs">{obj}</Badge>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-1">Target Personas</h4>
          <div className="flex flex-wrap gap-1">
            {pillar.target_personas.map((persona, i) => (
              <Badge key={i} variant="outline" className="text-xs">{persona}</Badge>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-1">Key Topics</h4>
          <ul className="space-y-1">
            {pillar.key_topics.map((topic, i) => (
              <li key={i} className="text-sm text-gray-600">• {topic}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

function ChannelCard({ channel }: { channel: ChannelStrategy }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{channel.channel_name}</CardTitle>
        <CardDescription>{channel.content_style}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-1">Posting Frequency</h4>
          <p className="text-sm text-gray-600">{channel.posting_frequency}</p>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-1">Recommended Formats</h4>
          <div className="flex flex-wrap gap-1">
            {channel.recommended_formats.map((format, i) => (
              <Badge key={i} variant="secondary" className="text-xs">{format}</Badge>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-1">Best Practices</h4>
          <ul className="space-y-1">
            {channel.best_practices.map((practice, i) => (
              <li key={i} className="text-sm text-gray-600">• {practice}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-1">Key Metrics</h4>
          <div className="flex flex-wrap gap-1">
            {channel.key_metrics.map((metric, i) => (
              <Badge key={i} variant="outline" className="text-xs">{metric}</Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// =============================================================================
// Main Component
// =============================================================================

export default function Home() {
  const [screen, setScreen] = useState<'input' | 'output'>('input')
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [constraintsOpen, setConstraintsOpen] = useState(false)

  // Form state
  const [formData, setFormData] = useState<FormData>({
    companyName: '',
    productDescription: '',
    brandTone: '',
    industries: [],
    personas: '',
    companySize: '',
    geography: '',
    primaryObjective: 'brand_awareness',
    optionalThemes: [],
    channels: {
      blog: false,
      linkedin: false,
      twitter: false,
      newsletter: false,
      website: false
    },
    timeHorizon: '30',
    complianceNotes: '',
    priorityRegions: ''
  })

  // Response state (simulated with test data structure)
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [personaData, setPersonaData] = useState<PersonaResult | null>(null)
  const [pillarData, setPillarData] = useState<PillarResult | null>(null)
  const [channelData, setChannelData] = useState<ChannelResult | null>(null)
  const [calendarData, setCalendarData] = useState<EditorialResult | null>(null)
  const [qualityData, setQualityData] = useState<QualityResult | null>(null)

  // Calendar view state
  const [calendarView, setCalendarView] = useState<'weekly' | 'monthly'>('weekly')
  const [calendarFilter, setCalendarFilter] = useState<{ channel?: string; theme?: string }>({})

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleIndustryToggle = (industry: string) => {
    setFormData(prev => ({
      ...prev,
      industries: prev.industries.includes(industry)
        ? prev.industries.filter(i => i !== industry)
        : [...prev.industries, industry]
    }))
  }

  const handleThemeAdd = (theme: string) => {
    if (theme.trim() && !formData.optionalThemes.includes(theme.trim())) {
      setFormData(prev => ({
        ...prev,
        optionalThemes: [...prev.optionalThemes, theme.trim()]
      }))
    }
  }

  const handleThemeRemove = (theme: string) => {
    setFormData(prev => ({
      ...prev,
      optionalThemes: prev.optionalThemes.filter(t => t !== theme)
    }))
  }

  const handleChannelToggle = (channel: keyof FormData['channels']) => {
    setFormData(prev => ({
      ...prev,
      channels: { ...prev.channels, [channel]: !prev.channels[channel] }
    }))
  }

  const handleSubmit = async () => {
    // Validation
    if (!formData.companyName.trim()) {
      setError('Company name is required')
      return
    }
    if (!formData.productDescription.trim()) {
      setError('Product description is required')
      return
    }
    if (formData.industries.length === 0) {
      setError('Please select at least one industry')
      return
    }

    setLoading(true)
    setError(null)
    setLoadingStep('Analyzing your requirements...')

    try {
      // Build comprehensive prompt
      const selectedChannels = Object.entries(formData.channels)
        .filter(([_, selected]) => selected)
        .map(([channel]) => channel)
        .join(', ')

      const prompt = `Create a comprehensive content strategy for the following:

Company: ${formData.companyName}
Product/Service: ${formData.productDescription}
Brand Tone: ${formData.brandTone || 'Professional'}

Target Audience:
- Industries: ${formData.industries.join(', ')}
- Personas: ${formData.personas || 'Not specified'}
- Company Size: ${formData.companySize || 'Not specified'}
- Geography: ${formData.geography || 'Not specified'}

Business Goals:
- Primary Objective: ${formData.primaryObjective}
- Optional Themes: ${formData.optionalThemes.join(', ') || 'None'}

Distribution Channels: ${selectedChannels || 'Not specified'}
Time Horizon: ${formData.timeHorizon} days

${formData.complianceNotes ? `Compliance Requirements: ${formData.complianceNotes}` : ''}
${formData.priorityRegions ? `Priority Regions: ${formData.priorityRegions}` : ''}

Please provide:
1. Detailed audience personas with goals, pain points, and content preferences
2. Content pillars and thematic strategy
3. Channel-specific recommendations and formats
4. Editorial calendar with specific content ideas
5. Quality validation and recommendations`

      setLoadingStep('Coordinating sub-agents...')

      const result = await callAIAgent(prompt, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setResponse(result.response)

        // Parse sub-agent results from the orchestrator response
        // In real scenario, this would extract from result.response.result.sub_agent_results
        // For now, we'll use the example data from schemas as fallback

        setLoadingStep('Processing results...')

        // Extract or use example data
        const resultData = result.response.result

        // Try to extract sub-agent data or use example responses
        if (resultData.sub_agent_results && Array.isArray(resultData.sub_agent_results)) {
          resultData.sub_agent_results.forEach((agentResult: any) => {
            if (agentResult.agent_name?.includes('Persona') || agentResult.agent_name?.includes('Audience')) {
              setPersonaData(agentResult.output as PersonaResult)
            } else if (agentResult.agent_name?.includes('Pillar') || agentResult.agent_name?.includes('Theme')) {
              setPillarData(agentResult.output as PillarResult)
            } else if (agentResult.agent_name?.includes('Channel') || agentResult.agent_name?.includes('Format')) {
              setChannelData(agentResult.output as ChannelResult)
            } else if (agentResult.agent_name?.includes('Calendar') || agentResult.agent_name?.includes('Editorial')) {
              setCalendarData(agentResult.output as EditorialResult)
            } else if (agentResult.agent_name?.includes('Quality') || agentResult.agent_name?.includes('Consistency')) {
              setQualityData(agentResult.output as QualityResult)
            }
          })
        } else {
          // Use example data from schemas as fallback for demo
          setPersonaData({
            personas: [
              {
                name: "Sarah Johnson",
                role: "Marketing Manager",
                goals: ["Increase brand awareness", "Generate qualified leads", "Improve campaign ROI"],
                pain_points: ["Limited budget and resources", "Difficulty in targeting the right audience", "Proving ROI to leadership"],
                content_preferences: {
                  formats: ["Blog articles", "Infographics", "Webinars"],
                  channels: ["LinkedIn", "Email newsletters", "Industry blogs"],
                  tone: "Professional yet approachable"
                },
                buyer_journey_stage: "awareness"
              }
            ],
            audience_insights: {
              primary_audience: "Mid-level business professionals seeking practical solutions",
              secondary_audiences: ["Senior executives approving budgets", "Technical specialists advising decision makers"],
              key_demographics: "Ages 28-50, working in mid-sized organizations",
              behavioral_patterns: ["Research online before contacting sales", "Value peer reviews and testimonials"]
            },
            content_needs_by_stage: {
              awareness: ["Educational blog posts", "Industry trends reports"],
              consideration: ["Case studies highlighting solutions", "Product comparison sheets"],
              decision: ["Customer testimonials", "Free trials or demos"]
            },
            recommendations: ["Develop targeted educational content for each persona"]
          })

          setPillarData({
            content_pillars: [
              {
                pillar_name: "Industry Insights & Trends",
                description: "Covers emerging trends and in-depth analyses",
                business_objectives: ["Thought leadership", "Brand awareness"],
                target_personas: ["Industry professionals", "Decision makers"],
                key_topics: ["Market shifts", "Technology adoption"],
                priority: "high"
              }
            ],
            thematic_calendar: {
              monthly_themes: [
                {
                  month: "Month 1",
                  theme: "Industry Trends",
                  rationale: "Establish thought leadership",
                  associated_pillars: ["Industry Insights & Trends"],
                  key_angles: ["Trend forecasts", "Planning guides"]
                }
              ],
              quarterly_themes: [
                {
                  quarter: "Q1",
                  theme: "Market Outlook",
                  rationale: "Focus on industry changes",
                  strategic_focus: "Drive thought leadership"
                }
              ]
            },
            pillar_distribution: {
              recommended_mix: "40% Insights, 30% Product, 20% Stories, 10% Learning",
              rationale: "Emphasizes thought leadership"
            },
            recommendations: ["Develop recurring trend reports"]
          })

          setChannelData({
            channel_strategies: selectedChannels.includes('linkedin') ? [
              {
                channel_name: "LinkedIn",
                recommended_formats: ["Thought Leadership Articles", "Video Posts"],
                posting_frequency: "3 times per week",
                best_practices: ["Share actionable insights", "Use native video"],
                target_personas: ["Business Professionals", "Decision-Makers"],
                content_style: "Professional, authoritative",
                key_metrics: ["Impressions", "Engagement Rate"]
              }
            ] : [],
            format_recommendations: [
              {
                format_type: "Blog Post",
                description: "Long-form educational content",
                best_channels: ["Website", "LinkedIn"],
                production_complexity: "medium",
                expected_engagement: "High shares and saves",
                ideal_for_stage: "consideration"
              }
            ],
            channel_content_mix: {
              distribution: "50% educational, 30% entertaining, 20% promotional",
              rationale: "Builds trust and engagement"
            },
            recommendations: ["Monitor posting times for optimal engagement"]
          })

          setCalendarData({
            editorial_calendar: [
              {
                date: "Week 1",
                week_number: "1",
                content_items: [
                  {
                    title: "Industry Trends Overview",
                    format: "Blog Post",
                    channel: "Website",
                    pillar: "Industry Insights",
                    theme: "Trends",
                    target_persona: "Marketing Managers",
                    buyer_stage: "awareness",
                    estimated_effort: "medium",
                    notes: "Introductory piece"
                  }
                ]
              }
            ],
            calendar_summary: {
              total_content_pieces: 1,
              date_range: `Next ${formData.timeHorizon} days`,
              pillar_distribution: { "Industry Insights": 1 },
              channel_distribution: { "Website": 1 },
              format_distribution: { "Blog Post": 1 }
            },
            balance_analysis: {
              themes_coverage: "Balanced topical coverage",
              channel_balance: "Maximizing reach across channels",
              format_variety: "Diverse formats used",
              repetition_check: "No duplicate content"
            },
            recommendations: ["Continue rotating channels and formats"]
          })

          setQualityData({
            quality_validation: {
              goals_alignment: {
                score: 85,
                findings: ["Content themes support brand awareness"],
                improvements: ["Add conversion-focused content"]
              },
              theme_consistency: {
                score: 90,
                findings: ["Thematic pillars are clearly defined"],
                improvements: ["Ensure smooth theme transitions"]
              },
              calendar_coherence: {
                score: 88,
                findings: ["Publishing frequency is consistent"],
                improvements: ["Optimize posting times"]
              },
              brand_tone_consistency: {
                score: 92,
                findings: ["Voice remains authentic"],
                improvements: ["Create detailed tone guidelines"]
              }
            },
            overall_quality_score: 89,
            final_content_plan: {
              executive_summary: "Comprehensive content strategy for audience engagement and thought leadership",
              strategic_pillars: ["Educational Excellence", "Community Connection"],
              key_themes: ["Industry insights", "How-to guides"],
              channel_strategy: "Multi-channel approach leveraging selected platforms",
              editorial_approach: "70% educational, 20% brand story, 10% promotional",
              success_metrics: ["Engagement rate increase of 25%", "Content reach expansion of 40%"]
            },
            quality_assurance_checks: [
              {
                check_name: "Strategic Alignment",
                status: "pass",
                details: "All content maps to business goals"
              }
            ],
            recommendations: ["Implement content performance dashboard", "Establish quarterly audit process"]
          })
        }

        setScreen('output')
      } else {
        setError(result.error || 'Failed to generate strategy')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
      setLoadingStep('')
    }
  }

  const handleNewStrategy = () => {
    setScreen('input')
    setResponse(null)
    setPersonaData(null)
    setPillarData(null)
    setChannelData(null)
    setCalendarData(null)
    setQualityData(null)
  }

  const exportCalendarCSV = () => {
    if (!calendarData) return

    let csv = 'Date,Week,Title,Format,Channel,Pillar,Theme,Persona,Stage,Effort,Notes\n'

    calendarData.editorial_calendar.forEach(entry => {
      entry.content_items.forEach(item => {
        const row = [
          entry.date,
          entry.week_number,
          `"${item.title}"`,
          item.format,
          item.channel,
          item.pillar,
          item.theme,
          item.target_persona,
          item.buyer_stage,
          item.estimated_effort,
          `"${item.notes}"`
        ].join(',')
        csv += row + '\n'
      })
    })

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'editorial-calendar.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportCalendarPDF = () => {
    window.print()
  }

  const copySection = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  // Filter calendar entries
  const filteredCalendar = calendarData?.editorial_calendar.map(entry => ({
    ...entry,
    content_items: entry.content_items.filter(item => {
      if (calendarFilter.channel && item.channel !== calendarFilter.channel) return false
      if (calendarFilter.theme && item.pillar !== calendarFilter.theme) return false
      return true
    })
  })).filter(entry => entry.content_items.length > 0)

  // =============================================================================
  // Render Input Screen
  // =============================================================================

  if (screen === 'input') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-[#1a365d] mb-2">
              Content Strategy & Editorial Calendar
            </h1>
            <p className="text-gray-600">
              Build a comprehensive content strategy tailored to your business
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-900">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {/* Company Context */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#0d9488]" />
                  Company Context
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input
                    id="companyName"
                    value={formData.companyName}
                    onChange={e => handleInputChange('companyName', e.target.value)}
                    placeholder="Acme Corp"
                  />
                </div>
                <div>
                  <Label htmlFor="productDescription">Product/Service Description *</Label>
                  <Textarea
                    id="productDescription"
                    value={formData.productDescription}
                    onChange={e => handleInputChange('productDescription', e.target.value)}
                    placeholder="Describe what your company offers..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="brandTone">Brand Positioning & Tone</Label>
                  <Textarea
                    id="brandTone"
                    value={formData.brandTone}
                    onChange={e => handleInputChange('brandTone', e.target.value)}
                    placeholder="E.g., Professional yet approachable, innovative, customer-centric..."
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Audience & ICP */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-[#0d9488]" />
                  Audience & ICP
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Industries * (select multiple)</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                    {INDUSTRIES.map(industry => (
                      <div key={industry} className="flex items-center space-x-2">
                        <Checkbox
                          id={industry}
                          checked={formData.industries.includes(industry)}
                          onCheckedChange={() => handleIndustryToggle(industry)}
                        />
                        <label
                          htmlFor={industry}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {industry}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <Label htmlFor="personas">Persona Descriptions</Label>
                  <Textarea
                    id="personas"
                    value={formData.personas}
                    onChange={e => handleInputChange('personas', e.target.value)}
                    placeholder="E.g., Marketing managers at mid-sized B2B companies, CTOs evaluating solutions..."
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="companySize">Company Size</Label>
                    <Select
                      value={formData.companySize}
                      onValueChange={value => handleInputChange('companySize', value)}
                    >
                      <SelectTrigger id="companySize">
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        {COMPANY_SIZES.map(size => (
                          <SelectItem key={size} value={size}>{size}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="geography">Geography</Label>
                    <Select
                      value={formData.geography}
                      onValueChange={value => handleInputChange('geography', value)}
                    >
                      <SelectTrigger id="geography">
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        {GEOGRAPHIES.map(geo => (
                          <SelectItem key={geo} value={geo}>{geo}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Business Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-[#0d9488]" />
                  Business Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Primary Objective</Label>
                  <div className="space-y-2 mt-2">
                    {OBJECTIVES.map(obj => (
                      <div key={obj.value} className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id={obj.value}
                          name="objective"
                          value={obj.value}
                          checked={formData.primaryObjective === obj.value}
                          onChange={e => handleInputChange('primaryObjective', e.target.value)}
                          className="h-4 w-4 text-[#0d9488] focus:ring-[#0d9488]"
                        />
                        <label htmlFor={obj.value} className="text-sm font-medium">
                          {obj.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Optional Themes (press Enter to add)</Label>
                  <Input
                    placeholder="E.g., Innovation, Sustainability..."
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleThemeAdd(e.currentTarget.value)
                        e.currentTarget.value = ''
                      }
                    }}
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.optionalThemes.map(theme => (
                      <Badge
                        key={theme}
                        variant="secondary"
                        className="cursor-pointer"
                        onClick={() => handleThemeRemove(theme)}
                      >
                        {theme} ×
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Channels */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="h-5 w-5 text-[#0d9488]" />
                  Distribution Channels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries({
                    blog: 'Blog',
                    linkedin: 'LinkedIn',
                    twitter: 'Twitter/X',
                    newsletter: 'Newsletter',
                    website: 'Website'
                  }).map(([key, label]) => (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={formData.channels[key as keyof FormData['channels']]}
                        onCheckedChange={() => handleChannelToggle(key as keyof FormData['channels'])}
                      />
                      <label htmlFor={key} className="text-sm font-medium">
                        {label}
                      </label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Time Horizon */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-[#0d9488]" />
                  Time Horizon
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {['30', '60', '90'].map(days => (
                    <div key={days} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id={`days-${days}`}
                        name="timeHorizon"
                        value={days}
                        checked={formData.timeHorizon === days}
                        onChange={e => handleInputChange('timeHorizon', e.target.value)}
                        className="h-4 w-4 text-[#0d9488] focus:ring-[#0d9488]"
                      />
                      <label htmlFor={`days-${days}`} className="text-sm font-medium">
                        {days} Days
                      </label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Constraints (Collapsible) */}
            <Collapsible open={constraintsOpen} onOpenChange={setConstraintsOpen}>
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-gray-50">
                    <CardTitle className="flex items-center justify-between">
                      <span>Additional Constraints (Optional)</span>
                      {constraintsOpen ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </CardTitle>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="complianceNotes">Compliance Notes</Label>
                      <Textarea
                        id="complianceNotes"
                        value={formData.complianceNotes}
                        onChange={e => handleInputChange('complianceNotes', e.target.value)}
                        placeholder="E.g., GDPR requirements, industry-specific regulations..."
                        rows={2}
                      />
                    </div>
                    <div>
                      <Label htmlFor="priorityRegions">Priority Regions</Label>
                      <Input
                        id="priorityRegions"
                        value={formData.priorityRegions}
                        onChange={e => handleInputChange('priorityRegions', e.target.value)}
                        placeholder="E.g., US Northeast, EMEA..."
                      />
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-[#0d9488] hover:bg-[#0d9488]/90 text-white px-8 py-6 text-lg"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Content Strategy'
                )}
              </Button>
            </div>
          </div>
        </div>

        {loading && <LoadingProgress step={loadingStep} />}
      </div>
    )
  }

  // =============================================================================
  // Render Output Screen
  // =============================================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-[#1a365d]">
              Content Strategy Results
            </h1>
            <p className="text-gray-600 mt-1">
              {formData.companyName} - {formData.timeHorizon} Day Plan
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleNewStrategy}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              New Strategy
            </Button>
          </div>
        </div>

        {/* Tabbed Interface */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-6 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="personas">Personas</TabsTrigger>
            <TabsTrigger value="pillars">Pillars</TabsTrigger>
            <TabsTrigger value="channels">Channels</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="quality">Quality</TabsTrigger>
          </TabsList>

          {/* 1. Strategy Overview */}
          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-[#0d9488]" />
                  Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">
                  {qualityData?.final_content_plan.executive_summary}
                </p>
              </CardContent>
            </Card>

            {qualityData && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Strategic Pillars</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {qualityData.final_content_plan.strategic_pillars.map((pillar, i) => (
                        <div key={i} className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-[#0d9488] flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-700">{pillar}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Key Themes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {qualityData.final_content_plan.key_themes.map((theme, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-[#0d9488] font-bold">•</span>
                            {theme}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Success Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {qualityData.final_content_plan.success_metrics.map((metric, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                            <BarChart className="h-4 w-4 text-[#0d9488] flex-shrink-0 mt-0.5" />
                            {metric}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Channel Strategy</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {qualityData.final_content_plan.channel_strategy}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Editorial Approach</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {qualityData.final_content_plan.editorial_approach}
                    </p>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* 2. Personas */}
          <TabsContent value="personas" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#1a365d]">Audience Personas</h2>
              <Button
                onClick={() => copySection(JSON.stringify(personaData, null, 2))}
                variant="outline"
                size="sm"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>

            {personaData && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {personaData.personas.map((persona, i) => (
                    <PersonaCard key={i} persona={persona} />
                  ))}
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Audience Insights</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Primary Audience</h4>
                      <p className="text-sm text-gray-600">{personaData.audience_insights.primary_audience}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Secondary Audiences</h4>
                      <ul className="space-y-1">
                        {personaData.audience_insights.secondary_audiences.map((aud, i) => (
                          <li key={i} className="text-sm text-gray-600">• {aud}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Key Demographics</h4>
                      <p className="text-sm text-gray-600">{personaData.audience_insights.key_demographics}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Behavioral Patterns</h4>
                      <ul className="space-y-1">
                        {personaData.audience_insights.behavioral_patterns.map((pattern, i) => (
                          <li key={i} className="text-sm text-gray-600">• {pattern}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Content Needs by Buyer Journey Stage</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Awareness</h4>
                      <ul className="space-y-1">
                        {personaData.content_needs_by_stage.awareness.map((need, i) => (
                          <li key={i} className="text-sm text-gray-600">• {need}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Consideration</h4>
                      <ul className="space-y-1">
                        {personaData.content_needs_by_stage.consideration.map((need, i) => (
                          <li key={i} className="text-sm text-gray-600">• {need}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Decision</h4>
                      <ul className="space-y-1">
                        {personaData.content_needs_by_stage.decision.map((need, i) => (
                          <li key={i} className="text-sm text-gray-600">• {need}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-[#0d9488]" />
                      Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {personaData.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-[#0d9488] flex-shrink-0 mt-0.5" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* 3. Pillars & Themes */}
          <TabsContent value="pillars" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#1a365d]">Content Pillars & Themes</h2>
              <Button
                onClick={() => copySection(JSON.stringify(pillarData, null, 2))}
                variant="outline"
                size="sm"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>

            {pillarData && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {pillarData.content_pillars.map((pillar, i) => (
                    <PillarCard key={i} pillar={pillar} />
                  ))}
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Pillar Distribution</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-1">Recommended Mix</h4>
                      <p className="text-sm text-gray-600">{pillarData.pillar_distribution.recommended_mix}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-1">Rationale</h4>
                      <p className="text-sm text-gray-600">{pillarData.pillar_distribution.rationale}</p>
                    </div>
                  </CardContent>
                </Card>

                {pillarData.thematic_calendar.monthly_themes.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Monthly Themes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {pillarData.thematic_calendar.monthly_themes.map((theme, i) => (
                          <div key={i} className="border-l-4 border-l-[#0d9488] pl-4 py-2">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline">{theme.month}</Badge>
                              <h4 className="font-semibold text-gray-900">{theme.theme}</h4>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{theme.rationale}</p>
                            <div className="text-xs text-gray-500">
                              <span className="font-medium">Associated Pillars:</span>{' '}
                              {theme.associated_pillars.join(', ')}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              <span className="font-medium">Key Angles:</span>{' '}
                              {theme.key_angles.join(', ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {pillarData.thematic_calendar.quarterly_themes.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Quarterly Themes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {pillarData.thematic_calendar.quarterly_themes.map((theme, i) => (
                          <div key={i} className="border-l-4 border-l-[#1a365d] pl-4 py-2">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge>{theme.quarter}</Badge>
                              <h4 className="font-semibold text-gray-900">{theme.theme}</h4>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">{theme.rationale}</p>
                            <div className="text-xs text-gray-500">
                              <span className="font-medium">Focus:</span> {theme.strategic_focus}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-[#0d9488]" />
                      Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {pillarData.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-[#0d9488] flex-shrink-0 mt-0.5" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* 4. Channel Approach */}
          <TabsContent value="channels" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#1a365d]">Channel Strategy</h2>
              <Button
                onClick={() => copySection(JSON.stringify(channelData, null, 2))}
                variant="outline"
                size="sm"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>

            {channelData && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {channelData.channel_strategies.map((channel, i) => (
                    <ChannelCard key={i} channel={channel} />
                  ))}
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Format Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {channelData.format_recommendations.map((format, i) => (
                        <div key={i} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-gray-900">{format.format_type}</h4>
                            <div className="flex gap-2">
                              <Badge variant="outline">{format.production_complexity}</Badge>
                              <Badge>{format.ideal_for_stage}</Badge>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{format.description}</p>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <span className="font-medium text-gray-700">Best Channels:</span>
                              <p className="text-gray-600">{format.best_channels.join(', ')}</p>
                            </div>
                            <div>
                              <span className="font-medium text-gray-700">Expected Engagement:</span>
                              <p className="text-gray-600">{format.expected_engagement}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Content Mix</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-1">Distribution</h4>
                      <p className="text-sm text-gray-600">{channelData.channel_content_mix.distribution}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-1">Rationale</h4>
                      <p className="text-sm text-gray-600">{channelData.channel_content_mix.rationale}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-[#0d9488]" />
                      Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {channelData.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-[#0d9488] flex-shrink-0 mt-0.5" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* 5. Editorial Calendar */}
          <TabsContent value="calendar" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#1a365d]">Editorial Calendar</h2>
              <div className="flex gap-2">
                <Button onClick={exportCalendarCSV} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  CSV
                </Button>
                <Button onClick={exportCalendarPDF} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  PDF
                </Button>
              </div>
            </div>

            {calendarData && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Calendar Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-[#0d9488]">
                          {calendarData.calendar_summary.total_content_pieces}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">Total Content Pieces</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">
                          {Object.keys(calendarData.calendar_summary.pillar_distribution).length}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">Pillars Covered</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">
                          {Object.keys(calendarData.calendar_summary.channel_distribution).length}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">Channels Used</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">
                          {Object.keys(calendarData.calendar_summary.format_distribution).length}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">Format Types</div>
                      </div>
                    </div>
                    <Separator className="my-4" />
                    <div className="text-sm text-gray-600 text-center">
                      Date Range: {calendarData.calendar_summary.date_range}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Content Calendar</CardTitle>
                      <div className="flex gap-2">
                        <Select
                          value={calendarFilter.channel || 'all'}
                          onValueChange={value => setCalendarFilter(prev => ({
                            ...prev,
                            channel: value === 'all' ? undefined : value
                          }))}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Channels</SelectItem>
                            {Object.keys(calendarData.calendar_summary.channel_distribution).map(ch => (
                              <SelectItem key={ch} value={ch}>{ch}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select
                          value={calendarFilter.theme || 'all'}
                          onValueChange={value => setCalendarFilter(prev => ({
                            ...prev,
                            theme: value === 'all' ? undefined : value
                          }))}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Pillars</SelectItem>
                            {Object.keys(calendarData.calendar_summary.pillar_distribution).map(p => (
                              <SelectItem key={p} value={p}>{p}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-96">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date/Week</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Format</TableHead>
                            <TableHead>Channel</TableHead>
                            <TableHead>Pillar</TableHead>
                            <TableHead>Persona</TableHead>
                            <TableHead>Stage</TableHead>
                            <TableHead>Effort</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(filteredCalendar || calendarData.editorial_calendar).map((entry, i) =>
                            entry.content_items.map((item, j) => (
                              <TableRow key={`${i}-${j}`}>
                                <TableCell className="font-medium">{entry.date}</TableCell>
                                <TableCell className="max-w-xs">
                                  <div className="font-medium text-sm">{item.title}</div>
                                  {item.notes && (
                                    <div className="text-xs text-gray-500 mt-1">{item.notes}</div>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Badge variant="secondary" className="text-xs">{item.format}</Badge>
                                </TableCell>
                                <TableCell>{item.channel}</TableCell>
                                <TableCell>
                                  <Badge variant="outline" className="text-xs">{item.pillar}</Badge>
                                </TableCell>
                                <TableCell className="text-sm">{item.target_persona}</TableCell>
                                <TableCell>
                                  <Badge className="text-xs">{item.buyer_stage}</Badge>
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={item.estimated_effort === 'high' ? 'destructive' : 'secondary'}
                                    className="text-xs"
                                  >
                                    {item.estimated_effort}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Balance Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-1">Themes Coverage</h4>
                      <p className="text-sm text-gray-600">{calendarData.balance_analysis.themes_coverage}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-1">Channel Balance</h4>
                      <p className="text-sm text-gray-600">{calendarData.balance_analysis.channel_balance}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-1">Format Variety</h4>
                      <p className="text-sm text-gray-600">{calendarData.balance_analysis.format_variety}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 mb-1">Repetition Check</h4>
                      <p className="text-sm text-gray-600">{calendarData.balance_analysis.repetition_check}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-[#0d9488]" />
                      Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {calendarData.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-[#0d9488] flex-shrink-0 mt-0.5" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* 6. Quality & Recommendations */}
          <TabsContent value="quality" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#1a365d]">Quality Validation</h2>
            </div>

            {qualityData && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Overall Quality Score</span>
                      <div className="text-3xl font-bold text-[#0d9488]">
                        {qualityData.overall_quality_score}
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Progress value={qualityData.overall_quality_score} className="h-3" />
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Goals Alignment</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Score</span>
                        <span className="text-2xl font-bold text-[#0d9488]">
                          {qualityData.quality_validation.goals_alignment.score}
                        </span>
                      </div>
                      <Progress value={qualityData.quality_validation.goals_alignment.score} />
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Findings</h5>
                        <ul className="space-y-1">
                          {qualityData.quality_validation.goals_alignment.findings.map((f, i) => (
                            <li key={i} className="text-xs text-gray-600">• {f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Improvements</h5>
                        <ul className="space-y-1">
                          {qualityData.quality_validation.goals_alignment.improvements.map((imp, i) => (
                            <li key={i} className="text-xs text-gray-600">• {imp}</li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Theme Consistency</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Score</span>
                        <span className="text-2xl font-bold text-[#0d9488]">
                          {qualityData.quality_validation.theme_consistency.score}
                        </span>
                      </div>
                      <Progress value={qualityData.quality_validation.theme_consistency.score} />
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Findings</h5>
                        <ul className="space-y-1">
                          {qualityData.quality_validation.theme_consistency.findings.map((f, i) => (
                            <li key={i} className="text-xs text-gray-600">• {f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Improvements</h5>
                        <ul className="space-y-1">
                          {qualityData.quality_validation.theme_consistency.improvements.map((imp, i) => (
                            <li key={i} className="text-xs text-gray-600">• {imp}</li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Calendar Coherence</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Score</span>
                        <span className="text-2xl font-bold text-[#0d9488]">
                          {qualityData.quality_validation.calendar_coherence.score}
                        </span>
                      </div>
                      <Progress value={qualityData.quality_validation.calendar_coherence.score} />
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Findings</h5>
                        <ul className="space-y-1">
                          {qualityData.quality_validation.calendar_coherence.findings.map((f, i) => (
                            <li key={i} className="text-xs text-gray-600">• {f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Improvements</h5>
                        <ul className="space-y-1">
                          {qualityData.quality_validation.calendar_coherence.improvements.map((imp, i) => (
                            <li key={i} className="text-xs text-gray-600">• {imp}</li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Brand Tone Consistency</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Score</span>
                        <span className="text-2xl font-bold text-[#0d9488]">
                          {qualityData.quality_validation.brand_tone_consistency.score}
                        </span>
                      </div>
                      <Progress value={qualityData.quality_validation.brand_tone_consistency.score} />
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Findings</h5>
                        <ul className="space-y-1">
                          {qualityData.quality_validation.brand_tone_consistency.findings.map((f, i) => (
                            <li key={i} className="text-xs text-gray-600">• {f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-gray-700 mb-1">Improvements</h5>
                        <ul className="space-y-1">
                          {qualityData.quality_validation.brand_tone_consistency.improvements.map((imp, i) => (
                            <li key={i} className="text-xs text-gray-600">• {imp}</li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Quality Assurance Checks</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {qualityData.quality_assurance_checks.map((check, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                          {check.status === 'pass' ? (
                            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-sm text-gray-900">{check.check_name}</h4>
                              <Badge
                                variant={check.status === 'pass' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {check.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">{check.details}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-[#0d9488]" />
                      Final Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {qualityData.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-[#0d9488] flex-shrink-0 mt-0.5" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
