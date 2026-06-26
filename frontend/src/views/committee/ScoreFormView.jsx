import { useEffect, useState, useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { useConfirm } from '../../context/ConfirmContext'
import { parseScoreLevels, gradeOf } from '../../lib/format'
import Button from '../../components/ui/Button'
import Textarea from '../../components/ui/Textarea'
import Card, { CardBody, CardHeader } from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import Icon from '../../components/icons/Icon'
import { Loading } from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import SignaturePad from '../../components/SignaturePad'

const hasScore = (v) => v !== null && v !== undefined && v !== ''

export default function ScoreFormView() {
  const { assignmentId } = useParams()
  const nav = useNavigate()
  const notify = useNotify()
  const confirm = useConfirm()

  const [items, setItems] = useState([])
  const [scores, setScores] = useState({}) // { [indicator_id]: { score, comment } }
  const [savingRow, setSavingRow] = useState(null) // indicator_id ที่กำลังบันทึก
  const [overallComment, setOverallComment] = useState('')
  const [signature, setSignature] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submittedAt, setSubmittedAt] = useState(null)
  const [totalScore, setTotalScore] = useState(null)
  const [savedSignature, setSavedSignature] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [unsubmitting, setUnsubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/scores/assignment/${assignmentId}`)
      const rows = data.data || []
      setItems(rows)
      const map = {}
      rows.forEach((it) => { map[it.indicator_id] = { score: it.score, comment: it.comment || '' } })
      setScores(map)
    } catch (e) {
      notify.error(errMsg(e))
    }

    // ผลที่ส่งแล้ว (อาจ 404 ถ้ายังไม่ส่ง → ถือว่ายังไม่ส่ง, จับ error เงียบ)
    try {
      const { data } = await api.get(`/scores/result/${assignmentId}`)
      const result = data.data
      if (result) {
        setOverallComment(result.overall_comment || '')
        setSignature(result.signature_image || '')
        setSavedSignature(result.signature_image || '')
        setSubmitted(result.is_submitted === true)
        setSubmittedAt(result.submitted_at || null)
        setTotalScore(result.total_score ?? null)
      }
    } catch {
      // ยังไม่มีผล → ยังไม่ส่ง (เงียบ)
    }

    setLoading(false)
  }, [assignmentId, notify])

  useEffect(() => { load() }, [load])

  // จัดกลุ่มตาม topic_title (เรียงตาม topic_sort_order)
  const grouped = useMemo(() => {
    const groups = []
    const byTitle = {}
    items.forEach((it) => {
      const title = it.topic_title || 'ไม่ระบุ'
      if (!byTitle[title]) { byTitle[title] = { title, sort: it.topic_sort_order ?? 0, rows: [] }; groups.push(byTitle[title]) }
      byTitle[title].rows.push(it)
    })
    return groups.sort((a, b) => a.sort - b.sort)
  }, [items])

  // คะแนนถ่วงน้ำหนักโดยประมาณ sum(score*weight)/sum(weight)
  const weighted = useMemo(() => {
    let sw = 0, sumW = 0
    items.forEach((it) => {
      const s = scores[it.indicator_id]?.score
      const w = Number(it.weight) || 0
      if (hasScore(s)) { sw += Number(s) * w; sumW += w }
    })
    return sumW > 0 ? sw / sumW : 0
  }, [items, scores])

  const scoredCount = useMemo(
    () => items.filter((it) => hasScore(scores[it.indicator_id]?.score)).length,
    [items, scores]
  )

  const setRow = (indicatorId, patch) =>
    setScores((m) => ({ ...m, [indicatorId]: { ...m[indicatorId], ...patch } }))

  // ---- บันทึกคะแนนรายตัว ----
  const saveScore = async (indicatorId) => {
    setSavingRow(indicatorId)
    try {
      const row = scores[indicatorId] || {}
      await api.post('/scores', {
        assignment_id: assignmentId,
        indicator_id: indicatorId,
        score: row.score,
        comment: row.comment || ''
      })
      notify.success('บันทึกคะแนนสำเร็จ')
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setSavingRow(null)
    }
  }

  // ---- ส่งผลการประเมิน ----
  const submit = async () => {
    // ต้องให้คะแนนครบ + มีลายเซ็นก่อนส่ง
    const missing = items.filter((it) => !hasScore(scores[it.indicator_id]?.score))
    if (missing.length) {
      notify.error(`กรุณาให้คะแนนให้ครบทุกตัวชี้วัด (ขาดอีก ${missing.length} รายการ)`)
      return
    }
    if (!signature) {
      notify.error('กรุณาลงลายเซ็นก่อนส่งผลการประเมิน')
      return
    }
    const ok = await confirm({
      title: 'ส่งผลการประเมิน',
      message: 'ยืนยันการส่งผลการประเมิน? หลังจากส่งแล้วจะอยู่ในโหมดอ่านอย่างเดียว (สามารถยกเลิกการลงนามเพื่อแก้ไขได้ภายหลัง)',
      confirmText: 'ส่งผล',
      danger: true
    })
    if (!ok) return
    setSubmitting(true)
    try {
      // flush คะแนนทุกตัวลง DB ก่อน (กันกรณีผู้ใช้เลือกคะแนนแต่ยังไม่กดบันทึกรายแถว
      // → backend คำนวณคะแนนรวมจากตาราง committee_scores จึงต้องให้ DB ตรงกับที่เห็นบนจอ)
      await Promise.all(items.map((it) => api.post('/scores', {
        assignment_id: assignmentId,
        indicator_id: it.indicator_id,
        score: scores[it.indicator_id]?.score,
        comment: scores[it.indicator_id]?.comment || ''
      })))
      await api.post(`/scores/submit/${assignmentId}`, {
        overall_comment: overallComment,
        signature_image: signature
      })
      notify.success('ส่งผลการประเมินสำเร็จ!')
      nav('/committee/evaluations')
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setSubmitting(false)
    }
  }

  // ---- ยกเลิกการลงนาม (กลับมาแก้ไขได้) ----
  const unsubmit = async () => {
    const ok = await confirm({
      title: 'ยกเลิกการลงนาม',
      message: 'ต้องการยกเลิกการลงนามเพื่อกลับมาแก้ไขผลการประเมินหรือไม่?',
      confirmText: 'ยกเลิกการลงนาม',
      danger: true
    })
    if (!ok) return
    setUnsubmitting(true)
    try {
      await api.post(`/scores/unsubmit/${assignmentId}`)
      notify.success('ยกเลิกการลงนามแล้ว สามารถแก้ไขได้')
      await load()
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setUnsubmitting(false)
    }
  }

  if (loading) return <div className="page"><Loading text="กำลังโหลดแบบประเมิน..." /></div>

  const grade = gradeOf(weighted)

  return (
    <div className="page">
      <div className="page-head">
        <div className="flex center gap-12">
          <Button variant="ghost" icon="arrow-left" onClick={() => nav('/committee/evaluations')} title="กลับ" />
          <div>
            <h1 className="page-title">{submitted ? 'ผลการประเมิน' : 'แบบประเมิน'}</h1>
            <div className="page-sub">
              {submitted ? 'ดูรายละเอียดผลการประเมินที่บันทึกไว้' : 'ให้คะแนนผู้รับการประเมินตามตัวชี้วัด'}
            </div>
          </div>
        </div>
        {submitted && (
          <Button variant="warning" icon="undo" loading={unsubmitting} onClick={unsubmit}>ยกเลิกการลงนาม</Button>
        )}
      </div>

      {submitted && (
        <div className="chip chip-success full mb-16" style={{ justifyContent: 'flex-start', padding: '10px 14px' }}>
          <Icon name="check-circle" size={16} />
          การประเมินนี้ส่งผลเรียบร้อยแล้ว — แสดงผลแบบอ่านอย่างเดียว
          {submittedAt && (
            <span className="faint" style={{ marginLeft: 6 }}>
              (ส่งเมื่อ {new Date(submittedAt).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })})
            </span>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <Card><CardBody><EmptyState icon="clipboard" title="ไม่พบตัวชี้วัด" subtitle="ยังไม่มีตัวชี้วัดสำหรับการประเมินนี้" /></CardBody></Card>
      ) : (
        <>
          {/* สรุปความคืบหน้า + คะแนนถ่วงน้ำหนัก */}
          <Card className="mb-16">
            <CardBody>
              <div className="flex center gap-24 wrap">
                <div>
                  <div className="faint" style={{ fontSize: 12.5 }}>ให้คะแนนแล้ว</div>
                  <div style={{ fontWeight: 800, fontSize: 20 }}>{scoredCount} / {items.length} ตัวชี้วัด</div>
                </div>
                <div>
                  <div className="faint" style={{ fontSize: 12.5 }}>คะแนนถ่วงน้ำหนัก (โดยประมาณ)</div>
                  <div className="flex center gap-8">
                    <span style={{ fontWeight: 800, fontSize: 20 }}>{weighted.toFixed(2)}</span>
                    <Chip color={grade.color} dot>{grade.label}</Chip>
                  </div>
                </div>
                {submitted && totalScore != null && (
                  <div>
                    <div className="faint" style={{ fontSize: 12.5 }}>คะแนนรวมที่บันทึก</div>
                    <div style={{ fontWeight: 800, fontSize: 20 }}>{Number(totalScore).toFixed(2)}</div>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* รายการตัวชี้วัด จัดกลุ่มตาม topic */}
          <div className="col gap-16">
            {grouped.map((group) => (
              <Card key={group.title}>
                <CardHeader title={
                  <span className="flex center gap-8"><Icon name="folder" size={18} /> {group.title}</span>
                } />
                <CardBody>
                  <div className="col gap-16">
                    {group.rows.map((item) => {
                      const row = scores[item.indicator_id] || {}
                      const levels = parseScoreLevels(item.score_levels)
                      const isScale = item.score_type === 'scale'
                      return (
                        <div key={item.indicator_id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 14 }}>
                          <div className="flex between center wrap gap-8 mb-8">
                            <span style={{ fontWeight: 600 }}>{item.indicator_name}</span>
                            <div className="flex center gap-8">
                              <Chip color="primary">น้ำหนัก {item.weight}</Chip>
                              <Chip color={isScale ? 'secondary' : 'accent'}>{isScale ? 'สเกล 1-4' : 'มี/ไม่มี'}</Chip>
                            </div>
                          </div>
                          {item.indicator_desc && (
                            <div className="faint" style={{ fontSize: 12.5, marginBottom: 10 }}>{item.indicator_desc}</div>
                          )}

                          {/* ส่วนที่ 1: คะแนนที่ผู้รับประเมินตนเอง (อ่านอย่างเดียว) */}
                          {hasScore(item.self_score) && (
                            <div className="chip chip-info full mb-12" style={{ justifyContent: 'flex-start', padding: '10px 14px', display: 'block' }}>
                              <div className="flex center gap-8 wrap">
                                <Icon name="user" size={14} />
                                <strong>คะแนนประเมินตนเอง:</strong> {item.self_score}
                                {item.self_data && <span className="muted">| ข้อมูล: {item.self_data}</span>}
                              </div>
                              {item.evidence_file && (
                                <div className="flex center gap-8 mt-8">
                                  <Icon name="file" size={14} />
                                  <a className="link" href={item.evidence_file} target="_blank" rel="noreferrer">ดูไฟล์หลักฐาน</a>
                                </div>
                              )}
                              {item.evidence_url && (
                                <div className="flex center gap-8 mt-8">
                                  <Icon name="link" size={14} />
                                  <a className="link" href={item.evidence_url} target="_blank" rel="noreferrer" style={{ wordBreak: 'break-all' }}>{item.evidence_url}</a>
                                </div>
                              )}
                            </div>
                          )}

                          {/* ส่วนที่ 2: คะแนนจากกรรมการ */}
                          <div className="mb-12">
                            <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 8 }}>คะแนนจากกรรมการ</div>
                            {isScale ? (
                              <div className="score-opts">
                                {levels.map((lv, i) => {
                                  const val = i + 1
                                  const selected = Number(row.score) === val
                                  return (
                                    <div
                                      key={i}
                                      className={`score-opt${selected ? ' selected' : ''}`}
                                      onClick={() => { if (!submitted) setRow(item.indicator_id, { score: val }) }}
                                      style={{ cursor: submitted ? 'default' : 'pointer', opacity: submitted && !selected ? 0.6 : 1 }}
                                    >
                                      <span className="score-num">{val}</span>
                                      <span>{lv}</span>
                                    </div>
                                  )
                                })}
                              </div>
                            ) : (
                              <div className="flex gap-8">
                                {[{ v: 0, label: 'ไม่มี', icon: 'x', variant: 'danger' }, { v: 1, label: 'มี', icon: 'check', variant: 'success' }].map((opt) => {
                                  const selected = Number(row.score) === opt.v
                                  return (
                                    <Button
                                      key={opt.v}
                                      size="sm"
                                      variant={selected ? opt.variant : 'soft'}
                                      icon={opt.icon}
                                      disabled={submitted}
                                      onClick={() => setRow(item.indicator_id, { score: opt.v })}
                                    >{opt.label}</Button>
                                  )
                                })}
                              </div>
                            )}
                          </div>

                          <Textarea
                            label="ความคิดเห็น"
                            value={row.comment || ''}
                            onChange={(v) => setRow(item.indicator_id, { comment: v })}
                            rows={2}
                          />

                          {!submitted && (
                            <div className="flex" style={{ justifyContent: 'flex-end' }}>
                              <Button
                                size="sm"
                                variant="soft"
                                icon="save"
                                loading={savingRow === item.indicator_id}
                                onClick={() => saveScore(item.indicator_id)}
                              >บันทึก</Button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {/* สรุปและลงนาม */}
          <Card className="mt-16">
            <CardHeader title={
              <span className="flex center gap-8"><Icon name="signature" size={18} /> สรุปและลงนาม</span>
            } />
            <CardBody>
              {submitted ? (
                <>
                  <div className="mb-16">
                    <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 6 }}>ความคิดเห็นสรุป</div>
                    <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
                      {overallComment || <span className="faint">(ไม่มีความคิดเห็น)</span>}
                    </div>
                  </div>
                  {savedSignature && (
                    <div className="mb-16">
                      <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 6 }}>ลายเซ็น</div>
                      <div style={{ border: '1.5px dashed var(--border)', borderRadius: 'var(--radius)', background: '#fff', padding: 8, display: 'inline-block' }}>
                        <img src={savedSignature} alt="ลายเซ็น" style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />
                      </div>
                    </div>
                  )}
                  <div className="divider" />
                  <div className="flex gap-8 wrap" style={{ justifyContent: 'flex-end' }}>
                    <Button variant="ghost" icon="arrow-left" onClick={() => nav('/committee/evaluations')}>กลับ</Button>
                    <Button variant="warning" icon="undo" loading={unsubmitting} onClick={unsubmit}>ยกเลิกการลงนาม</Button>
                  </div>
                </>
              ) : (
                <>
                  <Textarea
                    label="ความคิดเห็นสรุปโดยภาพรวมของการประเมิน"
                    value={overallComment}
                    onChange={setOverallComment}
                    rows={3}
                  />
                  <div className="mt-8">
                    <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 8 }}>ลงนามการประเมิน (วาดลายเซ็น)</div>
                    <SignaturePad value={signature} onChange={setSignature} height={170} />
                  </div>
                  <div className="divider" />
                  <div className="flex gap-8 wrap" style={{ justifyContent: 'flex-end' }}>
                    <Button variant="ghost" onClick={() => nav('/committee/evaluations')}>ยกเลิก</Button>
                    <Button variant="success" icon="send" loading={submitting} onClick={submit}>ยืนยันและส่งผลการประเมิน</Button>
                  </div>
                </>
              )}
            </CardBody>
          </Card>
        </>
      )}
    </div>
  )
}
