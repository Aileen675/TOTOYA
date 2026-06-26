import { useEffect, useState, useCallback, useMemo } from 'react'
import { api, errMsg } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { useNotify } from '../../context/NotifyContext'
import { useConfirm } from '../../context/ConfirmContext'
import { parseScoreLevels } from '../../lib/format'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import FileInput from '../../components/ui/FileInput'
import Card, { CardBody } from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import ProgressBar from '../../components/ui/ProgressBar'
import Icon from '../../components/icons/Icon'
import { Loading } from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'

const blankAssessment = () => ({
  self_score: null,
  self_data: '',
  evidence_file: '',
  evidence_url: '',
  status: 'draft',
  _saving: false
})

export default function SelfAssessmentView() {
  const { user } = useAuth()
  const notify = useNotify()
  const confirm = useConfirm()

  const [loading, setLoading] = useState(true)
  const [submittingAll, setSubmittingAll] = useState(false)
  const [period, setPeriod] = useState(null)
  const [indicators, setIndicators] = useState([])
  const [assessments, setAssessments] = useState({})
  const [expanded, setExpanded] = useState({})

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const { data: actData } = await api.get('/evaluations?is_active=true')
      const activePeriod = (actData.data || [])[0]
      if (!activePeriod) {
        setPeriod(null)
        setIndicators([])
        setAssessments({})
        return
      }
      setPeriod(activePeriod)

      const { data: indData } = await api.get(`/indicators/period/${activePeriod.id}`)
      const inds = indData.data || []
      setIndicators(inds)

      // เตรียมฟอร์มเปล่าสำหรับทุกตัวชี้วัด
      const map = {}
      inds.forEach((ind) => { map[ind.id] = blankAssessment() })

      // โหลดคำตอบเดิม
      const { data: saData } = await api.get(`/self-assessments/${user.id}`)
      const existing = saData.data || []
      existing.forEach((sa) => {
        if (map[sa.indicator_id]) {
          map[sa.indicator_id] = {
            ...map[sa.indicator_id],
            self_score: sa.self_score,
            self_data: sa.self_data || '',
            evidence_file: sa.evidence_file || '',
            evidence_url: sa.evidence_url || '',
            status: sa.status || 'draft'
          }
        }
      })
      setAssessments(map)

      // เปิดทุกหัวข้อเริ่มต้น
      const topics = {}
      inds.forEach((ind) => { topics[ind.topic_title || 'ไม่ระบุหัวข้อ'] = true })
      setExpanded(topics)
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setLoading(false)
    }
  }, [user.id, notify])

  useEffect(() => { fetchData() }, [fetchData])

  // ===== จัดกลุ่มตามหัวข้อ =====
  const grouped = useMemo(() => {
    const groups = {}
    indicators.forEach((ind) => {
      const title = ind.topic_title || 'ไม่ระบุหัวข้อ'
      ;(groups[title] ||= []).push(ind)
    })
    return groups
  }, [indicators])

  const completedCount = (group) => group.filter((ind) => assessments[ind.id]?.status === 'submitted').length

  // นับตัวชี้วัดที่กรอก self_score แล้ว
  const filledCount = useMemo(
    () => indicators.filter((ind) => {
      const v = assessments[ind.id]?.self_score
      return v !== null && v !== undefined && v !== ''
    }).length,
    [indicators, assessments]
  )

  const progress = indicators.length ? Math.round((filledCount / indicators.length) * 100) : 0

  // ===== แก้ไขฟอร์ม =====
  const setField = (indId, field, value) =>
    setAssessments((m) => ({ ...m, [indId]: { ...m[indId], [field]: value } }))

  const setSaving = (indId, value) =>
    setAssessments((m) => ({ ...m, [indId]: { ...m[indId], _saving: value } }))

  // ===== บันทึก (ตัวชี้วัดเดียว) =====
  const saveOne = async (ind, status) => {
    const a = assessments[ind.id]
    await api.post('/self-assessments', {
      indicator_id: ind.id,
      self_score: a.self_score,
      self_data: a.self_data,
      evidence_file: a.evidence_file,
      evidence_url: a.evidence_url,
      status
    })
  }

  const saveDraft = async (ind) => {
    setSaving(ind.id, true)
    try {
      await saveOne(ind, 'draft')
      setAssessments((m) => ({ ...m, [ind.id]: { ...m[ind.id], status: 'draft' } }))
      notify.success('บันทึกฉบับร่างสำเร็จ')
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setSaving(ind.id, false)
    }
  }

  const submitOne = async (ind) => {
    const ok = await confirm({
      title: 'ส่งผลการประเมิน',
      message: `ต้องการส่งผลการประเมินตัวชี้วัด "${ind.name}" หรือไม่? เมื่อส่งแล้วจะถือว่าเป็นการยืนยันผล`,
      confirmText: 'ส่งผล',
      danger: true
    })
    if (!ok) return
    setSaving(ind.id, true)
    try {
      await saveOne(ind, 'submitted')
      setAssessments((m) => ({ ...m, [ind.id]: { ...m[ind.id], status: 'submitted' } }))
      notify.success('ส่งผลการประเมินสำเร็จ')
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setSaving(ind.id, false)
    }
  }

  // ===== ส่งผลทั้งหมด =====
  const submitAll = async () => {
    if (!indicators.length) return
    const ok = await confirm({
      title: 'ส่งผลการประเมินทั้งหมด',
      message: 'ต้องการส่งผลการประเมินตนเองทุกตัวชี้วัดหรือไม่? เมื่อส่งแล้วจะถือว่าเป็นการยืนยันผล',
      confirmText: 'ส่งผลทั้งหมด',
      danger: true
    })
    if (!ok) return
    setSubmittingAll(true)
    try {
      for (const ind of indicators) {
        await saveOne(ind, 'submitted')
      }
      setAssessments((m) => {
        const next = { ...m }
        indicators.forEach((ind) => { next[ind.id] = { ...next[ind.id], status: 'submitted' } })
        return next
      })
      notify.success('ส่งผลการประเมินทั้งหมดสำเร็จ')
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setSubmittingAll(false)
    }
  }

  const toggleTopic = (title) => setExpanded((e) => ({ ...e, [title]: !e[title] }))

  if (loading) return <div className="page"><Loading text="กำลังโหลดข้อมูลการประเมิน..." /></div>

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title gradient-text">ประเมินตนเอง</h1>
          <div className="page-sub">เพิ่มข้อมูล หลักฐาน และกรอกคะแนนประเมินตนเองในแต่ละตัวชี้วัด</div>
        </div>
        {period && indicators.length > 0 && (
          <Button variant="success" icon="send" loading={submittingAll} onClick={submitAll}>
            ส่งผลการประเมินทั้งหมด
          </Button>
        )}
      </div>

      {!period ? (
        <Card>
          <CardBody>
            <EmptyState icon="clock" title="ยังไม่มีรอบประเมินที่เปิดอยู่" subtitle="รอฝ่ายบุคลากรเปิดรอบการประเมิน" />
          </CardBody>
        </Card>
      ) : indicators.length === 0 ? (
        <Card>
          <CardBody>
            <EmptyState icon="clipboard" title="ยังไม่มีตัวชี้วัด" subtitle="รอฝ่ายบุคลากรเพิ่มหัวข้อและตัวชี้วัดในรอบประเมินนี้" />
          </CardBody>
        </Card>
      ) : (
        <>
          <Card className="mb-16">
            <CardBody>
              <div className="flex between center wrap gap-12 mb-8">
                <div style={{ fontWeight: 600 }}>{period.title}</div>
                <span className="muted">กรอกคะแนนแล้ว {filledCount}/{indicators.length} ตัวชี้วัด</span>
              </div>
              <ProgressBar value={progress} large showLabel />
            </CardBody>
          </Card>

          <div className="col gap-16">
            {Object.entries(grouped).map(([title, group]) => {
              const isOpen = expanded[title]
              return (
                <Card key={title}>
                  <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => toggleTopic(title)}>
                    <div className="flex center gap-12" style={{ minWidth: 0 }}>
                      <div className="stat-icon" style={{ width: 38, height: 38, background: 'color-mix(in srgb, var(--primary) 16%, transparent)', color: 'var(--primary)' }}>
                        <Icon name="folder" size={18} />
                      </div>
                      <div className="card-title" style={{ minWidth: 0 }}>{title}</div>
                      <Chip color="secondary">{completedCount(group)}/{group.length}</Chip>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={isOpen ? 'chevron-up' : 'chevron-down'}
                      onClick={(e) => { e.stopPropagation(); toggleTopic(title) }}
                    />
                  </div>

                  {isOpen && (
                    <CardBody>
                      <div className="col gap-16">
                        {group.map((ind) => {
                          const a = assessments[ind.id] || blankAssessment()
                          const submitted = a.status === 'submitted'
                          const levels = parseScoreLevels(ind.score_levels)
                          const showFile = ind.evidence_type === 'file' || ind.evidence_type === 'both'
                          const showUrl = ind.evidence_type === 'url' || ind.evidence_type === 'both'
                          return (
                            <div
                              key={ind.id}
                              style={{
                                padding: 16,
                                border: '1px solid',
                                borderRadius: 'var(--radius-sm)',
                                borderColor: submitted ? 'var(--success)' : 'var(--border)'
                              }}
                            >
                              <div className="flex between center wrap gap-8 mb-8">
                                <div className="flex center gap-8" style={{ minWidth: 0 }}>
                                  <Icon
                                    name={submitted ? 'check-circle' : 'clipboard'}
                                    size={18}
                                    style={{ color: submitted ? 'var(--success)' : 'var(--text-muted)' }}
                                  />
                                  <span style={{ fontWeight: 600 }}>{ind.name}</span>
                                </div>
                                <div className="flex center gap-8 wrap">
                                  <Chip color="primary">น้ำหนัก {ind.weight}</Chip>
                                  <Chip color={ind.score_type === 'scale' ? 'info' : 'secondary'}>
                                    {ind.score_type === 'scale' ? 'สเกล 1-4' : 'มี/ไม่มี'}
                                  </Chip>
                                  {submitted && <Chip color="success" dot>ส่งแล้ว</Chip>}
                                </div>
                              </div>

                              {ind.description && (
                                <div className="faint mb-12" style={{ fontSize: 13 }}>{ind.description}</div>
                              )}

                              {/* คะแนนประเมินตนเอง */}
                              <div className="mb-12">
                                <div className="field-label mb-8">คะแนนประเมินตนเอง</div>
                                {ind.score_type === 'scale' ? (
                                  <div className="score-opts">
                                    {[1, 2, 3, 4].map((n) => (
                                      <div
                                        key={n}
                                        className={`score-opt ${a.self_score === n ? 'selected' : ''}`}
                                        onClick={() => setField(ind.id, 'self_score', n)}
                                      >
                                        <span className="score-num">{n}</span>
                                        <span style={{ fontSize: 12.5 }}>{levels[n - 1]}</span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="score-opts">
                                    {[{ v: 0, label: 'ไม่มี' }, { v: 1, label: 'มี' }].map((opt) => (
                                      <div
                                        key={opt.v}
                                        className={`score-opt ${a.self_score === opt.v ? 'selected' : ''}`}
                                        onClick={() => setField(ind.id, 'self_score', opt.v)}
                                      >
                                        <span className="score-num">{opt.v}</span>
                                        <span style={{ fontSize: 12.5 }}>{opt.label}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* ข้อมูล / คำอธิบาย */}
                              <Textarea
                                label="ข้อมูลเพิ่มเติม / รายละเอียด"
                                value={a.self_data}
                                onChange={(v) => setField(ind.id, 'self_data', v)}
                                rows={2}
                              />

                              {/* หลักฐาน */}
                              {(showFile || showUrl) && (
                                <div className="grid grid-2 mt-8">
                                  {showFile && (
                                    <FileInput
                                      label="แนบไฟล์หลักฐาน (PDF/รูปภาพ)"
                                      value={a.evidence_file}
                                      onChange={(path) => setField(ind.id, 'evidence_file', path || '')}
                                      onError={(msg) => notify.error(msg)}
                                    />
                                  )}
                                  {showUrl && (
                                    <Input
                                      label="URL หลักฐาน"
                                      icon="link"
                                      placeholder="https://..."
                                      value={a.evidence_url}
                                      onChange={(v) => setField(ind.id, 'evidence_url', v)}
                                    />
                                  )}
                                </div>
                              )}

                              <div className="flex gap-8 mt-12" style={{ justifyContent: 'flex-end' }}>
                                <Button size="sm" variant="soft" icon="save" loading={a._saving} onClick={() => saveDraft(ind)}>
                                  บันทึกฉบับร่าง
                                </Button>
                                <Button size="sm" variant="success" icon="send" loading={a._saving} onClick={() => submitOne(ind)}>
                                  ส่งผลการประเมิน
                                </Button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </CardBody>
                  )}
                </Card>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
